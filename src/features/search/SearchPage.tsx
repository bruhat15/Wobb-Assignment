import { useState, useMemo } from "react";
import type { Platform } from "@/types";
import { Layout } from "@/components/Layout";
import { PlatformFilter } from "./PlatformFilter";
import { ProfileList } from "./ProfileList";
import { extractProfiles, filterProfiles } from "@/utils/dataHelpers";

export function SearchPage() {
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [searchQuery, setSearchQuery] = useState("");

  const allProfiles = useMemo(() => extractProfiles(platform), [platform]);
  const filtered = useMemo(
    () => filterProfiles(allProfiles, searchQuery),
    [allProfiles, searchQuery]
  );

  const handlePlatformChange = (p: Platform) => {
    setPlatform(p);
    setSearchQuery("");
  };

  return (
    <Layout>
      <section aria-label="Search influencers">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Find Influencers</h1>
        <p className="text-gray-500 mb-6 text-sm">
          Browse top creators across Instagram, YouTube, and TikTok
        </p>

        <PlatformFilter
          selected={platform}
          onChange={handlePlatformChange}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <p
          className="text-xs text-gray-400 mb-3"
          aria-live="polite"
          aria-atomic="true"
        >
          {searchQuery
            ? `${filtered.length} of ${allProfiles.length} results`
            : `${allProfiles.length} influencers on ${platform}`}
        </p>

        <ProfileList
          profiles={filtered}
          platform={platform}
          isFiltered={searchQuery.trim().length > 0}
        />
      </section>
    </Layout>
  );
}
