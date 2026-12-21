import { beforeEach, expect, test, vi } from "vitest";
import { offlineDevice } from "../apps/mobile/components/background";

const native = vi.hoisted(() => ({
  enrolled: vi.fn(),
  prompt: vi.fn(),
  register: vi.fn(),
  unregister: vi.fn(),
  read: vi.fn(),
  write: vi.fn(),
  remove: vi.fn(),
  sync: vi.fn(),
  available: vi.fn(),
  task: vi.fn(),
}));
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));
vi.mock("expo-local-authentication", () => ({
  isEnrolledAsync: native.enrolled,
  authenticateAsync: native.prompt,
}));
vi.mock("expo-task-manager", () => ({
  defineTask: native.task,
  isAvailableAsync: native.available,
  isTaskRegisteredAsync: async () => true,
}));
vi.mock("expo-background-task", () => ({
  getStatusAsync: async () => 1,
  BackgroundTaskStatus: { Available: 1 },
  BackgroundTaskResult: { Success: 1, Failed: 2 },
  registerTaskAsync: native.register,
  unregisterTaskAsync: native.unregister,
}));
vi.mock("expo-secure-store", () => ({
  getItemAsync: native.read,
  setItemAsync: native.write,
  deleteItemAsync: native.remove,
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 4,
}));
vi.mock("expo-crypto", () => ({}));
vi.mock("../apps/mobile/components/accountFiles", () => ({ pendingStore: {} }));
vi.mock("@utsavly/shared", () => ({ backgroundSync: native.sync }));
const [name, worker] = native.task.mock.calls[0];
const grant = {
  api: "https://example.invalid",
  expires: Date.now() + 3600000,
  key: "synthetic",
};
beforeEach(() => {
  vi.clearAllMocks();
  native.available.mockResolvedValue(true);
  native.enrolled.mockResolvedValue(true);
});
test.each([true, false])(
  "enrolled biometrics return the OS decision %s without passcode fallback",
  async (success) => {
    native.prompt.mockResolvedValueOnce({ success });
    expect(await offlineDevice!.unlock()).toBe(success);
    expect(native.prompt).toHaveBeenCalledWith(
      expect.objectContaining({ disableDeviceFallback: true }),
    );
  },
);
test("no enrollment leaves the account key requirement in place", async () => {
  native.enrolled.mockResolvedValue(false);
  expect(await offlineDevice!.unlock()).toBe(true);
  expect(native.prompt).not.toHaveBeenCalled();
});
test("schedule, dispatch and revoke a device-only grant", async () => {
  await offlineDevice!.schedule(grant);
  expect(native.register).toHaveBeenCalledWith(name, { minimumInterval: 15 });
  expect(native.write).toHaveBeenCalledWith(name, JSON.stringify(grant), {
    keychainAccessible: 4,
  });
  native.read.mockResolvedValueOnce(JSON.stringify(grant));
  native.sync.mockResolvedValueOnce(true);
  expect(await worker()).toBe(1);
  expect(native.sync).toHaveBeenCalledWith({}, grant);
  await offlineDevice!.schedule();
  expect(native.remove).toHaveBeenCalledWith(name);
  expect(native.unregister).toHaveBeenCalledWith(name);
});
test("unavailable OS scheduling never stores a grant", async () => {
  native.available.mockResolvedValue(false);
  await expect(offlineDevice!.schedule(grant)).rejects.toThrow();
  expect(native.write).not.toHaveBeenCalled();
});
test("expired grant is removed and periodic work stops", async () => {
  native.read.mockResolvedValueOnce(JSON.stringify({ ...grant, expires: 1 }));
  expect(await worker()).toBe(1);
  expect(native.sync).not.toHaveBeenCalled();
  expect(native.remove).toHaveBeenCalledWith(name);
  expect(native.unregister).toHaveBeenCalledWith(name);
});
test("failed secure storage registration leaves no scheduled worker", async () => {
  native.write.mockRejectedValueOnce(Error("locked"));
  await expect(offlineDevice!.schedule(grant)).rejects.toThrow();
  expect(native.unregister).toHaveBeenCalledWith(name);
});
