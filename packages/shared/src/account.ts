import { useEffect, useRef, useState } from "react";
import {
  runRehearsal,
  type AccountPlan,
  type Rehearsal,
  type Attachment,
} from "./rehearsal";

type Write = { id: string; plan: AccountPlan; version: number };
export interface PrivateStore {
  keys(): Promise<readonly string[]>;
  uuid(): string;
  read(id: string, key: string): Promise<string | null>;
  write(id: string, key: string, text: string): Promise<void>;
  remove(id: string): Promise<void>;
}
export const browserStore: PrivateStore = {
  async keys() {
    return Object.keys(localStorage);
  },
  uuid: () => crypto.randomUUID(),
  async read(id, key) {
    const raw = localStorage.getItem(id);
    if (!raw) return null;
    const data = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
    const result = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: data.slice(0, 12) },
      await importKey(key),
      data.slice(12),
    );
    return new TextDecoder().decode(result);
  },
  async write(id, key, text) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      await importKey(key),
      new TextEncoder().encode(text),
    );
    let bytes = String.fromCharCode(...iv);
    for (const byte of new Uint8Array(data)) bytes += String.fromCharCode(byte);
    localStorage.setItem(id, btoa(bytes));
  },
  async remove(id) {
    localStorage.removeItem(id);
  },
};
function importKey(key: string) {
  return crypto.subtle.importKey(
    "raw",
    Uint8Array.from(key.match(/../g)!, (b) => parseInt(b, 16)),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
}

export function usePlannerSync(
  api: string,
  s: Rehearsal,
  set: (s: Rehearsal) => void,
  store: PrivateStore,
) {
  const [pending, show] = useState<Write[]>([]);
  const [problem, report] = useState("");
  const [loaded, ready] = useState("");
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const [retryIndex, retryRead] = useState(0);
  const session = s.keys?.Account;
  const id = s.queueId ? "utsav.pending." + s.queueId : "";
  const key = s.deviceKey;
  const current = useRef(session);
  useEffect(() => {
    current.current = session;
    return () => {
      current.current = undefined;
    };
  }, [session]);
  useEffect(() => {
    let live = true;
    show([]);
    report("");
    ready("");
    if (key && id && session) {
      const read = async () => {
        const ids = (await store.keys())
          .filter((name) => name.startsWith(id + "."))
          .sort();
        const writes: Write[] = [];
        for (const name of ids) {
          const raw = await store.read(name, key);
          if (raw) writes.push({ ...JSON.parse(raw), id: name });
        }
        if (live) {
          show(writes);
          ready(session);
        }
      };
      read().catch(() => {
        if (live) report("Could not unlock pending edits on this device.");
      });
    }
    return () => {
      live = false;
    };
  }, [id, key, session, store, retryIndex]);

  // Remove only the acknowledged write. Another tab may have appended newer work.
  async function acknowledge(write: Write) {
    await store.remove(write.id);
    if (current.current === session)
      show((entries) => entries.filter((item) => item.id !== write.id));
  }
  const flush = async () => {
    if (
      !session ||
      session !== loaded ||
      busy.current ||
      s.busy ||
      !pending.length ||
      problem
    )
      return;
    busy.current = true;
    const [first] = pending;
    try {
      let response: Rehearsal = {};
      const send = async (version: number) => {
        await runRehearsal(
          api,
          { ...s, version },
          (next) => {
            response = next;
          },
          "Account",
          "",
          first.plan,
        );
      };
      await send(first.version);
      if (current.current !== session) return;
      if (response.disconnected) return;
      if (response.error && response.keys) {
        // A different ceremony can advance the room version. Never rebase a changed plan.
        let refreshed: Rehearsal = {};
        await runRehearsal(
          api,
          s,
          (next) => {
            refreshed = next;
          },
          "Account",
        );
        const target = refreshed.plans?.find((p) => p.ref === first.plan.ref);
        if (
          target &&
          target.revision === first.plan.revision &&
          refreshed.version !== undefined &&
          refreshed.version !== first.version
        )
          await send(refreshed.version);
        if (response.error && response.keys) {
          if (refreshed.plans && current.current === session) set(refreshed);
          if (!response.disconnected && current.current === session)
            report(
              "Pending edit conflicts with the server. Review it before discarding.",
            );
          return;
        }
      }
      if (current.current !== session) return;
      if (response.plans) await acknowledge(first);
      if (current.current === session) set(response);
    } catch {
      if (current.current === session)
        report(
          "Could not update pending edits. Retry after checking device storage.",
        );
    } finally {
      busy.current = false;
    }
  };
  const latest = useRef(flush);
  useEffect(() => {
    latest.current = flush;
  });
  useEffect(() => {
    if (!pending.length || problem) return;
    const timer = setInterval(() => void latest.current(), 5000);
    void latest.current();
    return () => clearInterval(timer);
  }, [pending, problem]);
  async function save(plan: AccountPlan, close: () => void) {
    if (
      !session ||
      session !== loaded ||
      !key ||
      saving ||
      s.version === undefined
    )
      return;
    setSaving(true);
    try {
      const write = {
        id: id + "." + Date.now() + "." + store.uuid(),
        plan,
        version: s.version,
      };
      await store.write(write.id, key, JSON.stringify(write));
      if (current.current === session) {
        show((entries) => [...entries, write]);
        close();
      }
    } catch {
      report("Draft not saved. Check device storage and try again.");
    } finally {
      setSaving(false);
    }
  }
  async function discard() {
    try {
      await acknowledge(pending[0]);
      report("");
    } catch {
      report("Could not discard the pending edit.");
    }
  }
  return {
    pending,
    problem,
    save,
    discard,
    ready: !!session && session === loaded && !saving,
    retry: () => {
      report("");
      if (!loaded) retryRead((index) => index + 1);
    },
  };
}

export async function accountRequest(
  api: string,
  token: string,
  path: string,
  options: RequestInit = {},
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(
      api.replace(/\/$/, "") + "/rehearsal/" + path,
      {
        ...options,
        signal: controller.signal,
        headers: { ...options.headers, Authorization: "Bearer " + token },
      },
    );
    if (!response.ok) {
      const body = await response.json();
      throw new Error(
        typeof body.detail === "string"
          ? body.detail
          : "Check the entered value.",
      );
    }
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

export function useAccountTools(
  api: string,
  s: Rehearsal,
  set: (s: Rehearsal) => void,
) {
  const [message, notify] = useState("");
  const [working, wait] = useState(false);
  const token = s.keys?.Account;
  const active = useRef(token);
  useEffect(() => {
    active.current = token;
    notify("");
    wait(false);
    return () => {
      active.current = undefined;
    };
  }, [token]);
  async function perform(
    job: (credential: string) => Promise<string>,
    refresh = true,
  ) {
    if (!token || working) return;
    wait(true);
    notify("");
    try {
      const result = await job(token);
      if (active.current !== token) return;
      notify(result);
      if (refresh)
        await runRehearsal(
          api,
          s,
          (next) => {
            if (active.current === token && !next.busy) set(next);
          },
          "Account",
        );
    } catch (error) {
      if (active.current === token)
        notify(
          error instanceof Error ? error.message : "Request failed. Try again.",
        );
    } finally {
      if (active.current === token) wait(false);
    }
  }
  function verify(email: string, code: string) {
    return perform(async (credential) => {
      await accountRequest(
        api,
        credential,
        code ? "verification/confirm" : "verification",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(code ? { code } : { email }),
        },
      );
      return code
        ? "Email verified."
        : "Check the test inbox for the eight-digit code.";
    }, !!code);
  }
  function upload(
    plan: AccountPlan,
    pick: () => Promise<{ name: string; body: Blob | ArrayBuffer } | undefined>,
  ) {
    return perform(async (credential) => {
      const file = await pick();
      if (!file) return "";
      await accountRequest(api, credential, "files/" + plan.ref, {
        method: "POST",
        headers: {
          "X-Filename": encodeURIComponent(file.name),
          "Content-Type": "application/octet-stream",
        },
        body: file.body,
      });
      return "File saved.";
    });
  }
  function file(
    plan: AccountPlan,
    entry: Attachment,
    download?: (data: ArrayBuffer) => Promise<void>,
  ) {
    return perform(async (credential) => {
      const response = await accountRequest(
        api,
        credential,
        "files/" + plan.ref + "/" + entry.id,
        { method: download ? "GET" : "DELETE" },
      );
      if (download) await download(await response.arrayBuffer());
      return download ? "" : "File deleted.";
    }, !download);
  }
  return { working, message, verify, upload, file };
}

export async function downloadBrowser(data: ArrayBuffer, name: string) {
  const href = URL.createObjectURL(
    new Blob([data], { type: "application/octet-stream" }),
  );
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(href), 30000);
}
