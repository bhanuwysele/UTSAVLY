import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  randomUUID,
  AESEncryptionKey,
  AESSealedData,
  aesEncryptAsync,
  aesDecryptAsync,
} from "expo-crypto";
import { getDocumentAsync } from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
import { Platform } from "react-native";
import {
  browserStore,
  downloadBrowser,
  type PrivateStore,
} from "@utsavly/shared";

export const pendingStore: PrivateStore =
  Platform.OS === "web"
    ? browserStore
    : {
        keys: () => AsyncStorage.getAllKeys(),
        uuid: randomUUID,
        async read(id, key) {
          const value = await AsyncStorage.getItem(id);
          if (!value) return null;
          const bytes = await aesDecryptAsync(
            AESSealedData.fromCombined(value),
            await AESEncryptionKey.import(key, "hex"),
          );
          return new TextDecoder().decode(bytes);
        },
        async write(id, key, text) {
          const encrypted = await aesEncryptAsync(
            new TextEncoder().encode(text),
            await AESEncryptionKey.import(key, "hex"),
          );
          await AsyncStorage.setItem(id, await encrypted.combined("base64"));
        },
        remove: (id) => AsyncStorage.removeItem(id),
      };

export async function pickDocument() {
  const result = await getDocumentAsync({
    type: ["application/pdf", "image/png", "text/plain"],
    copyToCacheDirectory: true,
  });
  if (result.canceled) return;
  const asset = result.assets[0];
  if (asset.file) return { name: asset.name, body: asset.file };
  const file = new File(asset.uri);
  try {
    if (file.size > 5242880) throw new Error("Maximum file size is 5 MiB");
    return { name: asset.name, body: await file.arrayBuffer() };
  } finally {
    if (file.exists && file.uri.startsWith(Paths.cache.uri)) file.delete();
  }
}
export async function exportDocument(bytes: ArrayBuffer, name: string) {
  if (Platform.OS === "web") return downloadBrowser(bytes, name);
  const file = new File(Paths.cache, "export-" + Date.now() + "-" + name);
  try {
    file.write(new Uint8Array(bytes));
    await shareAsync(file.uri);
  } finally {
    if (file.exists) file.delete();
  }
}
