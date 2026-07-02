import { X } from "lucide-react";
import { Link } from "react-router-dom";
import { useShortlistStore, type ShortlistedProfile } from "@/store/useShortlistStore";
import { formatFollowers } from "@/utils/formatters";

interface ShortlistItemProps {
  profile: ShortlistedProfile;
}

export function ShortlistItem({ profile }: ShortlistItemProps) {
  const { removeProfile } = useShortlistStore();

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 group">
      <img
        src={profile.picture}
        alt={profile.fullname}
        className="w-10 h-10 rounded-full object-cover shrink-0"
        onError={(e) => {
          e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
            profile.fullname
          )}&background=7c3aed&color=fff&size=40`;
        }}
      />
      <div className="flex-1 min-w-0">
        <Link
          to={`/profile/${profile.username}?platform=${profile.platform}`}
          className="font-medium text-sm text-gray-900 hover:text-violet-600 truncate block"
        >
          @{profile.username}
        </Link>
        <p className="text-xs text-gray-500 truncate">
          {formatFollowers(profile.followers)} followers
        </p>
      </div>
      <button
        onClick={() => removeProfile(profile.user_id)}
        aria-label={`Remove ${profile.username} from shortlist`}
        className="p-1 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X size={14} />
      </button>
    </div>
  );
}
