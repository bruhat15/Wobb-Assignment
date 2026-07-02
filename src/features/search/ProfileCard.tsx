import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import type { Platform, UserProfileSummary } from "@/types";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { AddToListButton } from "@/features/shortlist/AddToListButton";
import { formatFollowers, formatEngagementRate } from "@/utils/formatters";

interface ProfileCardProps {
  profile: UserProfileSummary;
  platform: Platform;
}

export function ProfileCard({ profile, platform }: ProfileCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/profile/${profile.username}?platform=${platform}`);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md hover:border-violet-100 transition-all group"
      aria-label={`${profile.fullname} - ${formatFollowers(profile.followers)} followers`}
    >
      <button
        onClick={handleClick}
        className="flex items-center gap-4 flex-1 text-left min-w-0"
        aria-label={`View profile of ${profile.fullname}`}
      >
        <img
          src={profile.picture}
          alt={profile.fullname}
          className="w-12 h-12 rounded-full object-cover ring-2 ring-gray-100 group-hover:ring-violet-200 transition-all shrink-0"
          onError={(e) => {
            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
              profile.fullname
            )}&background=7c3aed&color=fff&size=48`;
          }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-semibold text-gray-900 text-sm">
              @{profile.username}
            </span>
            <VerifiedBadge verified={profile.is_verified} />
          </div>
          <div className="text-xs text-gray-500 truncate">{profile.fullname}</div>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
            <span>{formatFollowers(profile.followers)} followers</span>
            {profile.engagement_rate !== undefined && (
              <span>{formatEngagementRate(profile.engagement_rate)} eng.</span>
            )}
          </div>
        </div>
      </button>

      <div className="shrink-0">
        <AddToListButton profile={profile} platform={platform} variant="card" />
      </div>
    </motion.article>
  );
}
