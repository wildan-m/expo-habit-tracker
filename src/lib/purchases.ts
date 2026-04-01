import Purchases, {
  type CustomerInfo,
  type PurchasesPackage,
  LOG_LEVEL,
} from "react-native-purchases";
import { Platform } from "react-native";

const REVENUECAT_API_KEY_IOS =
  process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_IOS ?? "";

const PREMIUM_ENTITLEMENT = "premium";

/**
 * Initialize the RevenueCat SDK. Call once at app startup, after the user
 * has been authenticated. Passing the Supabase user ID as appUserID keeps
 * purchase history tied to the auth identity across devices.
 */
export async function initializePurchases(userId: string) {
  if (Platform.OS !== "ios") return;

  Purchases.setLogLevel(LOG_LEVEL.VERBOSE);
  Purchases.configure({
    apiKey: REVENUECAT_API_KEY_IOS,
    appUserID: userId,
  });
}

/**
 * Fetch available subscription packages from the configured RevenueCat offering.
 */
export async function getOfferings(): Promise<PurchasesPackage[]> {
  const offerings = await Purchases.getOfferings();
  const current = offerings.current;

  if (!current?.availablePackages.length) {
    return [];
  }

  return current.availablePackages;
}

/**
 * Purchase a specific package. Returns the updated CustomerInfo on success.
 * Throws if the purchase is cancelled or fails.
 */
export async function purchasePackage(
  pkg: PurchasesPackage,
): Promise<CustomerInfo> {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  return customerInfo;
}

/**
 * Restore previous purchases (e.g., after reinstalling the app or
 * switching devices). Returns the updated CustomerInfo.
 */
export async function restorePurchases(): Promise<CustomerInfo> {
  return Purchases.restorePurchases();
}

/**
 * Check whether the current user has an active premium entitlement.
 */
export async function checkPremiumStatus(): Promise<boolean> {
  const customerInfo = await Purchases.getCustomerInfo();
  return PREMIUM_ENTITLEMENT in customerInfo.entitlements.active;
}
