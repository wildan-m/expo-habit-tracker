import React, { useState, useCallback } from "react";
import { View, Text, Pressable, Alert, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAuth } from "../../src/providers/AuthProvider";
import { useProfile } from "../../src/hooks/useProfile";
import { signOut } from "../../src/lib/auth";
import { cancelAllReminders } from "../../src/lib/notifications";
import { checkPremiumStatus } from "../../src/lib/purchases";
import { PaywallSheet } from "../../src/components/PaywallSheet";

/**
 * Profile screen with user info, subscription status, and settings.
 */
export default function ProfileScreen() {
  const { user } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const [showPaywall, setShowPaywall] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  // Check premium status on mount
  React.useEffect(() => {
    checkPremiumStatus()
      .then(setIsPremium)
      .catch(() => setIsPremium(false));
  }, []);

  const handleSignOut = useCallback(async () => {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          try {
            await cancelAllReminders();
            await signOut();
            router.replace("/");
          } catch (error: any) {
            Alert.alert("Error", error.message ?? "Could not sign out.");
          }
        },
      },
    ]);
  }, []);

  const handlePurchaseComplete = useCallback(() => {
    setIsPremium(true);
    setShowPaywall(false);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 px-6 pt-6">
        <Text className="text-2xl font-bold text-brand-950 mb-8">Profile</Text>

        {/* User info card */}
        <View className="bg-white rounded-2xl p-5 mb-6 shadow-sm">
          <View className="flex-row items-center">
            <View className="h-14 w-14 rounded-full bg-brand-100 items-center justify-center mr-4">
              <Text className="text-2xl">
                {profile?.display_name?.charAt(0)?.toUpperCase() ?? "?"}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-brand-950">
                {profile?.display_name ?? "User"}
              </Text>
              <Text className="text-sm text-gray-500">
                {profile?.email ?? user?.email ?? ""}
              </Text>
            </View>
            {isPremium && (
              <View className="rounded-full bg-warning px-3 py-1">
                <Text className="text-xs font-bold text-white">PRO</Text>
              </View>
            )}
          </View>
        </View>

        {/* Settings sections */}
        <View className="bg-white rounded-2xl overflow-hidden mb-6">
          {!isPremium && (
            <Pressable
              onPress={() => setShowPaywall(true)}
              className="flex-row items-center justify-between px-5 py-4 border-b border-gray-100"
            >
              <View className="flex-row items-center">
                <Text className="text-xl mr-3">⭐</Text>
                <Text className="text-base text-brand-950">
                  Upgrade to Premium
                </Text>
              </View>
              <Text className="text-gray-400">›</Text>
            </Pressable>
          )}

          <Pressable className="flex-row items-center justify-between px-5 py-4 border-b border-gray-100">
            <View className="flex-row items-center">
              <Text className="text-xl mr-3">🔔</Text>
              <Text className="text-base text-brand-950">Notifications</Text>
            </View>
            <Text className="text-gray-400">›</Text>
          </Pressable>

          <Pressable className="flex-row items-center justify-between px-5 py-4 border-b border-gray-100">
            <View className="flex-row items-center">
              <Text className="text-xl mr-3">📋</Text>
              <Text className="text-base text-brand-950">
                Archived Habits
              </Text>
            </View>
            <Text className="text-gray-400">›</Text>
          </Pressable>

          <Pressable className="flex-row items-center justify-between px-5 py-4">
            <View className="flex-row items-center">
              <Text className="text-xl mr-3">🔒</Text>
              <Text className="text-base text-brand-950">Privacy Policy</Text>
            </View>
            <Text className="text-gray-400">›</Text>
          </Pressable>
        </View>

        {/* Sign out */}
        <Pressable
          onPress={handleSignOut}
          className="bg-white rounded-2xl px-5 py-4 items-center"
        >
          <Text className="text-danger font-semibold text-base">Sign Out</Text>
        </Pressable>
      </View>

      {/* Paywall modal */}
      <Modal
        visible={showPaywall}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <PaywallSheet
          onPurchaseComplete={handlePurchaseComplete}
          onDismiss={() => setShowPaywall(false)}
        />
      </Modal>
    </SafeAreaView>
  );
}
