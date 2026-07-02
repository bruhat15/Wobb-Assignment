import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Layout } from "@/components/Layout";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { AddToListButton } from "@/features/shortlist/AddToListButton";
import { StatCard } from "@/components/StatCard";
import type { FullUserProfile, Platform, ProfileDetailResponse } from "@/types";
import { formatFollowers, formatEngagementRate } from "@/utils/formatters";
import { loadProfileByUsername } from "@/utils/profileLoader";

function getPlatformFromParam(param: string | null): Platform {
  if (param === "instagram" || param === "youtube" || param === "tiktok") {
    return param;
  }
  return "instagram";
}

export function ProfileDetailPage() {
  const { username } = useParams<{ username: string }>();
  const [searchParams] = useSearchParams();
  const platform = getPlatformFromParam(searchParams.get("platform"));

  const [profileData, setProfileData] = useState<ProfileDetailResponse | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;

    let isActive = true;

    loadProfileByUsername(username)
      .then((data) => {
        if (!isActive) return;
        setProfileData(data);
      })
      .catch(() => {
        if (!isActive) return;
        setError("Failed to load profile. Please try again.");
      })
      .finally(() => {
        if (!isActive) return;
        setLoaded(true);
      });

    return () => {
      isActive = false;
    };
  }, [username]);

  if (!username) {
    return (
      <Layout>
        <p className="text-red-500">Invalid profile URL.</p>
        <Link to="/" className="text-violet-600 underline mt-2 inline-block">
          Back to search
        </Link>
      </Layout>
    );
  }

  if (!loaded) {
    return (
      <Layout>
        <div className="animate-pulse space-y-4 max-w-2xl">
          <div className="flex gap-4 items-center">
            <div className="w-24 h-24 rounded-full bg-gray-200 shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-5 bg-gray-200 rounded w-48" />
              <div className="h-4 bg-gray-200 rounded w-32" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !profileData || !profileData.data?.success) {
    return (
      <Layout>
        <div className="text-center py-16">
          <p className="text-red-500 mb-4">
            {error ?? `Could not find profile for @${username}.`}
          </p>
          <Link
            to="/"
            className="text-violet-600 hover:underline inline-flex items-center gap-1"
          >
            <ArrowLeft size={16} /> Back to search
          </Link>
        </div>
      </Layout>
    );
  }

  const user: FullUserProfile = profileData.data.user_profile;

  return (
    <Layout>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-violet-600 mb-6 transition-colors"
      >
        <ArrowLeft size={15} /> Back to search
      </Link>

      <div className="max-w-2xl">
        <div className="flex gap-5 items-start mb-6">
          <img
            src={user.picture}
            alt={user.fullname}
            className="w-24 h-24 rounded-full object-cover ring-4 ring-violet-100 shrink-0"
            onError={(e) => {
              e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user.fullname
              )}&background=7c3aed&color=fff&size=96`;
            }}
          />
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-1 flex-wrap">
              @{user.username}
              <VerifiedBadge verified={user.is_verified} />
            </h1>
            <p className="text-gray-500">{user.fullname}</p>
            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-medium capitalize">
              {platform}
            </span>
            {user.description && (
              <p className="mt-2 text-sm text-gray-700 leading-relaxed">
                {user.description}
              </p>
            )}
            <div className="flex gap-3 mt-3 flex-wrap">
              <AddToListButton profile={user} platform={platform} variant="detail" />
              {user.url && (
                <a
                  href={user.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:border-violet-300 hover:text-violet-600 transition-colors"
                >
                  <ExternalLink size={14} /> View Profile
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <StatCard label="Followers" value={formatFollowers(user.followers)} />
          <StatCard
            label="Engagement Rate"
            value={formatEngagementRate(user.engagement_rate)}
          />
          {user.engagements !== undefined && (
            <StatCard
              label="Total Engagements"
              value={formatFollowers(user.engagements)}
            />
          )}
          {user.posts_count !== undefined && (
            <StatCard label="Posts" value={user.posts_count.toLocaleString()} />
          )}
          {user.avg_likes !== undefined && (
            <StatCard label="Avg Likes" value={formatFollowers(user.avg_likes)} />
          )}
          {user.avg_comments !== undefined && (
            <StatCard
              label="Avg Comments"
              value={formatFollowers(user.avg_comments)}
            />
          )}
          {user.avg_views !== undefined && user.avg_views > 0 && (
            <StatCard label="Avg Views" value={formatFollowers(user.avg_views)} />
          )}
          {user.avg_reels_plays !== undefined && user.avg_reels_plays > 0 && (
            <StatCard
              label="Avg Reels Plays"
              value={formatFollowers(user.avg_reels_plays)}
            />
          )}
          {user.gender && (
            <StatCard
              label="Gender"
              value={
                user.gender.charAt(0).toUpperCase() +
                user.gender.slice(1).toLowerCase()
              }
            />
          )}
          {user.age_group && (
            <StatCard label="Age Group" value={user.age_group} />
          )}
        </div>
      </div>
    </Layout>
  );
}
