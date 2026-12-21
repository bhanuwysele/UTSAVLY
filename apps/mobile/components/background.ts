import { Platform } from "react-native";
import * as Tasks from "expo-task-manager";
import * as Background from "expo-background-task";
import * as Secure from "expo-secure-store";
import * as Auth from "expo-local-authentication";
import { digestStringAsync, CryptoDigestAlgorithm } from "expo-crypto";
import { backgroundSync, type Device, type Grant } from "@utsavly/shared";
import { pendingStore } from "./accountFiles";

const name = "utsav.planner.sync";
const native = Platform.OS !== "web";
if (native)
  Tasks.defineTask(name, async () => {
    try {
      const raw = await Secure.getItemAsync(name);
      if (!raw) {
        await Background.unregisterTaskAsync(name);
        return Background.BackgroundTaskResult.Success;
      }
      const grant: Grant = JSON.parse(raw);
      if (grant.expires <= Date.now()) {
        await Secure.deleteItemAsync(name);
        await Background.unregisterTaskAsync(name);
        return Background.BackgroundTaskResult.Success;
      }
      return (await backgroundSync(pendingStore, grant))
        ? Background.BackgroundTaskResult.Success
        : Background.BackgroundTaskResult.Failed;
    } catch {
      return Background.BackgroundTaskResult.Failed;
    }
  });
export const offlineDevice: Device | undefined = native
  ? {
      digest: (value) => digestStringAsync(CryptoDigestAlgorithm.SHA256, value),
      async unlock() {
        if (!(await Auth.isEnrolledAsync())) return true;
        return (
          await Auth.authenticateAsync({
            promptMessage: "Unlock saved planner",
            disableDeviceFallback: true,
          })
        ).success;
      },
      async schedule(grant) {
        if (!grant) {
          await Secure.deleteItemAsync(name);
          if (
            (await Tasks.isAvailableAsync()) &&
            (await Tasks.isTaskRegisteredAsync(name))
          )
            await Background.unregisterTaskAsync(name);
          return;
        }
        if (
          !(await Tasks.isAvailableAsync()) ||
          (await Background.getStatusAsync()) !==
            Background.BackgroundTaskStatus.Available
        )
          throw Error("Background tasks unavailable");
        await Background.registerTaskAsync(name, { minimumInterval: 15 });
        try {
          await Secure.setItemAsync(name, JSON.stringify(grant), {
            keychainAccessible: Secure.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
          });
        } catch (error) {
          await Background.unregisterTaskAsync(name);
          throw error;
        }
      },
    }
  : undefined;
