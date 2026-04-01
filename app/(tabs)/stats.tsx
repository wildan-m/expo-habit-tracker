import React, { useMemo } from "react";
import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/providers/AuthProvider";
import { useHabits } from "../../src/hooks/useHabits";
import { StreakBadge } from "../../src/components/StreakBadge";

/**
 * Statistics screen showing aggregated habit completion data:
 * overall streaks, completion rates, and per-habit breakdowns.
 */
export default function StatsScreen() {
  const { user } = useAuth();
  const { data: habits } = useHabits(user?.id);

  const stats = useMemo(() => {
    if (!habits?.length) {
      return {
        totalHabits: 0,
        completedToday: 0,
        bestStreak: 0,
        totalCompletions: 0,
        completionRate: 0,
      };
    }

    const completedToday = habits.filter((h) => h.completedToday).length;
    const bestStreak = Math.max(...habits.map((h) => h.longestStreak));
    const totalCompletions = habits.reduce(
      (sum, h) => sum + h.totalCompletions,
      0,
    );
    const completionRate = Math.round((completedToday / habits.length) * 100);

    return {
      totalHabits: habits.length,
      completedToday,
      bestStreak,
      totalCompletions,
      completionRate,
    };
  }, [habits]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
        <Text className="text-2xl font-bold text-brand-950 mb-6">
          Your Progress
        </Text>

        {/* Summary badges */}
        <View className="flex-row gap-3 mb-8">
          <StreakBadge count={stats.bestStreak} label="Best Streak" />
          <StreakBadge count={stats.totalCompletions} label="Total Done" />
          <StreakBadge count={stats.completionRate} label="Today %" />
        </View>

        {/* Per-habit breakdown */}
        <Text className="text-lg font-semibold text-brand-950 mb-4">
          Habit Breakdown
        </Text>

        {habits?.length ? (
          habits.map((habit) => (
            <View
              key={habit.id}
              className="flex-row items-center justify-between bg-white rounded-xl p-4 mb-3"
            >
              <View className="flex-row items-center flex-1">
                <Text className="text-xl mr-3">{habit.icon}</Text>
                <View className="flex-1">
                  <Text
                    className="text-base font-medium text-brand-950"
                    numberOfLines={1}
                  >
                    {habit.name}
                  </Text>
                  <Text className="text-xs text-gray-400">
                    {habit.totalCompletions} completions
                  </Text>
                </View>
              </View>
              <View className="items-end">
                <Text className="text-lg font-bold text-brand-600">
                  {habit.currentStreak}
                </Text>
                <Text className="text-xs text-gray-400">day streak</Text>
              </View>
            </View>
          ))
        ) : (
          <View className="items-center py-12">
            <Text className="text-gray-400">
              Create some habits to see your stats.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
