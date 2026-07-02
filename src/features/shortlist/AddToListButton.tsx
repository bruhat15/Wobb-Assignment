import type { UserProfileSummary, Platform } from "@/types";
import { useShortlistStore } from "@/store/useShortlistStore";
import { Plus, Check } from "lucide-react";

interface AddToListButtonProps {
  profile: UserProfileSummary;
  platform: Platform;
  variant?: "card" | "detail";
}

export function AddToListButton({
  profile,
  platform,
  variant = "card",
}: AddToListButtonProps) {
  const { addProfile, removeProfile, isInList } = useShortlistStore();
  const inList = isInList(profile.user_id);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inList) {
      removeProfile(profile.user_id);
    } else {
      addProfile(profile, platform);
    }
  };

  if (variant === "detail") {
    return (
      <button
        onClick={handleClick}
        aria-label={inList ? "Remove from shortlist" : "Add to shortlist"}
        className={`mt-4 flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all ${
          inList
            ? "bg-green-100 text-green-700 border border-green-300 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
            : "bg-violet-600 text-white hover:bg-violet-700"
        }`}
      >
        {inList ? <Check size={16} /> : <Plus size={16} />}
        {inList ? "In Shortlist" : "Add to Shortlist"}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      aria-label={inList ? "Remove from shortlist" : "Add to shortlist"}
      className={`px-3 py-1.5 text-sm rounded-md font-medium transition-all shrink-0 ${
        inList
          ? "bg-green-100 text-green-700 border border-green-200 hover:bg-red-50 hover:text-red-600"
          : "bg-violet-600 text-white hover:bg-violet-700"
      }`}
    >
      {inList ? (
        <Check size={14} className="inline mr-1" />
      ) : (
        <Plus size={14} className="inline mr-1" />
      )}
      {inList ? "Added" : "Add"}
    </button>
  );
}
