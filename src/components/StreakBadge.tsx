import React from "react";
import { View, Text } from "react-native";

interface StreakBadgeProps {
  count: number;
  label: string;
}

/**
 * Compact badge displaying a streak count with a label.
 * Used in the dashboard summary and habit detail screens.
 */
export function StreakBadge({ count, label }: StreakBadgeProps) {
  return (
    <View className="items-center rounded-xl bg-brand-50 px-4 py-3 flex-1">
      <Text className="text-2xl font-bold text-brand-700">{count}</Text>
      <Text className="text-xs text-brand-500 mt-1">{label}</Text>
    </View>
  );
}
