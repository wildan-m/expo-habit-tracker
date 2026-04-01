import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type PropsWithChildren,
} from "react";
import { type Session, type User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { initializePurchases } from "../lib/purchases";
import { registerForPushNotifications } from "../lib/notifications";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isOnboarded: boolean;
  setOnboarded: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  isLoading: true,
  isOnboarded: false,
  setOnboarded: () => {},
});

/**
 * Provides authentication state to the entire app tree.
 *
 * Responsibilities:
 * - Listen to Supabase auth state changes
 * - Initialize RevenueCat after sign-in
 * - Register push notification token after sign-in
 * - Track onboarding completion state
 */
export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboarded, setIsOnboarded] = useState(false);

  const handleSessionEstablished = useCallback(async (user: User) => {
    // Initialize RevenueCat with the user's Supabase ID so purchase
    // history follows the user across devices.
    await initializePurchases(user.id);

    // Register for push notifications and persist the token.
    await registerForPushNotifications(user.id);

    // Check if the user has completed onboarding by looking at their profile.
    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .single();

    // Consider the user onboarded if they have set a display name.
    if (profile?.display_name) {
      setIsOnboarded(true);
    }
  }, []);

  useEffect(() => {
    // Fetch the initial session from secure storage.
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      if (initialSession?.user) {
        handleSessionEstablished(initialSession.user).finally(() =>
          setIsLoading(false),
        );
      } else {
        setIsLoading(false);
      }
    });

    // Subscribe to auth state changes (sign-in, sign-out, token refresh).
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, updatedSession) => {
      setSession(updatedSession);
      if (updatedSession?.user) {
        handleSessionEstablished(updatedSession.user);
      } else {
        setIsOnboarded(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [handleSessionEstablished]);

  const setOnboarded = useCallback(() => {
    setIsOnboarded(true);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        isOnboarded,
        setOnboarded,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to access the current authentication state.
 * Must be used within an AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
