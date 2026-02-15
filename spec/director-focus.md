# Director Focus — Feature Spec

## 1. Overview

**Director Focus** lets users explore directors and browse their filmographies. Users can discover directors through search or by clicking a director's name on any movie/TV detail page, then view the director's full body of work sorted by release date or popularity.

### User Stories

- As a user, I want to click a director's name on a movie detail page so I can quickly see what else they've directed.
- As a user, I want to search for directors by name so I can find a specific director's filmography.
- As a user, I want to sort a director's filmography by release date or popularity so I can find their most recent or most popular work.
- As a user, I want to click any title in a director's filmography to navigate to its detail page.

---

## 2. Functional Requirements

### 2.1 Director Search Page (`/directors`)

A new top-level page accessible from the main navigation.

| Element | Behavior |
|---|---|
| Search input | Debounced text input (300ms). Queries TMDB person search filtered to directing credits. |
| Results grid | Displays matching directors as cards (photo, name, known-for titles). |
| Empty state | Prompt text: "Search for a director to explore their filmography." |
| No results | "No directors found for '{query}'." |
| Pagination | Infinite scroll or "Load more" button using TMDB's `page` param. |
| Click behavior | Navigates to `/director/:id`. |

### 2.2 Director Profile Page (`/director/:id`)

Displays the director's info and filmography.

| Element | Behavior |
|---|---|
| Profile header | Photo, name, biography (truncated with "show more"), birthday, place of birth. |
| Filmography grid | Movie cards for every title where this person has a **directing** credit. Reuses the existing `MovieCard` component. |
| Sort controls | Toggle between **Chronological** (release date, newest first) and **Popularity** (vote count or TMDB popularity, highest first). Default: Chronological. |
| Empty filmography | "No directing credits found." |
| Click behavior | Clicking a movie card navigates to its existing detail page (`/:category/:id`). |

**Filtering logic:** From the combined credits response, include only entries where `job === "Director"`. Exclude entries with no `poster_path` (optional — could show a placeholder instead).

### 2.3 Detail Page Integration

On the existing movie/TV detail page (`/:category/:id`), display the director(s) extracted from the already-fetched `credits.crew` data.

| Element | Behavior |
|---|---|
| Director line | Displayed below the title/genres area. Format: "Directed by {name}" (or comma-separated for multiple directors). |
| Click behavior | Each director name is a `<Link>` to `/director/:id`. |

The `credits.crew` array is already returned by the existing `getShow` endpoint (via `append_to_response=credits`). No additional API call is needed — just filter for `crew.filter(c => c.job === "Director")`.

---

## 3. TMDB API Endpoints

### 3.1 Search for People

```
GET /search/person?query={query}&page={page}&api_key={key}
```

Response includes `results[]` with `id`, `name`, `profile_path`, `known_for_department`, and `known_for[]`. Filter client-side to people where `known_for_department === "Directing"`.

### 3.2 Get Person Details

```
GET /person/{person_id}?api_key={key}
```

Returns `id`, `name`, `biography`, `birthday`, `deathday`, `place_of_birth`, `profile_path`.

### 3.3 Get Person Combined Credits

```
GET /person/{person_id}/combined_credits?api_key={key}
```

Returns `crew[]` with each entry containing `id`, `title` (movie) or `name` (TV), `media_type`, `job`, `poster_path`, `release_date` / `first_air_date`, `vote_average`, `vote_count`, `popularity`.

Filter to `crew.filter(c => c.job === "Director")`.

**Optimization:** Combine 3.2 and 3.3 into a single call using `append_to_response`:

```
GET /person/{person_id}?append_to_response=combined_credits&api_key={key}
```

### 3.4 Sorting (Client-Side)

TMDB does not support server-side sorting for person credits. Sort the filtered results client-side:

- **Chronological:** Sort by `release_date` or `first_air_date`, descending (newest first).
- **Popularity:** Sort by `popularity` (or `vote_count` as a secondary option), descending.

---

## 4. Design Approach

### 4.1 New Routes

Add to `App.tsx`:

```
/directors        → DirectorSearch page (lazy-loaded)
/director/:id     → DirectorProfile page (lazy-loaded)
```

### 4.2 Navigation

Add a new nav link in `src/constants/index.ts`:

```ts
{ title: "directors", path: "/directors", icon: MdPeople } // or similar icon from react-icons
```

### 4.3 New RTK Query Endpoints

