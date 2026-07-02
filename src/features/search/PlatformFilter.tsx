import { Search } from "lucide-react";
import type { Platform } from "@/types";
import { PLATFORMS, getPlatformLabel } from "@/utils/dataHelpers";

const PLATFORM_ICONS: Record<Platform, React.ReactNode> = {
  instagram: <span className="text-xs font-bold leading-none">IG</span>,
  youtube: <span className="text-xs font-bold leading-none">YT</span>,
  tiktok: <span className="text-xs font-bold leading-none">TT</span>,
};

interface PlatformFilterProps {
  selected: Platform;
  onChange: (platform: Platform) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function PlatformFilter({
  selected,
  onChange,
  searchQuery,
  onSearchChange,
}: PlatformFilterProps) {
  return (
    <div className="mb-6 space-y-4">
      <div role="tablist" aria-label="Filter by platform" className="flex gap-2 flex-wrap">
        {PLATFORMS.map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={selected === p}
            type="button"
            onClick={() => onChange(p)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
              selected === p
                ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:text-violet-600"
            }`}
          >
            {PLATFORM_ICONS[p]}
            {getPlatformLabel(p)}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by username or full name..."
          aria-label="Search influencers"
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
        />
      </div>
    </div>
  );
}
