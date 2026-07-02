# Wobb Influencer Search — Complete Implementation Plan

> **For the executing agent:** This plan was written after fully reading every file in the
> `c:\Users\kulka\Downloads\vibe-coder-assignment-main\vibe-coder-assignment-main` workspace.
> Every path, type name, bug, and instruction below is grounded in the actual code.
> Do NOT deviate unless a compilation error forces it. Work in small git commits after each numbered section.

---

## 0. AUDIT — Bugs & Issues Found in the Starter

### Confirmed Bugs

| # | File | Issue |
|---|------|-------|
| B1 | `ProfileDetailPage.tsx` line 99 | `engagement_rate * 10000` is wrong. The raw JSON value (e.g. `0.012551`) is already a fraction. Multiply by 100, not 10000. The `formatEngagementRate` util already does `* 100` correctly — use that instead. Shows 125.51% instead of 1.26%. |
| B2 | `ProfileDetailPage.tsx` lines 131–138 | "Engagements" stat card shows `formatEngagementRate(user.engagement_rate)` — a rate string. It should show `user.engagements` (the raw engagement count), formatted like followers. |
| B3 | `dataHelpers.ts` line 27 | `p.username.includes(query)` is case-sensitive. Typing "Mr" won't find "mrbeast". Fix: `.toLowerCase()` on both sides. |
| B4 | `SearchPage.tsx` lines 11, 17–18 | `clickCount` is dead debug state that only logs to the console. Remove it entirely. |
| B5 | `ProfileCard.tsx` | `data-search={searchQuery}` on the `<div>` does nothing. Remove it. |
| B6 | `profileLoader.ts` | `import.meta.glob<ProfileDetailResponse>(...)` type is wrong — glob returns `{ default: T }` shaped modules. The `(result as { default?: ProfileDetailResponse }).default ?? result` workaround is a smell. Fix the generic. |
| B7 | `ProfileDetailPage.tsx` | No error state — if `loadProfileByUsername` throws, the UI hangs on "Loading..." forever. Add `.catch()` and an `error` state. |
| B8 | `ProfileDetailPage.tsx` line 143 | External link with `target="_blank"` is missing `rel="noreferrer"` — security vulnerability. |
| B9 | `ProfileCard.tsx` | Entire card is a `<div onClick>` — not keyboard-accessible. Needs semantic element or proper role. |
| B10 | `index.html` line 7 | `<title>assignment</title>` — should be `<title>Wobb Influencer Search</title>`. |
| B11 | `SearchPage.tsx` | `extractProfiles(platform)` called on every render with no memoization. Wrap in `useMemo`. |
| B12 | No Context exists | The assignment says "uses React Context" — but the starter has no context file at all. Zustand is added from scratch. |

### Code Smells

- `SearchBar.tsx` — imported nowhere, never used. Dead file.
- Duplicate `formatFollowersLocal` in `ProfileCard.tsx` — `formatFollowers` in `formatters.ts` already does this.
- Duplicate `formatFollowersDetail` in `ProfileDetailPage.tsx` — same issue.
- `ProfileCard.tsx` receives `searchQuery` prop only to put it on a `data-*` attribute — never used for highlighting. Entire prop chain `SearchPage → ProfileList → ProfileCard` exists for nothing.
- Fixed `w-[700px]` on `ProfileCard` breaks on mobile.
- `#root` has `width: 1126px` in `index.css` — should be `max-width` only.

---

## 1. TARGET FOLDER STRUCTURE

Reorganise `src/` to feature-based. Only create what is needed:

```
src/
├── App.tsx                           (routing only, no changes besides import paths)
├── main.tsx                          (no changes)
├── index.css                         (full redesign)
├── features/
│   ├── search/
│   │   ├── SearchPage.tsx            (moved + rewritten)
│   │   ├── PlatformFilter.tsx        (moved + rewritten)
│   │   ├── ProfileCard.tsx           (moved + rewritten)
│   │   └── ProfileList.tsx           (moved + rewritten)
│   ├── profile/
│   │   └── ProfileDetailPage.tsx     (moved + rewritten)
│   └── shortlist/
│       ├── AddToListButton.tsx       (NEW)
│       ├── ShortlistDrawer.tsx       (NEW)
│       ├── ShortlistItem.tsx         (NEW)
│       └── ShortlistButton.tsx       (NEW)
├── components/
│   ├── Layout.tsx                    (rewritten)
│   ├── VerifiedBadge.tsx             (updated)
│   └── StatCard.tsx                  (NEW)
├── store/
│   └── useShortlistStore.ts          (NEW — Zustand)
├── types/
│   └── index.ts                      (add avg_reels_plays)
├── utils/
│   ├── dataHelpers.ts                (fix case sensitivity)
│   ├── formatters.ts                 (no changes)
│   └── profileLoader.ts              (fix glob type)
└── assets/
    └── data/                         (DO NOT TOUCH — glob depends on exact paths)
```

