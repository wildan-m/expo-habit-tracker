import * as AppleAuthentication from "expo-apple-authentication";
import * as Crypto from "expo-crypto";
import { supabase } from "./supabase";

/**
 * Initiate Apple Sign-In and exchange the credential for a Supabase session.
 *
 * Flow:
 * 1. Generate a random nonce for replay protection
 * 2. Present the native Apple Sign-In sheet
 * 3. Pass the Apple identity token + nonce to Supabase Auth
 * 4. Supabase verifies the token with Apple and creates/links the user
 *
 * The user's profile row is created automatically via a Supabase trigger
 * on auth.users insert (see migration 002_create_profile_trigger.sql).
 */
export async function signInWithApple() {
  const rawNonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce,
  );

  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  });

  if (!credential.identityToken) {
    throw new Error("Apple Sign-In failed: no identity token received.");
  }

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "apple",
    token: credential.identityToken,
    nonce: rawNonce,
  });

  if (error) throw error;

  // Apple only provides the full name on the very first sign-in.
  // Persist it immediately so we don't lose it.
  if (credential.fullName?.givenName && data.user) {
    const displayName = [
      credential.fullName.givenName,
      credential.fullName.familyName,
    ]
      .filter(Boolean)
      .join(" ");

    await supabase
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", data.user.id);
  }

  return data;
}

/**
 * Sign the user out and clear the stored session.
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
