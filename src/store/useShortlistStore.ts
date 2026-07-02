import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfileSummary, Platform } from "@/types";

export interface ShortlistedProfile extends UserProfileSummary {
  platform: Platform;
}

interface ShortlistState {
  profiles: ShortlistedProfile[];
  isOpen: boolean;
  addProfile: (profile: UserProfileSummary, platform: Platform) => void;
  removeProfile: (userId: string) => void;
  isInList: (userId: string) => boolean;
  toggleDrawer: () => void;
  closeDrawer: () => void;
}

export const useShortlistStore = create<ShortlistState>()(
  persist(
    (set, get) => ({
      profiles: [],
      isOpen: false,

      addProfile: (profile, platform) => {
        const exists = get().profiles.some((p) => p.user_id === profile.user_id);
        if (exists) return;
        set((state) => ({
          profiles: [...state.profiles, { ...profile, platform }],
          isOpen: true,
        }));
      },

      removeProfile: (userId) =>
        set((state) => ({
          profiles: state.profiles.filter((p) => p.user_id !== userId),
        })),

      isInList: (userId) => get().profiles.some((p) => p.user_id === userId),

      toggleDrawer: () => set((state) => ({ isOpen: !state.isOpen })),
      closeDrawer: () => set({ isOpen: false }),
    }),
    {
      name: "wobb-shortlist",
      partialize: (state) => ({ profiles: state.profiles }),
    }
  )
);