**IMPORTANT:** When moving files, update every import to use the `@/` alias.
The alias is already configured in `vite.config.ts` and `tsconfig.app.json`.

---

## 2. DEPENDENCIES TO INSTALL

Run this **one command** only:

```bash
npm install zustand framer-motion lucide-react
```

**Why each:**
- `zustand` — lightweight state with built-in `persist` middleware for localStorage. No boilerplate Context wrapper needed.
- `framer-motion` — spring-physics drawer animation. CSS transitions cannot do this properly.
- `lucide-react` — tree-shakeable SVG icons. No external CDN needed.

**Do NOT install anything else.**

---

## 3. STEP-BY-STEP EXECUTION (each step = one git commit)

---

### STEP 1 — Fix all bugs
**Commit message:** `fix: correct engagement rate, search case sensitivity, security attrs, dead code`

#### `index.html`
Line 7: Change `<title>assignment</title>` to `<title>Wobb Influencer Search</title>`

#### `src/utils/dataHelpers.ts`
Fix line 27 — make username search case-insensitive:
```ts
const matchUsername = p.username.toLowerCase().includes(query.toLowerCase());
```

#### `src/pages/ProfileDetailPage.tsx`

**Fix 1 — engagement rate (line 99):** Replace:
```tsx
? (user.engagement_rate * 10000).toFixed(2) + "%"
```
With:
```tsx
? formatEngagementRate(user.engagement_rate)
```
(`formatEngagementRate` is already imported on line 6 — just use it.)

**Fix 2 — engagements stat card (lines 131–138):** Replace the inner content:
```tsx
{user.engagements !== undefined && (
  <div className="border p-2 rounded">
    <div className="text-gray-500">Engagements</div>
    <div className="font-semibold">
      {formatFollowersDetail(user.engagements)}
    </div>
  </div>
)}
```

**Fix 3 — external link security (line 143):** Add `rel="noreferrer"`:
```tsx
<a href={user.url} target="_blank" rel="noreferrer" className="...">
```

**Fix 4 — add error state:** Add `error` state after `loaded` state (line 22):
```tsx
const [error, setError] = useState<string | null>(null);
```

Inside `useEffect`, change the `.then()` to include `.catch()`:
```tsx
loadProfileByUsername(username)
  .then((data) => {
    setProfileData(data);
    setLoaded(true);
  })
  .catch(() => {
    setError("Failed to load profile.");
    setLoaded(true);
  });
```

After the `!loaded` guard block, add:
```tsx
if (error) {
  return (
    <Layout title={`@${username}`}>
      <p className="text-red-600 mb-4">{error}</p>
      <Link to="/" className="text-blue-600 underline">Back to search</Link>
    </Layout>
  );
}
```

#### `src/pages/SearchPage.tsx`
Remove lines 11, 17–18 (the `clickCount` state and its usage). Keep the `handleProfileClick` function for now (will clean up in Step 4).

---

### STEP 2 — Install dependencies
**Commit message:** `chore: add zustand, framer-motion, lucide-react`

```bash
npm install zustand framer-motion lucide-react
```

This only changes `package.json` and `package-lock.json`. No code changes in this commit.

---

### STEP 3 — Create the Zustand store
**Commit message:** `feat(store): add Zustand shortlist store with localStorage persistence`

**Create `src/store/useShortlistStore.ts`:**

```typescript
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
```

---

### STEP 4 — Restructure folders + remove dead code
**Commit message:** `refactor: feature-based folder structure, remove dead SearchBar component`

1. Create `src/features/search/` — move `PlatformFilter.tsx`, `ProfileCard.tsx`, `ProfileList.tsx`, `SearchPage.tsx` here
2. Create `src/features/profile/` — move `ProfileDetailPage.tsx` here
3. Create `src/features/shortlist/` — empty for now (populated in Step 5)
4. **Delete** `src/components/SearchBar.tsx` — unused, never imported anywhere
5. Keep `src/components/Layout.tsx` and `src/components/VerifiedBadge.tsx` in place

