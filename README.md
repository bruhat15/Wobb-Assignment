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
1. **Engagement rate displayed incorrectly** - `ProfileDetailPage` multiplied by 10,000 instead of 100, showing 125% instead of 1.25%. Fixed by using the shared `formatEngagementRate` utility.
2. **Engagements stat card showed wrong value** - displayed the formatted rate string instead of the raw engagement count. Fixed to show the `engagements` number.
3. **Search was case-sensitive** - `username.includes(query)` did not lowercase both sides. Typing "Mr" would not find "mrbeast". Fixed.
4. **No error state on profile load** - if the async profile load failed, the UI was stuck on "Loading..." forever. Added `catch` plus error state.
5. **External link security vulnerability** - `target="_blank"` link was missing `rel="noreferrer"`. Fixed.
6. **Dead debug state** - `clickCount` state in `SearchPage` only logged to console. Removed.
7. **Wrong `import.meta.glob` type** - caused an unsafe double cast. Fixed with correct `{ default: T }` generic.
8. **`SearchBar.tsx` was dead code** - imported nowhere, never used. Deleted.
9. **Fixed card width broke on mobile** - old styling caused horizontal overflow. Removed.
10. **Page title was "assignment"** - changed to "Wobb Influencer Search".

### Architecture Changes
- **Feature-based folder structure**: `src/features/{search,profile,shortlist}/` instead of flat `src/components/`.
- **Eliminated prop drilling**: removed dead `searchQuery` threading from list/card components.
- **Removed duplicate formatters**: shared formatting utilities are reused.
- **Zustand store**: `src/store/useShortlistStore.ts` manages shortlist state with localStorage persistence.

### Libraries Added

| Library | Why |
|---------|-----|
| `zustand` | Lightweight state management with built-in `persist` middleware. |
| `framer-motion` | Spring-physics drawer animation and card entrance animations. |
| `lucide-react` | Consistent, tree-shakeable SVG icon set. |

## Assumptions Made
- Profile `user_id` is the canonical identifier for duplicate prevention in the shortlist.
- The `platform` query param on `/profile/:username` is optional and defaults to `"instagram"` for labeling.
- No backend is needed; all data is static JSON bundled via Vite.
- Profile images can fail, so `onError` fallbacks generate avatar placeholders.

## Trade-offs
- **localStorage persistence** keeps implementation simple but is cleared if browser storage is wiped.
- **Drawer auto-opens on first add** to give immediate feedback.
- **No search list skeleton** because search data is locally available.
- **No URL-based search state** to keep complexity down.

## Remaining Improvements
- Unit tests with Vitest + Testing Library for store and filtering logic
- E2E coverage with Playwright for shortlist add/remove/persist flow
- Deploy to Vercel and add live URL
- URL-based filter state for shareable searches
- Compare view for shortlisted profiles
- Progressive image loading placeholders
- Keyboard shortcut to open or close the shortlist drawer
