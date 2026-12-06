import { AndroidImportance } from "expo-notifications";
import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { scheduleDailyReminder } from "@/notifications/dailyReminder";

export default function RootLayout() {
  // On mount: set how notifications show while the app is open, then ask
  // for permission. Notifications don't exist in the browser, so skip web.
  useEffect(() => {
    if (Platform.OS === "web") return;

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    async function requestPermission() {
      try {
        // Android 13+ won't show the permission prompt until at least one
        // channel exists. HIGH importance lets notifications pop up as banners.
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync("default", {
            name: "Stop alerts",
            importance: AndroidImportance.HIGH,
          });
        }
        const result = await Notifications.requestPermissionsAsync();
        console.log("Notification permission result", result);
        if (result.granted) {
          console.log("Notifications allowed.");
          await scheduleDailyReminder();
        } else {
          console.log(
            "Notifications not allowed. Stop alerts won't appear; " +
              "you can turn them on later in the device's Settings app.",
          );
        }
      } catch (error) {
        // Never crash the app over notifications.
        console.warn("Couldn't request notification permission", error);
      }
    }
    requestPermission();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