**Update `src/App.tsx`** import paths:
```tsx
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { SearchPage } from "@/features/search/SearchPage";
import { ProfileDetailPage } from "@/features/profile/ProfileDetailPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/profile/:username" element={<ProfileDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

**In `ProfileCard.tsx`** (now at `src/features/search/ProfileCard.tsx`):
- Remove `formatFollowersLocal` function entirely
- Import `formatFollowers` from `@/utils/formatters` instead
- Remove `searchQuery` prop (interface + JSX usage)
- Remove `onProfileClick` prop — navigation happens inside via `useNavigate`, parent needs no callback
- Remove `data-search={searchQuery}` attribute
- Fix accessibility: wrap in `<article>` with a `<button>` for the clickable area

**In `ProfileList.tsx`** — remove `searchQuery` and `onProfileClick` props:
```tsx
interface ProfileListProps {
  profiles: UserProfileSummary[];
  platform: Platform;
}
```

**In `SearchPage.tsx`** — remove `handleProfileClick` and the `onProfileClick` prop from `<ProfileList>`.

---

### STEP 5 — Build Shortlist Feature Components
**Commit message:** `feat(shortlist): implement AddToListButton, ShortlistDrawer, ShortlistItem, ShortlistButton`

#### `src/features/shortlist/AddToListButton.tsx`

This button is shared between `ProfileCard` and `ProfileDetailPage`:

```tsx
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
```

#### `src/features/shortlist/ShortlistItem.tsx`

```tsx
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
```

#### `src/features/shortlist/ShortlistDrawer.tsx`

```tsx
import { AnimatePresence, motion } from "framer-motion";
import { X, Users } from "lucide-react";
import { useShortlistStore } from "@/store/useShortlistStore";
import { ShortlistItem } from "./ShortlistItem";

