import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  TextInput,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/providers/AuthProvider";
import {
  useHabits,
  useCreateHabit,
  useToggleHabitCompletion,
} from "../../src/hooks/useHabits";
import { HabitCard } from "../../src/components/HabitCard";
import type { HabitWithStreak } from "../../src/types/database";

const HABIT_ICONS = ["💪", "📚", "🧘", "🏃", "💧", "🎵", "✍️", "🥗"];
const HABIT_COLORS = [
  "#3B82F6",
  "#22C55E",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#F97316",
];

/**
 * Main dashboard showing today's habits with completion toggles.
 * Includes a sheet for creating new habits.
 */
export default function HomeScreen() {
  const { user } = useAuth();
  const { data: habits, isLoading, refetch } = useHabits(user?.id);
  const createHabit = useCreateHabit();
  const toggleCompletion = useToggleHabitCompletion();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitDescription, setNewHabitDescription] = useState("");
  const [selectedIcon, setSelectedIcon] = useState(HABIT_ICONS[0]);
  const [selectedColor, setSelectedColor] = useState(HABIT_COLORS[0]);

  const completedCount = habits?.filter((h) => h.completedToday).length ?? 0;
  const totalCount = habits?.length ?? 0;

  const handleToggle = useCallback(
    (habitId: string, isCompleted: boolean) => {
      if (!user) return;
      toggleCompletion.mutate({
        habitId,
        userId: user.id,
        isCompleted,
      });
    },
    [user, toggleCompletion],
  );

  const handleHabitPress = useCallback((habitId: string) => {
    // Navigate to habit detail — can be expanded later
  }, []);

  const handleCreateHabit = useCallback(async () => {
    if (!user || !newHabitName.trim()) {
      Alert.alert("Name required", "Please enter a habit name.");
      return;
    }

    try {
      await createHabit.mutateAsync({
        user_id: user.id,
        name: newHabitName.trim(),
        description: newHabitDescription.trim() || null,
        icon: selectedIcon,
        color: selectedColor,
        reminder_enabled: true,
        reminder_hour: 9,
        reminder_minute: 0,
      });

      setShowCreateModal(false);
      resetForm();
    } catch (error: any) {
      Alert.alert("Error", error.message ?? "Could not create habit.");
    }
  }, [
    user,
    newHabitName,
    newHabitDescription,
    selectedIcon,
    selectedColor,
    createHabit,
  ]);

  function resetForm() {
    setNewHabitName("");
    setNewHabitDescription("");
    setSelectedIcon(HABIT_ICONS[0]);
    setSelectedColor(HABIT_COLORS[0]);
  }

  const renderHabit = useCallback(
    ({ item }: { item: HabitWithStreak }) => (
      <HabitCard
        habit={item}
        onToggle={handleToggle}
        onPress={handleHabitPress}
      />
    ),
    [handleToggle, handleHabitPress],
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-6 pt-4 pb-2">
        <Text className="text-sm text-gray-500 mb-1">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </Text>
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-brand-950">Today</Text>
          <View className="rounded-full bg-brand-100 px-3 py-1">
            <Text className="text-sm font-semibold text-brand-700">
              {completedCount}/{totalCount}
            </Text>
          </View>
        </View>
      </View>

      {/* Habit list */}
      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        renderItem={renderHabit}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8 }}
        refreshing={isLoading}
        onRefresh={refetch}
        ListEmptyComponent={
          <View className="items-center justify-center pt-24">
            <Text className="text-5xl mb-4">🌱</Text>
            <Text className="text-lg font-semibold text-brand-950 mb-2">
              No habits yet
            </Text>
            <Text className="text-sm text-gray-500 text-center px-8">
              Tap the + button below to create your first habit and start
              building your streak.
            </Text>
          </View>
        }
      />

      {/* Floating add button */}
      <Pressable
        onPress={() => setShowCreateModal(true)}
        className="absolute bottom-28 right-6 h-14 w-14 rounded-full bg-brand-600 items-center justify-center shadow-lg"
        style={{ shadowColor: "#2563EB", shadowOpacity: 0.3, shadowRadius: 8 }}
      >
        <Text className="text-white text-2xl font-light">+</Text>
      </Pressable>

      {/* Create habit modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 bg-white"
        >
          <SafeAreaView className="flex-1">
            {/* Modal header */}
            <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-100">
              <Pressable onPress={() => setShowCreateModal(false)}>
                <Text className="text-brand-600 text-base">Cancel</Text>
              </Pressable>
              <Text className="text-lg font-semibold text-brand-950">
                New Habit
              </Text>
              <Pressable
                onPress={handleCreateHabit}
                disabled={createHabit.isPending}
              >
                <Text className="text-brand-600 text-base font-semibold">
                  {createHabit.isPending ? "Saving..." : "Save"}
                </Text>
              </Pressable>
            </View>

            <View className="px-6 pt-6">
              {/* Name input */}
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Habit name
              </Text>
              <TextInput
                value={newHabitName}
                onChangeText={setNewHabitName}
                placeholder="e.g., Drink 8 glasses of water"
                autoFocus
                className="h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 text-base text-brand-950 mb-5"
                placeholderTextColor="#94A3B8"
              />

              {/* Description input */}
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Description (optional)
              </Text>
              <TextInput
                value={newHabitDescription}
                onChangeText={setNewHabitDescription}
                placeholder="Why is this habit important to you?"
                multiline
                numberOfLines={3}
                className="h-20 rounded-xl border border-gray-200 bg-gray-50 px-4 pt-3 text-base text-brand-950 mb-5"
                placeholderTextColor="#94A3B8"
                textAlignVertical="top"
              />

              {/* Icon picker */}
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Icon
              </Text>
              <View className="flex-row gap-3 mb-5">
                {HABIT_ICONS.map((icon) => (
                  <Pressable
                    key={icon}
                    onPress={() => setSelectedIcon(icon)}
                    className={`h-11 w-11 rounded-xl items-center justify-center ${
                      selectedIcon === icon
                        ? "bg-brand-100 border-2 border-brand-500"
                        : "bg-gray-100"
                    }`}
                  >
                    <Text className="text-xl">{icon}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Color picker */}
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Color
              </Text>
              <View className="flex-row gap-3">
                {HABIT_COLORS.map((color) => (
                  <Pressable
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    className={`h-11 w-11 rounded-full items-center justify-center ${
                      selectedColor === color
                        ? "border-2 border-brand-950"
                        : ""
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </View>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
