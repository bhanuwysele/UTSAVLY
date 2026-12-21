import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

// Call only after an explicit opt-in on a configured native build.
export async function registerForNotifications(projectId: string) {
  if (!projectId) throw new Error("An Expo project ID is required");
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("events", {
      name: "Events",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) return null;
  return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}
