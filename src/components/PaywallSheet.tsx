import React, { useState, useEffect, useCallback } from "react";
import { View, Text, Pressable, ActivityIndicator, Alert } from "react-native";
import type { PurchasesPackage } from "react-native-purchases";
import {
  getOfferings,
  purchasePackage,
  restorePurchases,
} from "../lib/purchases";

interface PaywallSheetProps {
  onPurchaseComplete: () => void;
  onDismiss: () => void;
}

/**
 * Paywall component that displays available subscription packages
 * from RevenueCat and handles purchase / restore flows.
 */
export function PaywallSheet({
  onPurchaseComplete,
  onDismiss,
}: PaywallSheetProps) {
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);

  useEffect(() => {
    getOfferings()
      .then(setPackages)
      .catch((err) => {
        console.error("Failed to load offerings:", err);
        Alert.alert("Error", "Could not load subscription options.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handlePurchase = useCallback(
    async (pkg: PurchasesPackage) => {
      setIsPurchasing(true);
      try {
        await purchasePackage(pkg);
        onPurchaseComplete();
      } catch (err: any) {
        // RevenueCat error code 1 = user cancelled — don't show alert
        if (err?.userCancelled) return;
        Alert.alert("Purchase failed", err.message ?? "Please try again.");
      } finally {
        setIsPurchasing(false);
      }
    },
    [onPurchaseComplete],
  );

  const handleRestore = useCallback(async () => {
    setIsPurchasing(true);
    try {
      const info = await restorePurchases();
      if ("premium" in info.entitlements.active) {
        onPurchaseComplete();
      } else {
        Alert.alert("No active subscription", "Nothing to restore.");
      }
    } catch (err: any) {
      Alert.alert("Restore failed", err.message ?? "Please try again.");
    } finally {
      setIsPurchasing(false);
    }
  }, [onPurchaseComplete]);

  return (
    <View className="flex-1 bg-brand-950 px-6 pt-16 pb-10">
      {/* Header */}
      <View className="items-center mb-8">
        <Text className="text-4xl mb-4">🚀</Text>
        <Text className="text-3xl font-bold text-white text-center mb-2">
          Unlock Unlimited Habits
        </Text>
        <Text className="text-base text-brand-200 text-center">
          Track as many habits as you want, access detailed analytics, and
          customize your reminders.
        </Text>
      </View>

      {/* Feature list */}
      <View className="mb-8">
        {[
          "Unlimited habit tracking",
          "Advanced streak analytics",
          "Custom notification schedules",
          "Priority support",
        ].map((feature) => (
          <View key={feature} className="flex-row items-center mb-3">
            <Text className="text-success text-lg mr-3">✓</Text>
            <Text className="text-white text-base">{feature}</Text>
          </View>
        ))}
      </View>

      {/* Package options */}
      {isLoading ? (
        <ActivityIndicator color="#60A5FA" size="large" />
      ) : (
        <View className="gap-3 mb-6">
          {packages.map((pkg) => (
            <Pressable
              key={pkg.identifier}
              onPress={() => handlePurchase(pkg)}
              disabled={isPurchasing}
              className="rounded-xl bg-brand-600 py-4 px-5"
            >
              <Text className="text-white text-center font-semibold text-lg">
                {pkg.product.title} — {pkg.product.priceString}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Restore & dismiss */}
      <View className="items-center gap-3">
        <Pressable onPress={handleRestore} disabled={isPurchasing}>
          <Text className="text-brand-300 text-sm underline">
            Restore purchases
          </Text>
        </Pressable>
        <Pressable onPress={onDismiss}>
          <Text className="text-brand-400 text-sm">Maybe later</Text>
        </Pressable>
      </View>
    </View>
  );
}
