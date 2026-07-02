import { Users } from "lucide-react";
import type { Platform, UserProfileSummary } from "@/types";
import { ProfileCard } from "./ProfileCard";

interface ProfileListProps {
  profiles: UserProfileSummary[];
  platform: Platform;
  isFiltered: boolean;
}

export function ProfileList({ profiles, platform, isFiltered }: ProfileListProps) {
  if (profiles.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-col items-center justify-center py-16 text-gray-400 gap-3"
      >
        <Users size={40} strokeWidth={1} />
        <p className="text-sm text-center">
          {isFiltered
            ? "No influencers matched your search. Try a different name."
            : "No influencers found on this platform."}
        </p>
      </div>
    );
  }

  return (
    <ul role="list" className="space-y-3">
      {profiles.map((profile) => (
        <li key={profile.user_id}>
          <ProfileCard profile={profile} platform={platform} />
        </li>
      ))}
    </ul>
  );
}
