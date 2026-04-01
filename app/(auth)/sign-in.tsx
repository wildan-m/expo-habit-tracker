import React, { useState } from "react";
import { View, Text, Pressable, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as AppleAuthentication from "expo-apple-authentication";
import { signInWithApple } from "../../src/lib/auth";

/**
 * Sign-in screen with Apple Sign-In as the primary authentication method.
 * After successful authentication, the AuthProvider detects the new session
 * and the root navigator redirects to onboarding or the main app.
 */
export default function SignInScreen() {
  const [isLoading, setIsLoading] = useState(false);

  async function handleAppleSignIn() {
    setIsLoading(true);
    try {
      await signInWithApple();
      // Navigation happens automatically via AuthProvider session listener
    } catch (error: any) {
      // Error code 1001 = user cancelled the Apple Sign-In sheet
      if (error?.code === "ERR_REQUEST_CANCELED") return;
      Alert.alert("Sign-in failed", error.message ?? "Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-brand-950">
      <View className="flex-1 justify-center px-8">
        {/* App branding */}
        <View className="items-center mb-16">
          <Text className="text-5xl mb-4">🎯</Text>
          <Text className="text-4xl font-bold text-white text-center mb-3">
            Habit Tracker
          </Text>
          <Text className="text-lg text-brand-200 text-center">
            Build better habits, one day at a time.{"\n"}Track your streaks and
            stay consistent.
          </Text>
        </View>

        {/* Apple Sign-In button */}
        <View className="gap-4">
          {isLoading ? (
            <View className="h-14 items-center justify-center">
              <ActivityIndicator color="#FFFFFF" size="small" />
            </View>
          ) : (
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={
                AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
              }
              buttonStyle={
                AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
              }
              cornerRadius={12}
              style={{ height: 56, width: "100%" }}
              onPress={handleAppleSignIn}
            />
          )}

          <Text className="text-xs text-brand-400 text-center mt-4">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
