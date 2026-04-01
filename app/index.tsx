import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "../src/providers/AuthProvider";

/**
 * Entry point that redirects users based on their authentication
 * and onboarding state:
 *
 * - Not signed in  -> Sign-in screen
 * - Signed in, not onboarded -> Onboarding flow
 * - Signed in and onboarded  -> Main tab navigator
 */
export default function Index() {
  const { user, isLoading, isOnboarded } = useAuth();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  if (!isOnboarded) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)/home" />;
}
