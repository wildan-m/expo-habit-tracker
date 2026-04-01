import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { scheduleHabitReminder, cancelHabitReminder } from "../lib/notifications";
import type {
  Habit,
  HabitInsert,
  HabitUpdate,
  HabitLog,
  HabitWithStreak,
} from "../types/database";

const HABITS_KEY = ["habits"] as const;
const HABIT_LOGS_KEY = ["habit-logs"] as const;

/**
 * Returns today's date string in YYYY-MM-DD format, used for
 * filtering habit logs to determine daily completion status.
 */
function getTodayISO(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * Fetch all active (non-archived) habits for the current user,
 * along with streak data and today's completion status.
 */
export function useHabits(userId: string | undefined) {
  return useQuery<HabitWithStreak[]>({
    queryKey: [...HABITS_KEY, userId],
    enabled: !!userId,
    queryFn: async () => {
      // Fetch habits ordered by user-defined sort order
      const { data: habits, error: habitsError } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", userId!)
        .eq("is_archived", false)
        .order("sort_order", { ascending: true });

      if (habitsError) throw habitsError;
      if (!habits?.length) return [];

      // Fetch today's logs to determine which habits are already completed
      const today = getTodayISO();
      const { data: todayLogs, error: logsError } = await supabase
        .from("habit_logs")
        .select("habit_id")
        .eq("user_id", userId!)
        .gte("completed_at", `${today}T00:00:00`)
        .lt("completed_at", `${today}T23:59:59`);

      if (logsError) throw logsError;

      const completedHabitIds = new Set(
        todayLogs?.map((log) => log.habit_id) ?? [],
      );

      // Fetch streak data from the database function
      const { data: streaks, error: streaksError } = await supabase.rpc(
        "get_habit_streaks",
        { p_user_id: userId! },
      );

      if (streaksError) throw streaksError;

      const streakMap = new Map(
        streaks?.map((s) => [s.habit_id, s]) ?? [],
      );

      // Merge habits with streak and completion data
      return habits.map((habit): HabitWithStreak => {
        const streak = streakMap.get(habit.id);
        return {
          ...habit,
          currentStreak: streak?.current_streak ?? 0,
          longestStreak: streak?.longest_streak ?? 0,
          totalCompletions: streak?.total_completions ?? 0,
          completedToday: completedHabitIds.has(habit.id),
        };
      });
    },
  });
}

/**
 * Create a new habit and optionally schedule a local notification reminder.
 */
export function useCreateHabit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (habit: HabitInsert) => {
      const { data, error } = await supabase
        .from("habits")
        .insert(habit)
        .select()
        .single();

      if (error) throw error;

      // Schedule a daily reminder if the user has enabled it
      if (data.reminder_enabled) {
        await scheduleHabitReminder(
          data.id,
          data.name,
          data.reminder_hour,
          data.reminder_minute,
        );
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HABITS_KEY });
    },
  });
}

/**
 * Update an existing habit's properties.
 */
export function useUpdateHabit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: HabitUpdate;
    }) => {
      const { data, error } = await supabase
        .from("habits")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      // Reschedule or cancel the reminder based on the updated settings
      if (data.reminder_enabled) {
        await scheduleHabitReminder(
          data.id,
          data.name,
          data.reminder_hour,
          data.reminder_minute,
        );
      } else {
        await cancelHabitReminder(data.id);
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HABITS_KEY });
    },
  });
}

/**
 * Archive (soft-delete) a habit and cancel its scheduled reminder.
 */
export function useArchiveHabit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (habitId: string) => {
      const { error } = await supabase
        .from("habits")
        .update({ is_archived: true, updated_at: new Date().toISOString() })
        .eq("id", habitId);

      if (error) throw error;

      await cancelHabitReminder(habitId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HABITS_KEY });
    },
  });
}

/**
 * Log a habit completion for today, or remove it if already completed (toggle).
 */
export function useToggleHabitCompletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      habitId,
      userId,
      isCompleted,
    }: {
      habitId: string;
      userId: string;
      isCompleted: boolean;
    }) => {
      const today = getTodayISO();

      if (isCompleted) {
        // Remove today's log entry to "un-complete" the habit
        const { error } = await supabase
          .from("habit_logs")
          .delete()
          .eq("habit_id", habitId)
          .eq("user_id", userId)
          .gte("completed_at", `${today}T00:00:00`)
          .lt("completed_at", `${today}T23:59:59`);

        if (error) throw error;
      } else {
        // Insert a new log entry for today
        const { error } = await supabase.from("habit_logs").insert({
          habit_id: habitId,
          user_id: userId,
          completed_at: new Date().toISOString(),
        });

        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HABITS_KEY });
      queryClient.invalidateQueries({ queryKey: HABIT_LOGS_KEY });
    },
  });
}

/**
 * Fetch habit log history for a specific habit, used in the detail view.
 */
export function useHabitLogs(habitId: string | undefined) {
  return useQuery<HabitLog[]>({
    queryKey: [...HABIT_LOGS_KEY, habitId],
    enabled: !!habitId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("habit_logs")
        .select("*")
        .eq("habit_id", habitId!)
        .order("completed_at", { ascending: false })
        .limit(90);

      if (error) throw error;
      return data ?? [];
    },
  });
}
