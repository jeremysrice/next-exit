import { SchedulableTriggerInputTypes } from "expo-notifications";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// A fixed ID, so scheduling again replaces the reminder instead of adding
// a second one each time the app opens.
const REMINDER_ID = "daily-reminder";

/**
 * Schedules a notification for 4:00 PM every day.
 * Returns a message for the screen to show, or null if there's nothing to say.
 */
export async function scheduleDailyReminder(): Promise<string | null> {
  if (Platform.OS === "web") {
    return "Reminders work on your phone.";
  }

  await Notifications.cancelScheduledNotificationAsync(REMINDER_ID);
  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: {
      body: "Road trip coming up? Save your stops now.",
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      hour: 16,
      minute: 0,
      // The Android channel created in src/app/_layout.tsx.
      channelId: "default",
    },
  });
  return null;
}
