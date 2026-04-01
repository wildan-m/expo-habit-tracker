import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { supabase } from "./supabase";

/**
 * Configure how notifications appear when the app is foregrounded.
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Request push notification permissions and register the device token
 * with the Supabase profile for server-triggered notifications.
 *
 * Returns the Expo push token string, or null if permissions are denied.
 */
export async function registerForPushNotifications(
  userId: string,
): Promise<string | null> {
  // Push notifications only work on physical devices
  if (!Device.isDevice) {
    console.warn("Push notifications require a physical device.");
    return null;
  }

  const { status: existingStatus } =
    await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return null;
  }

  // Retrieve the Expo push token (requires a valid projectId from app.json)
  const tokenData = await Notifications.getExpoPushTokenAsync({
    projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
  });

  const pushToken = tokenData.data;

  // Persist the token in the user's profile so the backend can send
  // targeted push notifications (e.g., daily habit reminders).
  await supabase
    .from("profiles")
    .update({ push_token: pushToken })
    .eq("id", userId);

  return pushToken;
}

/**
 * Schedule a local notification to remind the user to complete their habits.
 * This runs entirely on-device — no server round-trip needed.
 */
export async function scheduleHabitReminder(
  habitId: string,
  habitName: string,
  hour: number,
  minute: number,
) {
  // Cancel any existing reminder for this habit before scheduling a new one
  await cancelHabitReminder(habitId);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Time to build your streak!",
      body: `Don't forget to complete "${habitName}" today.`,
      data: { habitId },
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
    identifier: `habit-reminder-${habitId}`,
  });
}

/**
 * Cancel a previously scheduled local reminder for a specific habit.
 */
export async function cancelHabitReminder(habitId: string) {
  await Notifications.cancelScheduledNotificationAsync(
    `habit-reminder-${habitId}`,
  );
}

/**
 * Cancel all scheduled habit reminders (used during sign-out cleanup).
 */
export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
