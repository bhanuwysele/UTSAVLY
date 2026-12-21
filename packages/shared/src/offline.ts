import { useEffect, useRef, useState } from "react";
import { accountSession, runRehearsal, type Rehearsal } from "./rehearsal";
import type { PrivateStore } from "./account";

export type Grant = { api: string; expires: number; key: string };
export type Device = {
  digest: (credential: string) => Promise<string>;
  unlock: () => Promise<boolean>;
  schedule: (grant?: Grant) => Promise<void>;
};
const slot = "utsav.offline";
const browser: Device = {
  async digest(value) {
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(value),
    );
    return Array.from(new Uint8Array(bytes), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
  },
  unlock: async () => true,
  schedule: async () => {},
};
async function snapshot(store: PrivateStore, g: Grant, s: Rehearsal) {
  const { account, plans, version, deviceKey, queueId, keys } = s;
  await store.write(
    slot,
    g.key,
    JSON.stringify({
      api: g.api,
      expires: g.expires,
      state: {
        account,
        plans,
        version,
        deviceKey,
        queueId,
        keys,
        actor: "Account",
      },
    }),
  );
}
async function restore(store: PrivateStore, api: string, key: string) {
  const raw = await store.read(slot, key);
  if (!raw) throw Error();
  const saved = JSON.parse(raw);
  if (
    saved.api !== api ||
    !(saved.expires > Date.now()) ||
    !saved.state.account?.startsWith("Customer/")
  )
    throw Error();
  return saved as { state: Rehearsal; expires: number };
}

export async function backgroundSync(store: PrivateStore, g: Grant) {
  if (Date.now() >= g.expires) return false;
  const saved = await restore(store, g.api, g.key);
  if (saved.expires !== g.expires) return false;
  let { state } = saved;
  const ids = (await store.keys())
    .filter((id) => id.startsWith("utsav.pending." + state.queueId + "."))
    .sort();
  for (const id of ids) {
    if (Date.now() >= g.expires) return false;
    const raw = await store.read(id, state.deviceKey!);
    if (!raw) continue;
    const { plan, version } = JSON.parse(raw);
    let result: Rehearsal = {};
    const send = async (v: number) =>
      runRehearsal(
        g.api,
        { ...state, version: v },
        (next) => {
          result = next;
        },
        "Account",
        "",
        plan,
      );
    await send(version);
    if (result.error && result.keys && !result.disconnected) {
      let fresh: Rehearsal = {};
      await runRehearsal(
        g.api,
        state,
        (next) => {
          fresh = next;
        },
        "Account",
      );
      if (
        fresh.version !== undefined &&
        fresh.version !== version &&
        fresh.plans?.some(
          (p) => p.ref === plan.ref && p.revision === plan.revision,
        )
      )
        await send(fresh.version);
    }
    if (
      result.error ||
      result.disconnected ||
      !result.plans ||
      result.queueId !== state.queueId
    )
      return false;
    const latest = await restore(store, g.api, g.key);
    if (latest.state.keys?.Account !== state.keys?.Account) return false;
    if ((latest.state.version ?? 0) <= (result.version ?? 0))
      await snapshot(store, g, result);
    await store.remove(id);
    state = result;
  }
  return true;
}

export function useOffline(
  api: string,
  s: Rehearsal,
  set: (s: Rehearsal) => void,
  store: PrivateStore,
  device = browser,
) {
  const [notice, report] = useState("");
  const [grant, enable] = useState<Grant>();
  const writes = useRef(Promise.resolve());
  function enqueue(fn: () => Promise<void>) {
    writes.current = writes.current
      .then(fn)
      .catch(() =>
        report(
          "Could not update offline storage or background sync. Check device settings.",
        ),
      );
    return writes.current;
  }
  function forget() {
    enable(undefined);
    report("");
    return enqueue(async () => {
      await Promise.all([store.remove(slot), device.schedule()]);
    });
  }
  async function login(credential: string, optIn = false) {
    const expires = Date.now() + 3600000;
    set({ busy: true });
    await forget();
    let next: Rehearsal = {};
    await accountSession(api, credential, (value) => {
      next = value;
    });
    if (optIn && next.account?.startsWith("Customer/") && next.plans) {
      try {
        const g = { expires, api, key: await device.digest(credential) };
        await enqueue(async () => {
          await snapshot(store, g, next);
          try {
            await device.schedule(g);
          } catch {
            report(
              "Background sync unavailable. Open the planner while connected to sync edits.",
            );
          }
        });
        enable(g);
      } catch {
        report("Offline access unavailable on this device.");
      }
    }
    set(next);
  }
  async function open(credential: string) {
    set({ busy: true });
    try {
      const key = await device.digest(credential);
      if (!(await device.unlock())) throw Error();
      const { state, expires } = await restore(store, api, key);
      enable({ api, key, expires });
      report("");
      set({ ...state, disconnected: true });
    } catch {
      set({
        error: "Cannot unlock saved planner. Check the key or sign in online.",
      });
    }
  }
  useEffect(() => {
    if (!grant) return;
    if (!s.keys?.Account && !s.busy) {
      void forget();
      return;
    }
    if (s.plans && !s.disconnected)
      void enqueue(() => snapshot(store, grant, s));
    const timer = setTimeout(
      () => {
        void forget();
        set({ error: "Offline access expired. Sign in online." });
      },
      Math.max(0, grant.expires - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [grant, s]);
  return { notice, login, open, forget };
}
