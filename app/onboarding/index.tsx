import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAuth } from "../../src/providers/AuthProvider";
import { useUpdateProfile } from "../../src/hooks/useProfile";

/**
 * Onboarding flow presented after first sign-in.
 * Collects the user's display name and preferred reminder time,
 * then marks onboarding as complete.
 */
export default function OnboardingScreen() {
  const { user, setOnboarded } = useAuth();
  const updateProfile = useUpdateProfile();

  const [displayName, setDisplayName] = useState("");
  const [step, setStep] = useState<"name" | "notifications">("name");

  const handleNameSubmit = useCallback(() => {
    if (!displayName.trim()) {
      Alert.alert("Name required", "Please enter your name to continue.");
      return;
    }
    setStep("notifications");
  }, [displayName]);

  const handleComplete = useCallback(async () => {
    if (!user) return;

    try {
      await updateProfile.mutateAsync({
        userId: user.id,
        updates: {
          display_name: displayName.trim(),
        },
      });

      setOnboarded();
      router.replace("/(tabs)/home");
    } catch (error: any) {
      Alert.alert("Error", error.message ?? "Something went wrong.");
    }
  }, [user, displayName, updateProfile, setOnboarded]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 justify-center px-8">
          {step === "name" ? (
            <>
              <Text className="text-3xl font-bold text-brand-950 mb-2">
                Welcome!
              </Text>
              <Text className="text-base text-gray-500 mb-8">
                What should we call you?
              </Text>

              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Your name"
                autoFocus
                autoCapitalize="words"
                returnKeyType="next"
                onSubmitEditing={handleNameSubmit}
                className="h-14 rounded-xl border border-gray-200 bg-gray-50 px-4 text-lg text-brand-950 mb-6"
                placeholderTextColor="#94A3B8"
              />

              <Pressable
                onPress={handleNameSubmit}
                className="h-14 rounded-xl bg-brand-600 items-center justify-center"
              >
                <Text className="text-white font-semibold text-lg">
                  Continue
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text className="text-3xl font-bold text-brand-950 mb-2">
                Stay on track
              </Text>
              <Text className="text-base text-gray-500 mb-8">
                We'll send you a daily reminder to check in on your habits.
                You can customize this later in settings.
              </Text>

              <Pressable
                onPress={handleComplete}
                disabled={updateProfile.isPending}
                className="h-14 rounded-xl bg-brand-600 items-center justify-center mb-4"
              >
                <Text className="text-white font-semibold text-lg">
                  {updateProfile.isPending ? "Setting up..." : "Get started"}
                </Text>
              </Pressable>
            </>
          )}
        </View>

        {/* Progress indicator */}
        <View className="flex-row justify-center gap-2 pb-8">
          <View
            className={`h-1.5 w-8 rounded-full ${
              step === "name" ? "bg-brand-600" : "bg-gray-200"
            }`}
          />
          <View
            className={`h-1.5 w-8 rounded-full ${
              step === "notifications" ? "bg-brand-600" : "bg-gray-200"
            }`}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
