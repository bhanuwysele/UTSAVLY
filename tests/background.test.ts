import { afterEach, expect, test, vi } from "vitest";
import { backgroundSync } from "../packages/shared/src/offline";
import type { PrivateStore } from "../packages/shared/src/account";

afterEach(() => vi.unstubAllGlobals());
function setup() {
  const grant = {
    api: "https://example.invalid",
    expires: Date.now() + 60000,
    key: "test",
  };
  const state = {
    account: "Customer/test",
    keys: { Account: "token" },
    queueId: "mine",
    deviceKey: "local",
    plans: [],
    version: 1,
  };
  const values = new Map([
    ["utsav.offline", JSON.stringify({ ...grant, state })],
    [
      "utsav.pending.mine.1",
      JSON.stringify({ version: 1, plan: { ref: "plan", revision: 1 } }),
    ],
    ["utsav.pending.other.1", "untouched"],
  ]);
  const store: PrivateStore = {
    keys: async () => Array.from(values.keys()),
    uuid: () => "",
    read: async (id) => values.get(id) ?? null,
    write: async (id, _, v) => {
      values.set(id, v);
    },
    remove: async (id) => {
      values.delete(id);
    },
  };
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  return { store, grant, request, values, state };
}
test("background sync removes only an acknowledged edit for the active customer", async () => {
  const { store, grant, request, values, state } = setup();
  request.mockResolvedValueOnce(
    Response.json({ ...state, actor: state.account, version: 2, plans: [] }),
  );
  expect(await backgroundSync(store, grant)).toBe(true);
  expect(values.has("utsav.pending.mine.1")).toBe(false);
  expect(values.get("utsav.pending.other.1")).toBe("untouched");
  expect(JSON.parse(values.get("utsav.offline")!).state.version).toBe(2);
});
test("expired grants make no requests", async () => {
  const { store, grant, request } = setup();
  expect(await backgroundSync(store, { ...grant, expires: 0 })).toBe(false);
  expect(request).not.toHaveBeenCalled();
});
test.each([401, 409, 503])("keep unsynced edits on %s", async (status) => {
  const { store, grant, request, values } = setup();
  request
    .mockResolvedValueOnce(Response.json({ detail: "conflict" }, { status }))
    .mockResolvedValueOnce(
      Response.json({ version: 2, plans: [{ ref: "plan", revision: 2 }] }),
    );
  expect(await backgroundSync(store, grant)).toBe(false);
  expect(values.has("utsav.pending.mine.1")).toBe(true);
  expect(request).toHaveBeenCalledTimes(status === 409 ? 2 : 1);
});

test("a stale scheduled grant cannot send a newer session's edits", async () => {
  const { store, grant, request } = setup();
  expect(
    await backgroundSync(store, { ...grant, expires: grant.expires - 1 }),
  ).toBe(false);
  expect(request).not.toHaveBeenCalled();
});
