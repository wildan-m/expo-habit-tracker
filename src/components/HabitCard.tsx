import React, { useCallback } from "react";
import { View, Text, Pressable } from "react-native";
import type { HabitWithStreak } from "../types/database";

interface HabitCardProps {
  habit: HabitWithStreak;
  onToggle: (habitId: string, isCompleted: boolean) => void;
  onPress: (habitId: string) => void;
}

/**
 * Card component that displays a single habit with its streak info
 * and a tap-to-complete interaction.
 */
export function HabitCard({ habit, onToggle, onPress }: HabitCardProps) {
  const handleToggle = useCallback(() => {
    onToggle(habit.id, habit.completedToday);
  }, [habit.id, habit.completedToday, onToggle]);

  const handlePress = useCallback(() => {
    onPress(habit.id);
  }, [habit.id, onPress]);

  return (
    <Pressable
      onPress={handlePress}
      className="mb-3 rounded-2xl bg-white p-4 shadow-sm"
      style={{ shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8 }}
    >
      <View className="flex-row items-center justify-between">
        {/* Habit info */}
        <View className="flex-1 mr-4">
          <View className="flex-row items-center mb-1">
            <Text className="text-2xl mr-2">{habit.icon}</Text>
            <Text
              className="text-lg font-semibold text-brand-950"
              numberOfLines={1}
            >
              {habit.name}
            </Text>
          </View>

          {habit.description ? (
            <Text
              className="text-sm text-gray-500 mb-2 ml-9"
              numberOfLines={1}
            >
              {habit.description}
            </Text>
          ) : null}

          {/* Streak info */}
          <View className="flex-row items-center ml-9">
            <View className="flex-row items-center mr-4">
              <Text className="text-xs text-brand-600 font-medium">
                {habit.currentStreak} day streak
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-xs text-gray-400">
                Best: {habit.longestStreak}
              </Text>
            </View>
          </View>
        </View>

        {/* Completion toggle */}
        <Pressable
          onPress={handleToggle}
          className={`h-12 w-12 rounded-full items-center justify-center ${
            habit.completedToday ? "bg-success" : "bg-gray-100"
          }`}
          hitSlop={8}
        >
          <Text className="text-xl">
            {habit.completedToday ? "✓" : ""}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}