Add to `src/services/TMDB.ts` using the existing `tmdbApi.injectEndpoints` or by extending the `endpoints` builder:

```ts
searchDirectors: builder.query({
  query: ({ query, page = 1 }) =>
    `/search/person?query=${query}&page=${page}&api_key=${API_KEY}`,
}),

getDirector: builder.query({
  query: (id) =>
    `/person/${id}?append_to_response=combined_credits&api_key=${API_KEY}`,
}),
```

Export hooks: `useSearchDirectorsQuery`, `useGetDirectorQuery`.

### 4.4 New Components

```
src/pages/Directors/
  index.tsx               — DirectorSearch page
  components/
    DirectorCard.tsx       — Card for search results (photo, name, known-for)

src/pages/Director/
  index.tsx               — DirectorProfile page
  components/
    DirectorHeader.tsx     — Profile photo, name, bio, metadata
    FilmographyGrid.tsx    — Sortable grid of MovieCards
    SortControls.tsx       — Chronological / Popularity toggle
```

### 4.5 Detail Page Changes

In `src/pages/Detail/index.tsx`, add a `DirectorCredit` section that:

1. Filters `credits.crew` for `job === "Director"`.
2. Renders director name(s) as clickable `<Link to={/director/${id}}>` elements.
3. Positioned below genres, above overview.

### 4.6 Styling & Animation

- Reuse existing Tailwind utility patterns and dark mode classes from the project.
- Use Framer Motion for page transitions and card entrance animations, matching existing patterns (e.g., `motion.div` with `fadeIn` variants).
- Use `react-loading-skeleton` for loading states, consistent with the detail page.
- Use `react-lazy-load-image-component` for director profile photos.

---

## 5. Build Phases

### Phase 1 — Detail Page Director Credits

**Goal:** Show "Directed by {name}" on existing detail pages with a link.

- Filter `credits.crew` for directors in the Detail page.
- Render director names as links to `/director/:id`.
- No new API calls needed — data is already fetched.

**Testable:** Navigate to any movie detail page and confirm director name(s) appear and link correctly (the director profile page won't exist yet, so the link will 404 — that's fine).

### Phase 2 — Director Profile Page

**Goal:** View a director's info and filmography.

- Add `getDirector` RTK Query endpoint.
- Create the `DirectorProfile` page and its sub-components.
- Add the `/director/:id` route to `App.tsx`.
- Implement client-side sorting (chronological / popularity).

**Testable:** Click a director link from Phase 1 and land on a working profile page with filmography. Click a movie card to navigate back to its detail page.

### Phase 3 — Director Search Page

**Goal:** Search for directors by name.

- Add `searchDirectors` RTK Query endpoint.
- Create the `DirectorSearch` page and `DirectorCard` component.
- Add the `/directors` route to `App.tsx`.
- Add "Directors" to the nav links.
- Implement debounced search and pagination.

**Testable:** Navigate to `/directors`, search for a director, click a result, and land on their profile page from Phase 2.

---

## 6. Tech Stack

All existing project dependencies — no new packages required.

| Concern | Tool |
|---|---|
| Data fetching & caching | RTK Query (already in `@reduxjs/toolkit`) |
| Routing | React Router v6 |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Icons | `react-icons` |
| Loading states | `react-loading-skeleton` |
| Image loading | `react-lazy-load-image-component` |
| Debounce | `lodash.throttle` (or a simple `setTimeout` debounce) |

---

## 7. Data Types

```ts
interface Director {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  profile_path: string | null;
}

interface DirectingCredit {
  id: number;
  title?: string;        // movie
  name?: string;         // TV
  media_type: "movie" | "tv";
  job: string;
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
}

interface DirectorSearchResult {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  known_for: Array<{ title?: string; name?: string }>;
}
```

---

## 8. Edge Cases

| Case | Handling |
|---|---|
| Movie has no director in crew | Don't render the "Directed by" line. |
| Movie has multiple directors | Show comma-separated names, each linked. |
| Director has no biography | Show "No biography available." |
| Director has no profile photo | Show a placeholder silhouette. |
| Filmography entry has no poster | Show the existing poster placeholder from `MovieCard`. |
| TV show credit as director | Include it — `combined_credits` covers both movies and TV. `media_type` field distinguishes them for routing (`/movie/:id` vs `/tv/:id`). |
| Search returns non-directors | Filter results to `known_for_department === "Directing"`. |