export function ShortlistDrawer() {
  const { profiles, isOpen, closeDrawer, removeProfile } = useShortlistStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/30 z-40"
            aria-hidden="true"
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-label="Shortlist"
            aria-modal="true"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-50 flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-4 border-b">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-violet-600" />
                <h2 className="font-semibold text-gray-900">Shortlist</h2>
                <span className="ml-1 bg-violet-100 text-violet-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                  {profiles.length}
                </span>
              </div>
              <button
                onClick={closeDrawer}
                aria-label="Close shortlist"
                className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {profiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
                  <Users size={40} strokeWidth={1} />
                  <p className="text-sm text-center">
                    No influencers added yet.
                    <br />
                    Click "Add" on any profile.
                  </p>
                </div>
              ) : (
                <ul role="list" className="space-y-1">
                  {profiles.map((profile) => (
                    <li key={profile.user_id}>
                      <ShortlistItem profile={profile} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {profiles.length > 0 && (
              <div className="border-t p-4">
                <button
                  onClick={() =>
                    profiles.forEach((p) => removeProfile(p.user_id))
                  }
                  className="w-full text-sm text-red-500 hover:text-red-700 py-2"
                >
                  Clear all
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
```

#### `src/features/shortlist/ShortlistButton.tsx`

```tsx
import { Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useShortlistStore } from "@/store/useShortlistStore";

export function ShortlistButton() {
  const { profiles, toggleDrawer } = useShortlistStore();
  const count = profiles.length;

  return (
    <button
      onClick={toggleDrawer}
      aria-label={`Open shortlist (${count} profiles)`}
      className="relative flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-full hover:bg-violet-700 transition-colors shadow-md"
    >
      <Users size={16} />
      <span className="text-sm font-medium">Shortlist</span>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key="badge"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
```

---

### STEP 6 — Update Layout
**Commit message:** `feat(layout): sticky header with shortlist button and drawer integration`

**Replace `src/components/Layout.tsx` entirely:**

```tsx
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ShortlistButton } from "@/features/shortlist/ShortlistButton";
import { ShortlistDrawer } from "@/features/shortlist/ShortlistDrawer";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export function Layout({ children, title }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-gray-200 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-lg text-gray-900 hover:text-violet-600 transition-colors"
          >
            <span className="text-violet-600 text-xl">✦</span>
            Wobb Search
          </Link>
          <ShortlistButton />
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        {title && (
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{title}</h1>
        )}
        {children}
      </main>

      <ShortlistDrawer />
    </div>
  );
}
```

---

### STEP 7a — Redesign: CSS Design System
**Commit message:** `redesign(css): Inter font, design tokens, focus-visible ring`

**Replace `src/index.css` entirely:**

```css
@import "tailwindcss";
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap");

:root {
  --font-sans: "Inter", system-ui, sans-serif;
  --color-brand: #7c3aed;
  --color-brand-light: #ede9fe;
  --color-surface: #ffffff;
  --color-surface-2: #f9fafb;
  --color-border: #e5e7eb;
  --color-text: #111827;
  --color-text-muted: #6b7280;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--font-sans);
  color: var(--color-text);
  background: var(--color-surface-2);
  -webkit-font-smoothing: antialiased;
}

:focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: 2px;
  border-radius: 4px;
}
```

---

### STEP 7b — Redesign: Search Feature Components
**Commit message:** `redesign(search): PlatformFilter pills, ProfileCard accessible, ProfileList empty state`

#### `src/features/search/PlatformFilter.tsx`

```tsx
import { Search, Instagram, Youtube } from "lucide-react";
import type { Platform } from "@/types";
import { PLATFORMS, getPlatformLabel } from "@/utils/dataHelpers";

const PLATFORM_ICONS: Record<Platform, React.ReactNode> = {
  instagram: <Instagram size={16} />,
  youtube: <Youtube size={16} />,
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
```

#### `src/features/search/ProfileCard.tsx`

```tsx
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
      aria-label={`${profile.fullname} — ${formatFollowers(profile.followers)} followers`}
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
```

#### `src/features/search/ProfileList.tsx`

```tsx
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
```

#### `src/features/search/SearchPage.tsx`

```tsx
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
```

---

### STEP 7c — Redesign: Profile Detail Page
**Commit message:** `redesign(profile): skeleton loading, stats grid, AddToList button, error state`

**Replace `src/features/profile/ProfileDetailPage.tsx` entirely:**

```tsx
import { useEffect, useState, useCallback } from "react";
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

  const load = useCallback(async () => {
    if (!username) return;
    try {
      const data = await loadProfileByUsername(username);
      setProfileData(data);
    } catch {
      setError("Failed to load profile. Please try again.");
    } finally {
      setLoaded(true);
    }
  }, [username]);

  useEffect(() => {
    load();
  }, [load]);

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
```

---

### STEP 7d — Redesign: Shared Components
**Commit message:** `redesign(components): StatCard new, VerifiedBadge improved`

#### `src/components/StatCard.tsx` (NEW FILE)

```tsx
interface StatCardProps {
  label: string;
  value: string;
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
        {label}
      </p>
      <p className="text-lg font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}
```

#### `src/components/VerifiedBadge.tsx` (REPLACE)

```tsx
interface VerifiedBadgeProps {
  verified: boolean;
}

export function VerifiedBadge({ verified }: VerifiedBadgeProps) {
  if (!verified) return null;
  return (
    <span
      aria-label="Verified account"
      title="Verified"
      className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-500 text-white text-[9px] font-bold ml-0.5 shrink-0"
    >
      ✓
    </span>
  );
}
```

---

### STEP 8 — Fix TypeScript types
**Commit message:** `types: add avg_reels_plays to FullUserProfile`

**Edit `src/types/index.ts`** — add the missing field to `FullUserProfile`:

```typescript
export type Platform = "instagram" | "youtube" | "tiktok";

export interface UserProfileSummary {
  user_id: string;
  username: string;
  url: string;
  picture: string;
  fullname: string;
  is_verified: boolean;
  followers: number;
  engagements?: number;
  engagement_rate?: number;
  handle?: string;
  avg_views?: number;
}

export interface SearchAccount {
  account: {
    user_profile: UserProfileSummary;
    audience_source: string;
  };
}

export interface SearchData {
  total: number;
  accounts: SearchAccount[];
}

export interface FullUserProfile extends UserProfileSummary {
  type?: string;
  description?: string;
  is_business?: boolean;
  posts_count?: number;
  avg_likes?: number;
  avg_comments?: number;
  avg_reels_plays?: number;   // ADD THIS — exists in JSON but was missing from type
  gender?: string;
  age_group?: string;
}

export interface ProfileDetailResponse {
  cached?: boolean;
  data: {
    success: boolean;
    user_profile: FullUserProfile;
  };
}
```

---

### STEP 9 — Fix profileLoader glob type
**Commit message:** `fix(profileLoader): correct import.meta.glob type, remove unsafe cast`

**Replace `src/utils/profileLoader.ts` entirely:**

```typescript
import type { ProfileDetailResponse } from "@/types";

const profileModules = import.meta.glob<{ default: ProfileDetailResponse }>(
  "../assets/data/profiles/*.json"
);

export async function loadProfileByUsername(
  username: string
): Promise<ProfileDetailResponse | null> {
  const path = `../assets/data/profiles/${username}.json`;
  const loader = profileModules[path];

  if (!loader) {
    return null;
  }

  const module = await loader();
  return module.default;
}
```

---

### STEP 10 — Verification + README
**Commit message:** `docs: comprehensive README with changes, libraries, assumptions, trade-offs`

Run these commands and fix any errors before committing:
```bash
npm run build
npm run lint
```

**Replace `README.md` with the following content:**

```markdown
# Wobb Influencer Search

A polished influencer discovery application built for the Wobb take-home assignment.

## Live Demo
<!-- Add URL here if deployed to Vercel/Netlify -->

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## What Changed

### Bugs Fixed
1. **Engagement rate displayed incorrectly** — `ProfileDetailPage` multiplied by 10,000 instead of 100, showing 125% instead of 1.25%. Fixed by using the shared `formatEngagementRate` utility.
2. **Engagements stat card showed wrong value** — displayed the formatted rate string instead of the raw engagement count. Fixed to show the `engagements` number.
3. **Search was case-sensitive** — `username.includes(query)` didn't lowercase both sides. Typing "Mr" wouldn't find "mrbeast". Fixed.
4. **No error state on profile load** — if the async profile load failed, the UI was stuck on "Loading..." forever. Added `.catch()` + error state.
5. **External link security vulnerability** — `target="_blank"` link was missing `rel="noreferrer"`. Fixed.
6. **Dead debug state** — `clickCount` state in `SearchPage` only logged to console. Removed.
7. **Wrong `import.meta.glob` type** — caused an unsafe double cast `(result as { default? })`. Fixed with correct `{ default: T }` generic.
8. **`SearchBar.tsx` was dead code** — imported nowhere, never used. Deleted.
9. **Fixed card width broke on mobile** — `w-[700px]` caused horizontal overflow. Removed.
10. **Page title was "assignment"** — changed to "Wobb Influencer Search".

### Architecture Changes
- **Feature-based folder structure**: `src/features/{search,profile,shortlist}/` instead of flat `src/components/`
- **Eliminated prop drilling**: `searchQuery` was threaded through `SearchPage → ProfileList → ProfileCard` for a dead `data-*` attribute. Removed entirely.
- **Removed duplicate formatters**: Both `ProfileCard` and `ProfileDetailPage` had their own local `formatFollowersLocal`/`formatFollowersDetail` functions. Both now use the shared `formatters.ts`.
- **Zustand store**: `src/store/useShortlistStore.ts` manages the shortlist state with localStorage persistence.

### Libraries Added

| Library | Why |
|---------|-----|
| `zustand` | Lightweight state management with built-in `persist` middleware. No Context wrapper boilerplate. Perfect size for this use case. |
| `framer-motion` | Spring-physics drawer animation and card entrance animations. CSS transitions cannot achieve spring physics or `AnimatePresence` exit animations. |
| `lucide-react` | Consistent, tree-shakeable SVG icon set. Avoids emoji/unicode rendering inconsistencies across OS/browsers. |

## Assumptions Made
- Profile `user_id` is the canonical identifier for duplicate prevention in the shortlist (not `username`), since IDs are stable.
- The `platform` query param on `/profile/:username` is optional — if missing, it defaults to `"instagram"` for the label. Profile data still loads correctly since it's keyed by username filename.
- No backend needed — all data is static JSON bundled at build time via Vite.
- Profile images from the CDN can expire — added `onError` fallbacks using `ui-avatars.com` to show initials.

## Trade-offs
- **localStorage for persistence**: Simple and zero-dependency. Trade-off: wiped when user clears browser storage. Acceptable at this scale.
- **Drawer auto-opens on first add**: Intentional UX feedback to confirm the action. Could be a user preference setting with more time.
- **No skeleton on search list**: The data is synchronous (JSON import), so no loading state is needed there. Skeleton only implemented on async profile detail load.
- **No URL-based search state**: `?platform=youtube&q=mr` would make searches shareable/bookmarkable, but adds complexity. Left as a future improvement.

## Remaining Improvements (with more time)
- Unit tests with Vitest + Testing Library for the store and filter logic
- E2E tests with Playwright for add/remove/persist flow  
- Deploy to Vercel and add live URL
- URL-based filter state so searches are bookmarkable
- "Compare profiles" side-by-side view for shortlisted profiles
- Progressive image loading (blur-up placeholder while CDN images load)
- Keyboard shortcut to open/close the shortlist drawer
```

---

## 4. GIT COMMIT SEQUENCE

| Order | Message | Files |
|-------|---------|-------|
| 1 | `fix: correct engagement rate, search case sensitivity, security attrs, dead code` | `ProfileDetailPage.tsx`, `dataHelpers.ts`, `SearchPage.tsx`, `index.html` |
| 2 | `chore: add zustand, framer-motion, lucide-react` | `package.json`, `package-lock.json` |
| 3 | `feat(store): add Zustand shortlist store with localStorage persistence` | `src/store/useShortlistStore.ts` |
| 4 | `refactor: feature-based folder structure, remove dead SearchBar component` | All moved files, `App.tsx`, delete `SearchBar.tsx` |
| 5 | `feat(shortlist): implement AddToListButton, ShortlistDrawer, ShortlistItem, ShortlistButton` | 4 new files in `src/features/shortlist/` |
| 6 | `feat(layout): sticky header with shortlist button and drawer integration` | `src/components/Layout.tsx` |
| 7a | `redesign(css): Inter font, design tokens, focus-visible ring` | `src/index.css` |
| 7b | `redesign(search): PlatformFilter pills, ProfileCard accessible, ProfileList empty state, SearchPage` | 4 files in `src/features/search/` |
| 7c | `redesign(profile): skeleton loading, stats grid, AddToList button, error state` | `src/features/profile/ProfileDetailPage.tsx` |
| 7d | `redesign(components): StatCard new component, VerifiedBadge improved` | `src/components/StatCard.tsx`, `src/components/VerifiedBadge.tsx` |
| 8 | `types: add avg_reels_plays to FullUserProfile` | `src/types/index.ts` |
| 9 | `fix(profileLoader): correct import.meta.glob type, remove unsafe cast` | `src/utils/profileLoader.ts` |
| 10 | `docs: comprehensive README with changes, libraries, assumptions, trade-offs` | `README.md` |

---

## 5. CRITICAL DO-NOTS

1. **Do NOT** install any npm packages except `zustand framer-motion lucide-react`.
2. **Do NOT** touch `vite.config.ts`, `tsconfig.app.json`, `tsconfig.json`, `.gitignore`.
3. **Do NOT** add a React Context provider — Zustand needs no wrapper.
4. **Do NOT** rename or move files in `src/assets/data/` — the `import.meta.glob` pattern depends on exact paths.
5. **Do NOT** make one giant commit — evaluator checks commit history.
6. **Do NOT** use relative import paths like `../../components` — always use `@/` alias.
7. **Do NOT** use TypeScript `any` type anywhere.
8. **Do NOT** use `@apply` in CSS — use Tailwind utility classes directly in JSX.

---

## 6. FINAL VERIFICATION CHECKLIST

Run these checks before final commit:

- [ ] `npm run build` — zero errors, zero warnings
- [ ] `npm run lint` — zero ESLint errors
- [ ] `/` loads — all 3 platform tabs work, switching resets search
- [ ] Typing lowercase "mr" finds "MrBeast" profiles (case-insensitive search works)
- [ ] Clicking "Add" on a card — button turns green, drawer slides in from right
- [ ] Profile detail page — engagement rate shows ~1.25% not ~125%
- [ ] "Add to Shortlist" on detail page — appears in drawer, no duplicate if clicked again
- [ ] Page refresh — shortlist profiles still present (localStorage works)
- [ ] Click "✕" on drawer item — profile removed
- [ ] Navigate to `/profile/doesnotexist` — shows error message, not infinite loading
- [ ] Mobile width (~375px) — no horizontal scroll, buttons are tappable
- [ ] Tab key navigates through platform tabs, Enter selects them
- [ ] Profile images that 404 — show initials avatar fallback (not broken image icon)
