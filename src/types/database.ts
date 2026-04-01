/**
 * Supabase database type definitions.
 * Generated from the database schema — keep in sync with migrations.
 */

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          display_name: string | null;
          avatar_url: string | null;
          push_token: string | null;
          notification_hour: number;
          notification_minute: number;
          is_premium: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          push_token?: string | null;
          notification_hour?: number;
          notification_minute?: number;
          is_premium?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          push_token?: string | null;
          notification_hour?: number;
          notification_minute?: number;
          is_premium?: boolean;
          updated_at?: string;
        };
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          color: string;
          icon: string;
          frequency: "daily" | "weekly";
          target_days: number[];
          reminder_enabled: boolean;
          reminder_hour: number;
          reminder_minute: number;
          is_archived: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          color?: string;
          icon?: string;
          frequency?: "daily" | "weekly";
          target_days?: number[];
          reminder_enabled?: boolean;
          reminder_hour?: number;
          reminder_minute?: number;
          is_archived?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          color?: string;
          icon?: string;
          frequency?: "daily" | "weekly";
          target_days?: number[];
          reminder_enabled?: boolean;
          reminder_hour?: number;
          reminder_minute?: number;
          is_archived?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
      };
      habit_logs: {
        Row: {
          id: string;
          habit_id: string;
          user_id: string;
          completed_at: string;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          habit_id: string;
          user_id: string;
          completed_at: string;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          note?: string | null;
        };
      };
    };
    Functions: {
      get_habit_streaks: {
        Args: { p_user_id: string };
        Returns: {
          habit_id: string;
          current_streak: number;
          longest_streak: number;
          total_completions: number;
        }[];
      };
    };
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Habit = Database["public"]["Tables"]["habits"]["Row"];
export type HabitLog = Database["public"]["Tables"]["habit_logs"]["Row"];

export type HabitInsert = Database["public"]["Tables"]["habits"]["Insert"];
export type HabitUpdate = Database["public"]["Tables"]["habits"]["Update"];
export type HabitLogInsert = Database["public"]["Tables"]["habit_logs"]["Insert"];

export interface HabitWithStreak extends Habit {
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completedToday: boolean;
}
