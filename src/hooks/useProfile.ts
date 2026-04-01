import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import type { Profile } from "../types/database";

const PROFILE_KEY = ["profile"] as const;

/**
 * Fetch the authenticated user's profile from Supabase.
 */
export function useProfile(userId: string | undefined) {
  return useQuery<Profile | null>({
    queryKey: [...PROFILE_KEY, userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId!)
        .single();

      if (error) throw error;
      return data;
    },
  });
}

/**
 * Update the authenticated user's profile fields.
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      updates,
    }: {
      userId: string;
      updates: Partial<Profile>;
    }) => {
      const { data, error } = await supabase
        .from("profiles")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData([...PROFILE_KEY, data.id], data);
    },
  });
}
