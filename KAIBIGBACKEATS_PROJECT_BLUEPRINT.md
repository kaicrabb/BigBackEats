# KaiBigBackEats — Master Project Blueprint

> **Official Tagline:** `FIND IT. EAT IT. RATE IT. SHARE IT.`  
> **Community:** `BigBackers`  
> **Initial Launch Market:** `Omaha, Nebraska` *(architected for nationwide & global multi-city expansion)*  
> **Document Status:** Master Product & Engineering Specification (v1.0)  
> **Audience:** Founder (Kai), Product & Design, Google Antigravity, and all future AI coding agents.

---

## Table of Contents

1. [Executive Summary & Current Codebase Baseline](#1-executive-summary--current-codebase-baseline)
2. [Project Vision & Mission](#2-project-vision--mission)
3. [Brand Identity & Visual Design Direction](#3-brand-identity--visual-design-direction)
4. [Website & Mobile App Structure](#4-website--mobile-app-structure)
5. [Homepage & Restaurant Discovery](#5-homepage--restaurant-discovery)
6. [Restaurant Profiles & Search](#6-restaurant-profiles--search)
7. [BigBack Score Rating System](#7-bigback-score-rating-system)
8. [BigBacker Community & User Profiles](#8-bigbacker-community--user-profiles)
9. [Restaurant Reviews & Submissions](#9-restaurant-reviews--submissions)
10. [Supabase Database Architecture](#10-supabase-database-architecture)
11. [Authentication & Security](#11-authentication--security)
12. [Location-Based Restaurant Discovery](#12-location-based-restaurant-discovery)
13. [Admin Dashboard](#13-admin-dashboard)
14. [YouTube Video Integration for Kai's Reviews](#14-youtube-video-integration-for-kais-reviews)
15. [Future iOS & Android Apps Using Expo](#15-future-ios--android-apps-using-expo)
16. [Monetization Opportunities](#16-monetization-opportunities)
17. [Development Phases & Roadmap](#17-development-phases--roadmap)
18. [Affordable Technology Stack & Budget](#18-affordable-technology-stack--budget)
19. [Permanent Instructions for AI Coding Agents](#19-permanent-instructions-for-ai-coding-agents)

---

## 1. Executive Summary & Current Codebase Baseline

**KaiBigBackEats** is a bold, community-powered food discovery platform, restaurant rating engine, and video review hub. Born in **Omaha, Nebraska**, KaiBigBackEats bridges the gap between authentic creator-led food reviews (Kai's YouTube reviews and official scores) and real-world local crowd discovery powered by the **BigBackers** community.

### Inspected Codebase Baseline (Do Not Rebuild — Evolve Incrementally)

As of this blueprint, the repository (`/Users/kaicrabb/kaibigbackeats`) contains a clean, working Next.js web application prototype:

- **Framework & Runtime:** Next.js `16.5.3` (App Router, `cacheComponents: true`, `partialPrefetching: true`, Turbopack), React `19.3.1`, TypeScript `^5`.
- **Styling:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), dark-first palette (`#111111` base, `#191919` secondary sections, `#222222` cards, `#FFC629` primary accent).
- **Existing Files:**
  - `app/layout.tsx` — Root layout loading `Geist` and `Geist_Mono` fonts via `next/font/google` (metadata still uses starter defaults and should be updated to KaiBigBackEats branding in Phase 1).
  - `app/globals.css` — Tailwind CSS v4 import and root theme variables.
  - `app/page.tsx` — Working single-page interactive prototype featuring:
    - Sticky navigation bar (`KAI` + `BIGBACKEATS` + `.`, links to Discover, Kai's Reviews, Community, and `FIND FOOD` CTA).
    - Full-bleed dark hero banner (note: currently displays `FIND IT. EAT IT. LOVE IT.` in the hero while the footer uses the official tagline `FIND IT. EAT IT. RATE IT. SHARE IT.` — standardize to the official tagline in Phase 1).
    - Live client-side search input and category filter pills (`All`, `Burgers`, `BBQ`, `Wings`, `Tacos`, `Pizza`, `Seafood`).
    - 6 sample Omaha, NE restaurant cards with `BIGBACK SCORE`, price tier, editorial tags (`KAI APPROVED`, `HIDDEN GEM`, `BIGBACK PICK`, `COMMUNITY PICK`), local save toggle, and a modal detail dialog.
    - Placeholder sections for **Kai's Reviews** (`REAL FOOD. REAL REVIEWS.`) and **BigBackers Community** (`WHAT'S UP, BIGBACKERS?`).
  - `next.config.ts` — Enables `cacheComponents`, `partialPrefetching`, Turbopack CSS loader, and `experimental.agentFeedback`.
  - `AGENTS.md` — Contains Next.js 16 agent rules directing agents to inspect `node_modules/next/dist/docs/` before writing Next.js code.

All future engineering work must **build directly on top of this existing foundation** rather than discarding or rewriting it from scratch.

---

## 2. Project Vision & Mission

### Vision
To become the most trusted, entertaining, and unapologetically flavor-first food discovery platform—starting as the go-to guide for **Omaha, Nebraska**, and scaling into a nationwide network of city-level food communities powered by **BigBackers**.

### Mission
Help everyday food lovers cut through generic, pay-to-play review sites and discover the best local spots, hole-in-the-wall gems, food trucks, and heavy-hitting comfort food through honest scores, real video reviews, and community-curated lists.

### Core Pillars
1. **FIND IT.** — Effortless search, neighborhood & "Near Me" discovery, curated categories, and hidden gem spotlights.
2. **EAT IT.** — Actionable restaurant profiles with must-order dishes, price tiers, hours, directions, and Kai's unfiltered video reviews.
3. **RATE IT.** — The signature **BigBack Score** (`0.0–10.0`), separating Kai's Official Verdict from the BigBacker Community Score for maximum clarity and trust.
4. **SHARE IT.** — User profiles, shareable restaurant cards, curated food lists, and community submissions that put underrated local spots on the map.

### Market Expansion Strategy
- **Launch Market:** **Omaha, Nebraska** (including surrounding metro areas: Papillion, La Vista, Bellevue, Elkhorn, Council Bluffs).
- **Multi-City Architecture:** Every restaurant, review, list, and discovery feed is scoped to a first-class `cities` entity from day one. Expanding to Lincoln, Kansas City, Des Moines, Chicago, Houston, or Los Angeles requires zero schema redesign—only activating a new city record and seeding local spots.

---

## 3. Brand Identity & Visual Design Direction

### Brand Personality
- **Bold & Confident:** High-contrast visuals, punchy uppercase headlines, zero corporate fluff.
- **Fun & Street-Food Inspired:** Feels like a late-night food truck alley, a neon-lit burger joint menu board, or a hype streetwear drop—never a sterile spreadsheet.
- **Authentic & Community-First:** Speaks like a friend who genuinely knows where the best wings, tacos, and smoked brisket in town are.

### Official Color Palette

| Role | Token Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Accent (BigBack Yellow)** | `--color-brand-yellow` | `#FFC629` | Primary CTAs, BigBack Score highlights, badges, active filters, brand mark accents |
| **Yellow Hover / Pressed** | `--color-brand-yellow-hover` | `#FFD45C` / `#E5AE15` | Interactive hover/active button states |
| **Pitch Black** | `--color-bg-pitch` | `#000000` | Hero gradients, high-contrast overlays, dark modals |
| **Primary Canvas (Charcoal Black)** | `--color-bg-primary` | `#111111` | Main page background (dark-first default) |
| **Elevated Surface (Section)** | `--color-bg-secondary` | `#191919` | Alternating content sections (e.g., Kai's Reviews) |
| **Card Surface** | `--color-bg-card` | `#222222` | Restaurant cards, search container, modals, form cards |
| **Pure White** | `--color-text-primary` | `#FFFFFF` | Primary headings, key labels, light-mode/yellow-section contrast |
| **Muted Gray** | `--color-text-secondary` | `#9CA3AF` / `#D1D5DB` | Descriptions, metadata, secondary labels |
| **Subtle Border** | `--color-border-subtle` | `rgba(255, 255, 255, 0.10)` | Card edges, nav dividers, input borders |
| **Semantic Success** | `--color-success` | `#22C55E` | Approved status, open now, verified actions |
| **Semantic Warning** | `--color-warning` | `#F59E0B` | Pending review, moderation alerts |
| **Semantic Danger** | `--color-danger` | `#EF4444` | Errors, rejected submissions, destructive actions |

### Typography & Hierarchy
- **Display / Headlines:** Ultra-bold (`font-black`, weight 900), tight leading (`leading-none` / `leading-tight`), predominantly uppercase for major section headers and hero copy.
- **UI & Body:** Clean geometric sans-serif (`Geist` already configured in `app/layout.tsx`, with optional future pairing of a heavy condensed street-food display font like *Anton*, *Oswald*, or *Barlow Condensed* for hero banners and score stamps).
- **Monospace / Scores:** Tabular numerals (`tabular-nums`) for BigBack Scores (`9.5/10`), distances (`1.4 mi`), and timestamps so numbers align cleanly across cards and tables.

### Street-Food Design Motifs
- **Sticker & Stamp Badges:** High-contrast pill or angled stamp tags on food photography:
  - `KAI APPROVED` (Yellow background `#FFC629`, black bold text)
  - `HIDDEN GEM` (Black background with `#FFC629` border & text)
  - `BIGBACK PICK` (White background, black bold text)
  - `COMMUNITY PICK` (Subtle dark glass pill with yellow accent)
- **Full-Bleed Food Photography:** Appetizing, high-saturation, close-up food imagery with dark gradient scrims for legible text overlays.
- **High-Impact Section Contrast:** Alternate dark charcoal sections (`#111111`, `#191919`) with full-width **BigBack Yellow (`#FFC629`)** takeover bands with pitch-black typography for major community moments (`WHAT'S UP, BIGBACKERS?`).
- **Tactile Micro-Interactions:** Subtle card lift (`hover:-translate-y-1`) with yellow border glow (`hover:border-[#FFC629]`), satisfying heart/save animation, and crisp button press feedback.

### Brand Voice & Copy Guidelines
- **Official Tagline:** `FIND IT. EAT IT. RATE IT. SHARE IT.`
- **Community Name:** Always refer to members as **BigBackers** (singular: **BigBacker**).
- **Tone:** Energetic, approachable, honest, and food-obsessed. Short punchy sentences over long paragraphs.
- **Examples:**
  - Good: *"Search Omaha's heaviest hitters, hidden gems, and late-night cravings."*
  - Avoid: *"Utilize our comprehensive dining directory to locate regional culinary establishments."*

---

## 4. Website & Mobile App Structure

KaiBigBackEats is designed as a **unified multi-platform product** where the Next.js web app and future Expo mobile apps share the exact same Supabase backend, authentication, storage, and business rules.

### Web Application Route Map (Next.js App Router)

```text
app/
├── page.tsx                         # Homepage & primary discovery experience (defaults to Omaha, NE)
├── [city]/
│   └── page.tsx                     # City-specific discovery hub (e.g., /omaha, /lincoln, /kansas-city)
├── discover/
│   └── page.tsx                     # Full filterable directory + interactive map view
├── restaurants/
│   └── [slug]/
│       └── page.tsx                 # Full restaurant profile, BigBack Scores, YouTube review, community reviews
├── reviews/
│   └── page.tsx                     # Kai's Reviews hub (YouTube long-form & Shorts + linked spots)
├── community/
│   └── page.tsx                     # BigBackers feed, leaderboards, trending lists, recent reviews
├── submit/
│   └── page.tsx                     # "Suggest a Spot" restaurant submission form
├── u/
│   └── [username]/
│       └── page.tsx                 # Public BigBacker profile (reviews, saved lists, badges, stats)
├── saved/
│   └── page.tsx                     # Authenticated user's saved restaurants & custom lists
├── settings/
│   └── page.tsx                     # Account, profile, home city, and notification preferences
├── login/
│   └── page.tsx                     # Sign in (Email/Password, Magic Link, Google, Apple)
├── signup/
│   └── page.tsx                     # BigBacker registration & onboarding
├── admin/
│   ├── layout.tsx                   # RBAC-protected admin shell
│   ├── page.tsx                     # Admin overview & KPI dashboard
│   ├── restaurants/page.tsx         # Restaurant CRUD, Kai's Score, badges
│   ├── submissions/page.tsx         # Pending BigBacker spot submissions queue
│   ├── reviews/page.tsx             # Review & photo moderation queue
│   ├── videos/page.tsx              # Kai's YouTube video manager & spot linking
│   ├── cities/page.tsx              # Multi-city launch & configuration manager
│   └── users/page.tsx               # User & role management
└── api/                             # Server route handlers (webhooks, YouTube sync, geocoding proxy, etc.)
```

### Mobile App Structure (Future Expo Router)

```text
apps/mobile/app/
├── (tabs)/
│   ├── index.tsx                    # Home / Discover feed (city-aware + Near Me)
│   ├── map.tsx                      # Interactive "Near Me" restaurant map
│   ├── reviews.tsx                  # Kai's Video Reviews feed (Shorts & full reviews)
│   ├── community.tsx                # BigBackers activity & leaderboards
│   └── profile.tsx                  # My BigBacker profile, saved spots & lists
├── restaurant/[slug].tsx            # Native restaurant detail screen
├── submit.tsx                       # Quick spot submission modal/screen
├── review/new.tsx                   # Write a review + native camera upload
└── (auth)/
    ├── login.tsx
    └── signup.tsx
```

### Shared Backend & Domain Boundary
- **Single Source of Truth:** Supabase (PostgreSQL + PostGIS + Auth + Storage + Edge Functions).
- **Shared Logic (for Phase 5 Monorepo):** TypeScript database types (`supabase gen types`), Zod validation schemas, BigBack Score calculation helpers, badge tier helpers, and API query wrappers live in a shared module/package so web and mobile never drift.

---

## 5. Homepage & Restaurant Discovery

The homepage (`app/page.tsx`) is the front door to KaiBigBackEats. It must immediately communicate the brand energy and get users to a great restaurant within seconds.

### Homepage Sections (Top to Bottom)

1. **Sticky Navigation Bar**
   - Brand wordmark: `KAI` (yellow) `BIGBACKEATS` (white) `.` (yellow).
   - City selector pill (defaults to `Omaha, NE`, expands to show active cities & "More cities coming soon").
   - Primary links: `DISCOVER`, `KAI'S REVIEWS`, `COMMUNITY`, `SUBMIT A SPOT`.
   - Right actions: `FIND FOOD` CTA or user avatar menu (when signed in) / `JOIN BIGBACKERS` (when signed out).

2. **Hero Banner**
   - Full-bleed dark-overlaid street-food / comfort-food hero imagery.
   - Eyebrow badge: `OMAHA'S FOOD DISCOVERY EXPERIENCE` (dynamic per selected city).
   - Headline: `FIND IT. EAT IT. RATE IT. SHARE IT.` (with yellow accent highlight).
   - Quick search bar directly accessible or prominent CTA (`EXPLORE FOOD →` + `WATCH KAI'S REVIEWS`).

3. **Search & Category Discovery Bar**
   - Unified search input: search by restaurant name, dish ("birria", "smash burger", "brisket"), cuisine, or neighborhood ("Old Market", "Benson", "West O").
   - Horizontal scrollable category pills: `All`, `Burgers`, `BBQ`, `Wings`, `Tacos`, `Pizza`, `Seafood`, `Chicken`, `Soul Food`, `Desserts`, `Food Trucks`, `Late Night`.
   - Quick filter chips: `Near Me`, `Kai Approved`, `Hidden Gems`, `$`, `$$`, `$$$`, `9.0+ Score`.

4. **Restaurant Discovery Grid & Map Toggle**
   - Toggle between **Grid View** and **Map View** (linking into `/discover`).
   - Sort dropdown: `Highest BigBack Score`, `Kai's Latest`, `Closest to Me`, `Most Reviewed`, `Newest`.
   - **Restaurant Card Anatomy:**
     - High-impact food photo (`aspect-[16/10]` or fixed height).
     - Top-left editorial badge (`KAI APPROVED`, `HIDDEN GEM`, etc.).
     - Top-right Save/Bookmark heart button (persists to Supabase for signed-in users; prompts sign-in or saves locally for guests).
     - Category · Price Tier · Distance (when location enabled).
     - Restaurant Name & Neighborhood / City.
     - **BigBack Score** prominently displayed in `#FFC629` (e.g., `9.5/10`), showing whether it's Kai's Score, Community Score, or both.
     - Click navigates to `/restaurants/[slug]` (upgrading from the current prototype modal while keeping quick-preview optional).

5. **Straight From Kai (YouTube Reviews Spotlight)**
   - Dark secondary band (`#191919`) showcasing Kai's latest YouTube food reviews and Shorts.
   - Video cards with thumbnail, duration badge, restaurant name, Kai's BigBack Score stamp, and direct link to watch + view the restaurant profile.

6. **BigBackers Community Takeover Band**
   - High-impact `#FFC629` yellow section with bold black typography: `WHAT'S UP, BIGBACKERS?`
   - Highlights community stats (e.g., spots rated in Omaha, active BigBackers), top contributors, and primary CTAs: `SUBMIT A HIDDEN GEM` and `JOIN THE COMMUNITY`.

7. **Footer**
   - Brand lockup, official tagline `FIND IT. EAT IT. RATE IT. SHARE IT.`, quick links (Cities, Categories, Submit a Spot, About Kai, YouTube/Socials, Privacy/Terms), and copyright.

---

## 6. Restaurant Profiles & Search

### Restaurant Profile Page (`/restaurants/[slug]`)

Every restaurant gets a dedicated, SEO-friendly, shareable page designed to answer one question fast: *"Should I eat here, and what should I order?"*

1. **Hero & Quick Facts Header**
   - Photo gallery (cover image + community & Kai food photos).
   - Editorial badges (`KAI APPROVED`, `HIDDEN GEM`, `BIGBACK PICK`).
   - Restaurant Name, Category, Cuisine, Price Tier (`$`, `$$`, `$$$`, `$$$$`), Neighborhood, City.
   - Action bar: `SAVE`, `RATE IT`, `DIRECTIONS` (Google/Apple Maps deep link), `SHARE` (native share / copy link), `WEBSITE / MENU`, `CALL`.

2. **BigBack Score Card**
   - Side-by-side display of:
     - **Kai's Official BigBack Score** (if reviewed by Kai) + short verdict quote.
     - **BigBackers Community Score** + total review count.
   - Visual sub-score breakdown bars (Flavor, Portion / BigBack Factor, Value, Vibe & Service).

3. **Kai's Video Review Module** *(when linked)*
   - Embedded YouTube player (lazy-loaded facade) with timestamp jump if the restaurant is part of a multi-stop food tour.
   - Kai's "Must-Order" dish callouts.

4. **Must-Order Dishes & Tags**
   - Highlighted signature dishes aggregated from Kai and community reviews (e.g., *Double Smash Burger*, *Smoked Brisket Mac*, *Lemon Pepper Wings*).

5. **Location, Hours & Details**
   - Full street address, neighborhood, interactive mini-map pin, operating hours, dine-in / takeout / food truck indicators, parking/ordering notes.
   - Attribution badge if discovered by a community member: *"Hidden Gem spotted by @username"*.

6. **BigBacker Reviews Section**
   - Sortable community reviews (`Most Helpful`, `Newest`, `Highest Rated`, `Lowest Rated`).
   - Inline "Write a Review" CTA / drawer.
   - Review cards show reviewer avatar, BigBacker rank badge, individual BigBack Score, sub-scores, text review, dish tags, photos, and "Helpful" upvote button.

### Search & Filtering Architecture

- **Instant Full-Text Search:** Powered by PostgreSQL `tsvector` + `pg_trgm` trigram similarity so typos (e.g., *"brisket"*, *"smokehose"*) still return relevant results.
- **Indexed Searchable Fields:** `name`, `description`, `cuisine`, `neighborhood`, `city.name`, `must_order_dishes`, and `categories`.
- **Faceted Filters:**
  - City & Neighborhood
  - Category & Cuisine
  - Price Tier (`$`, `$$`, `$$$`, `$$$$`)
  - Minimum BigBack Score (`7.0+`, `8.0+`, `9.0+`)
  - Editorial Flags (`Kai Approved`, `Has YouTube Review`, `Hidden Gem`)
  - Distance Radius (`1 mi`, `5 mi`, `10 mi`, `25 mi`) when geolocation is active
- **URL State Persistence:** All search queries, filters, and sort parameters sync to URL query params (e.g., `/discover?city=omaha&category=bbq&minScore=9&sort=score_desc`) so filtered views are bookmarkable and shareable.

---

## 7. BigBack Score Rating System

The **BigBack Score** is the signature intellectual property of KaiBigBackEats. It must feel fun, transparent, and trustworthy.

### Dual-Score Model
To preserve Kai's editorial voice while empowering the community, every restaurant tracks two distinct scores:

1. **Kai's Official BigBack Score (`kai_score`)**
   - Assigned exclusively by Kai (via Admin Dashboard) after visiting/reviewing a spot.
   - Displayed with a distinct yellow crown/stamp when present.
2. **BigBacker Community Score (`community_score`)**
   - Automatically calculated from verified BigBacker reviews.
   - Displayed alongside review count (e.g., `9.1/10 · 42 BigBackers`).
3. **Headline Display Rule**
   - On discovery cards, display `kai_score` with a `KAI SCORE` indicator if Kai has reviewed it (with community score shown cleanly beside or inside the profile), or `community_score` if it's a community-rated spot. Both are always visible on the full restaurant profile.

### Rating Scale (`0.0` – `10.0`)
Scores use a 10-point scale with one decimal precision (`0.1` increments for Kai; `0.5` or `1.0` increments per sub-category for community users that average to one decimal place).

| Score Range | Tier Title | Badge / Meaning |
| :--- | :--- | :--- |
| **9.5 – 10.0** | **HALL OF FAME** | Elite, city-defining food. Worth driving across town for. |
| **9.0 – 9.4** | **CERTIFIED FIRE** | Must-eat spot. Consistently delivers heavy flavor. |
| **8.0 – 8.9** | **BIGBACK APPROVED** | Really good food you'd happily recommend to friends. |
| **7.0 – 7.9** | **SOLID BITE** | Good, enjoyable spot with minor flaws or situational appeal. |
| **5.0 – 6.9** | **MID / PASSABLE** | Forgettable or inconsistent; better options exist nearby. |
| **0.0 – 4.9** | **SKIP IT** | Not worth your appetite or money. |

### Weighted Sub-Criteria Breakdown
When a BigBacker (or Kai) submits a review, they rate four intuitive categories (each `1–10`):

| Criterion | Weight | What It Measures |
| :--- | :---: | :--- |
| **Flavor & Execution** | `45%` | Taste, seasoning, freshness, cooking quality—the #1 factor. |
| **BigBack Factor (Portions & Craveability)** | `25%` | Portion generosity, indulgence, satisfaction, "I'd crush this again" energy. |
| **Value for Money** | `15%` | Price relative to quality and portion size. |
| **Vibe & Service** | `15%` | Hospitality, speed, atmosphere, cleanliness, presentation. |

**Formula:**
$$\text{Review Score} = 0.45(\text{Flavor}) + 0.25(\text{BigBack Factor}) + 0.15(\text{Value}) + 0.15(\text{Vibe})$$

### Ranking & Anti-Gaming Safeguards
- **One Review Per User Per Restaurant:** Enforced at the database level via a `UNIQUE (restaurant_id, user_id)` constraint (users can edit their existing review if they revisit).
- **Bayesian Smoothing for Leaderboards:** To prevent a restaurant with a single `10.0` review from outranking a spot with 50 reviews averaging `9.4`, "Top Rated" leaderboards use a weighted Bayesian score:
  $$\text{Weighted Rank} = \frac{v}{v + m} R + \frac{m}{v + m} C$$
  where $R$ is the restaurant's average score, $v$ is its review count, $m$ is the minimum threshold (e.g., `5` reviews), and $C$ is the city-wide mean score.
- **Editorial Integrity:** Paid sponsorships or restaurant owner claims **never** influence either `kai_score` or `community_score`.

---

## 8. BigBacker Community & User Profiles

The **BigBackers** community turns passive viewers into active local food scouts.

### User Profile (`/u/[username]`)
- **Identity:** Display name, `@username`, avatar (uploaded to Supabase Storage), bio, Home City (e.g., `Omaha, NE`), join date.
- **BigBacker Rank Progression** *(earned through genuine activity)*:
  1. `Rookie Eater` (0–4 reviews)
  2. `Local Foodie` (5–14 reviews)
  3. `Certified BigBacker` (15–34 reviews)
  4. `Flavor Scout` (35–74 reviews or 5+ approved spot submissions)
  5. `BigBack Legend` (75+ reviews or 15+ approved spot submissions)
- **Profile Badges:** `Omaha Founding BigBacker`, `Hidden Gem Hunter`, `Top Reviewer`, `BBQ Specialist`, `Taco Connoisseur`, `Verified Creator`.
- **Profile Tabs:**
  - **Reviews:** All restaurants rated by the user.
  - **Saved Spots:** Bookmarked restaurants ("Want to Try" & "Favorites").
  - **Custom Lists:** Public or private collections (e.g., *"Best Late-Night Eats in Benson"*, *"Omaha Wing Tour"*).
  - **Discovered Spots:** Restaurants originally submitted by this user and approved into the directory.

### Community Hub (`/community`)
- **Live Activity Feed:** Recent reviews, newly approved Omaha spots, and new Kai videos.
- **City Leaderboards:** Top BigBackers this month and all-time (by helpful votes and quality reviews).
- **Featured Community Lists:** Curated lists created by Kai and top BigBackers.

---

## 9. Restaurant Reviews & Submissions

### Writing a Restaurant Review
1. User must be authenticated (guests clicking `RATE IT` are prompted with a clean sign-in/sign-up modal).
2. User scores the 4 sub-criteria (`Flavor`, `BigBack Factor`, `Value`, `Vibe`) via interactive sliders or tap-ratings; live calculated **BigBack Score** updates in real time.
3. Optional/encouraged fields:
   - Written review (minimum 20 characters for quality; max 2,000 characters).
   - "Must-Order Dish" tag(s).
   - Visit type (`Dine-In`, `Takeout`, `Delivery`, `Food Truck`).
   - Up to 4 food photos (compressed client-side before upload to Supabase Storage).
4. Submission writes to `reviews` (and `review_photos`), triggering automatic recalculation of `restaurants.community_score` and `restaurants.review_count`.

### Submitting a New Restaurant (`/submit` — "Suggest a Hidden Gem")
1. Any signed-in BigBacker can recommend a restaurant not yet in the directory.
2. **Form Fields:**
   - Restaurant Name, City (defaults to user's active city), Street Address / Neighborhood.
   - Category & Cuisine, Price Tier (`$`–`$$$$`).
   - "Why should BigBackers try this spot?" (short pitch) + Must-Order Dish.
   - Optional photo, website/Instagram link, and Google Maps link.
3. **Duplicate Check:** As the user types the restaurant name, query existing restaurants in that city to warn *"Looks like this spot is already on KaiBigBackEats — want to review it instead?"*.
4. **Moderation Lifecycle:**
   - Saved in `restaurant_submissions` with status `pending`.
   - Appears in the Admin Dashboard queue.
   - Admin can **Approve** (creates a live `restaurants` record crediting `submitted_by = user_id`), **Edit & Approve**, **Merge** into an existing spot, or **Reject** with a reason.

---

## 10. Supabase Database Architecture

KaiBigBackEats uses **Supabase (PostgreSQL + PostGIS + Auth + Storage)**. All schema changes must be managed via versioned SQL migrations (`supabase/migrations/`).

### Required PostgreSQL Extensions
- `pgcrypto` / `uuid-ossp` (UUID primary keys)
- `postgis` (geospatial `geography(Point, 4326)` for "Near Me" & radius queries)
- `pg_trgm` (fuzzy/trigram search tolerance)

### Core Tables & Schema Blueprint

#### 1. `cities`
Enables seamless expansion from Omaha, NE to any city.
- `id` (`uuid`, PK)
- `slug` (`text`, unique, not null — e.g., `'omaha'`)
- `name` (`text`, not null — e.g., `'Omaha'`)
- `state_code` (`text`, not null — e.g., `'NE'`)
- `country_code` (`text`, default `'US'`)
- `center_location` (`geography(Point, 4326)`, not null)
- `default_zoom` (`int`, default `12`)
- `hero_image_url` (`text`)
- `is_active` (`boolean`, default `false`)
- `launch_order` (`int`, default `100`)
- `created_at` (`timestamptz`)

#### 2. `profiles`
1-to-1 with `auth.users`. Auto-created via database trigger on signup.
- `id` (`uuid`, PK, FK → `auth.users(id)` ON DELETE CASCADE)
- `username` (`text`, unique, not null)
- `display_name` (`text`)
- `avatar_url` (`text`)
- `bio` (`text`)
- `home_city_id` (`uuid`, FK → `cities(id)`)
- `role` (`text`, check in `('user', 'verified_bigbacker', 'moderator', 'admin')`, default `'user'`)
- `review_count` (`int`, default `0`)
- `submission_count` (`int`, default `0`)
- `helpful_votes_received` (`int`, default `0`)
- `created_at`, `updated_at` (`timestamptz`)

#### 3. `categories`
Normalized food categories (`Burgers`, `BBQ`, `Wings`, `Tacos`, `Pizza`, `Seafood`, `Food Trucks`, etc.).
- `id` (`uuid`, PK)
- `slug` (`text`, unique, not null)
- `name` (`text`, not null)
- `icon` (`text`)
- `sort_order` (`int`, default `0`)

#### 4. `restaurants`
Core directory table.
- `id` (`uuid`, PK)
- `city_id` (`uuid`, not null, FK → `cities(id)`)
- `slug` (`text`, unique, not null)
- `name` (`text`, not null)
- `description` (`text`)
- `cuisine` (`text`)
- `price_tier` (`smallint`, check `1..4` mapping to `$`..`$$$$`)
- `address_line1` (`text`)
- `neighborhood` (`text`)
- `postal_code` (`text`)
- `location` (`geography(Point, 4326)`) — indexed with `GIST`
- `phone` (`text`)
- `website_url` (`text`)
- `menu_url` (`text`)
- `instagram_handle` (`text`)
- `hours_json` (`jsonb`) — structured weekly operating hours
- `cover_image_url` (`text`)
- `must_order_dishes` (`text[]`, default `'{}'`)
- `editorial_tag` (`text`, check in `('KAI APPROVED', 'HIDDEN GEM', 'BIGBACK PICK', 'COMMUNITY PICK', null)`)
- `kai_score` (`numeric(3,1)`, check `0.0..10.0`)
- `kai_verdict` (`text`)
- `kai_reviewed_at` (`timestamptz`)
- `community_score` (`numeric(3,1)`, default `null`)
- `review_count` (`int`, default `0`)
- `is_featured` (`boolean`, default `false`)
- `is_sponsored` (`boolean`, default `false`)
- `status` (`text`, check in `('draft', 'published', 'archived')`, default `'published'`)
- `submitted_by` (`uuid`, FK → `profiles(id)`)
- `search_vector` (`tsvector`, generated stored column) — indexed with `GIN`
- `created_at`, `updated_at` (`timestamptz`)

#### 5. `restaurant_categories`
Many-to-many join between `restaurants` and `categories`.
- `restaurant_id` (`uuid`, FK → `restaurants(id)` ON DELETE CASCADE)
- `category_id` (`uuid`, FK → `categories(id)` ON DELETE CASCADE)
- Primary key: `(restaurant_id, category_id)`

#### 6. `reviews`
Community BigBacker reviews.
- `id` (`uuid`, PK)
- `restaurant_id` (`uuid`, not null, FK → `restaurants(id)` ON DELETE CASCADE)
- `user_id` (`uuid`, not null, FK → `profiles(id)` ON DELETE CASCADE)
- `flavor_score` (`numeric(3,1)`, not null, check `1.0..10.0`)
- `portion_score` (`numeric(3,1)`, not null, check `1.0..10.0`)
- `value_score` (`numeric(3,1)`, not null, check `1.0..10.0`)
- `vibe_score` (`numeric(3,1)`, not null, check `1.0..10.0`)
- `overall_score` (`numeric(3,1)`, generated/computed via weighted formula)
- `body` (`text`)
- `must_order_dish` (`text`)
- `visit_type` (`text`, check in `('dine_in', 'takeout', 'delivery', 'food_truck')`)
- `helpful_count` (`int`, default `0`)
- `status` (`text`, check in `('published', 'flagged', 'hidden')`, default `'published'`)
- `created_at`, `updated_at` (`timestamptz`)
- Constraint: `UNIQUE (restaurant_id, user_id)`

#### 7. `review_photos` & `review_votes`
- `review_photos`: `id`, `review_id` (FK), `user_id` (FK), `storage_path`, `caption`, `created_at`.
- `review_votes`: `review_id` (FK), `user_id` (FK), `created_at`, PK `(review_id, user_id)`.

#### 8. `saved_restaurants`, `collections`, & `collection_items`
- `saved_restaurants`: `user_id` (FK), `restaurant_id` (FK), `created_at`, PK `(user_id, restaurant_id)`.
- `collections`: `id`, `user_id` (FK), `city_id` (FK), `slug`, `title`, `description`, `is_public` (`boolean`, default `true`), `created_at`, `updated_at`.
- `collection_items`: `collection_id` (FK), `restaurant_id` (FK), `note`, `sort_order`, PK `(collection_id, restaurant_id)`.

#### 9. `restaurant_submissions`
BigBacker-submitted spots awaiting review.
- `id` (`uuid`, PK)
- `submitted_by` (`uuid`, not null, FK → `profiles(id)`)
- `city_id` (`uuid`, not null, FK → `cities(id)`)
- `name` (`text`, not null)
- `address` (`text`)
- `neighborhood` (`text`)
- `category_suggestion` (`text`)
- `cuisine` (`text`)
- `price_tier` (`smallint`)
- `pitch` (`text`)
- `must_order_dish` (`text`)
- `reference_url` (`text`)
- `photo_url` (`text`)
- `status` (`text`, check in `('pending', 'approved', 'rejected', 'merged')`, default `'pending'`)
- `reviewed_by` (`uuid`, FK → `profiles(id)`)
- `moderation_note` (`text`)
- `approved_restaurant_id` (`uuid`, FK → `restaurants(id)`)
- `created_at`, `updated_at` (`timestamptz`)

#### 10. `youtube_videos` & `restaurant_videos`
- `youtube_videos`: `id` (`uuid`, PK), `youtube_video_id` (`text`, unique, not null), `title`, `description`, `thumbnail_url`, `video_type` (`'long_form' | 'short'`), `duration_seconds`, `published_at`, `is_featured`, `created_at`.
- `restaurant_videos`: `restaurant_id` (FK), `video_id` (FK → `youtube_videos(id)`), `timestamp_seconds` (`int`, default `0`), `is_primary` (`boolean`, default `false`), PK `(restaurant_id, video_id)`.

#### 11. `reports` & `audit_logs`
- `reports`: `id`, `reporter_id` (FK), `target_type` (`'review' | 'photo' | 'restaurant' | 'user'`), `target_id` (`uuid`), `reason`, `status` (`'open' | 'resolved' | 'dismissed'`), `resolved_by`, `created_at`.
- `audit_logs`: `id`, `actor_id` (FK), `action`, `entity_type`, `entity_id`, `metadata` (`jsonb`), `created_at`.

### Key Database Triggers & RPC Functions
- `handle_new_user()`: Trigger on `auth.users` insert → automatically inserts a row into `public.profiles`.
- `recalculate_restaurant_score()`: Trigger on `reviews` insert/update/delete → recalculates `restaurants.community_score` and `restaurants.review_count` (published reviews only).
- `search_restaurants_nearby(lat, lng, radius_meters, city_slug, ...)`: PostGIS RPC using `ST_DWithin` and `ST_Distance` to return restaurants sorted by proximity with exact distance in miles.

### Supabase Storage Buckets
- `avatars` (public read, authenticated user write to own folder `/{user_id}/*`, max 2MB, image MIME only).
- `restaurant-photos` (public read, admin/moderator write, max 5MB).
- `review-photos` (public read, authenticated user write to `/{user_id}/*`, max 5MB, WebP/JPEG/PNG).

---

## 11. Authentication & Security

### Authentication Methods (Supabase Auth)
- **Email + Password** (with email verification).
- **Magic Link** (passwordless convenience).
- **Google OAuth** (fastest onboarding for web & Android).
- **Apple Sign-In** (mandatory before launching iOS app on the App Store if third-party social login is offered).

### Role-Based Access Control (RBAC)
Roles stored in `profiles.role`:
- `user` — Standard BigBacker: browse, save, create lists, write/edit own reviews, submit spots, report content.
- `verified_bigbacker` — Trusted community member: verified badge, priority review surfacing.
- `moderator` — Can moderate flagged reviews/photos and review pending restaurant submissions.
- `admin` — Full platform control (Kai & core team): manage restaurants, set Kai's Official Score, link YouTube videos, launch cities, assign roles.

### Row Level Security (RLS) Policy Matrix
**RLS MUST be enabled on every single table in `public`.**

| Table | Public (`anon`) | Authenticated (`user`) | Moderator / Admin |
| :--- | :--- | :--- | :--- |
| `cities` | `SELECT` where `is_active = true` | Same | Full CRUD (`admin`) |
| `restaurants` | `SELECT` where `status = 'published'` | Same | Full CRUD |
| `categories` | `SELECT` all | Same | Full CRUD (`admin`) |
| `profiles` | `SELECT` public fields | `UPDATE` own row only (cannot change `role`) | `UPDATE` roles (`admin`) |
| `reviews` | `SELECT` where `status = 'published'` | `INSERT`/`UPDATE`/`DELETE` own rows | `UPDATE` status (`flagged`/`hidden`) |
| `saved_restaurants` | None | Full CRUD on own rows | Read-only for support |
| `collections` | `SELECT` where `is_public = true` | Full CRUD on own rows | Moderate abusive lists |
| `restaurant_submissions` | None | `INSERT` own; `SELECT` own | `SELECT` / `UPDATE` all |
| `youtube_videos` | `SELECT` all | Same | Full CRUD |
| `reports` | None | `INSERT` own | `SELECT` / `UPDATE` all |
| `audit_logs` | None | None | `SELECT` (`admin`) |

### Security Standards
- **Zero Secret Leakage:** Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are exposed to the browser. `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only (Server Actions / Route Handlers / Edge Functions) and never committed to git.
- **Session Handling:** Use `@supabase/ssr` with HTTP-only cookies in Next.js App Router middleware/proxy for secure session refresh.
- **Input Validation:** Validate all user inputs (forms, Server Actions, API routes) with **Zod** schemas on the server.
- **Abuse & Rate Limiting:** Protect review creation, spot submissions, and auth endpoints with rate limits (Supabase Auth built-in limits + Upstash Redis or edge rate limiting when scaling).
- **Content Safety:** Validate uploaded file MIME types and sizes; sanitize user-generated text (React auto-escapes by default; never use `dangerouslySetInnerHTML` on user input).

---

## 12. Location-Based Restaurant Discovery

### Omaha, Nebraska Launch Foundation
At launch, Omaha is seeded as the flagship active city (`slug: 'omaha'`, center: `41.2565, -95.9345`) with rich neighborhood tagging so locals can browse the way they actually talk:
- **Core Omaha Neighborhoods:** Old Market, Downtown, Blackstone, Midtown, Dundee, Benson, Aksarben, Little Italy / South Omaha, North Omaha, West Omaha, Millard, Elkhorn.
- **Omaha Metro Neighbors:** Bellevue, Papillion, La Vista, Ralston, Council Bluffs (IA).

### "Near Me" & Geospatial Discovery
- **User Location:** Opt-in browser Geolocation API (`navigator.geolocation`) on web; `expo-location` on mobile. Graceful fallback to the selected city center when location permission is denied.
- **PostGIS Queries:** All proximity searches execute via indexed PostGIS `geography(Point, 4326)` columns (`ST_DWithin` for radius filtering, `ST_Distance` converted to miles).
- **Interactive Map View:**
  - Clustered yellow (`#FFC629`) and black custom pins displaying BigBack Scores directly on the map.
  - Clicking a pin opens a sleek dark preview card with photo, score, category, distance, and `VIEW RESTAURANT →`.
  - "Search this area" button when the user pans/zooms the map.
- **Cost-Effective Mapping:** Use **MapLibre GL JS** (or **Leaflet**) with free/low-cost dark map tiles (OpenFreeMap, Carto Dark Matter, or MapTiler/Mapbox free tier) so map views stay affordable even with high traffic.

### Multi-City Expansion Playbook
Adding a new city requires zero code changes:
1. Admin creates a new `cities` row (`slug`, `name`, `state_code`, `center_location`, `is_active: false`).
2. Seed initial 15–30 anchor restaurants (plus any Kai travel videos).
3. Flip `is_active = true` → city immediately appears in the city switcher and at `/[city]`.

---

## 13. Admin Dashboard

Located at `/admin`, protected by server-side RBAC checks (`profiles.role IN ('admin', 'moderator')`).

### Core Admin Modules
1. **Overview & KPIs:**
   - Total published restaurants, total BigBackers, total reviews, pending submissions count, open content reports, and breakdown by city.
2. **Restaurant Manager (`/admin/restaurants`):**
   - Full CRUD table with search, city filter, and status filter (`draft`, `published`, `archived`).
   - Quick-edit form for **Kai's Official BigBack Score**, **Kai's Verdict**, **Editorial Tag** (`KAI APPROVED`, `HIDDEN GEM`, `BIGBACK PICK`), **Featured toggle**, address/lat-lng geocoding, hours, and cover image upload.
3. **Submissions Queue (`/admin/submissions`):**
   - Side-by-side review of BigBacker-submitted spots.
   - One-click **Approve & Publish** (auto-populates a new `restaurants` row with `submitted_by` attribution), **Edit before Publishing**, **Merge**, or **Reject**.
4. **Review & Report Moderation (`/admin/reviews`):**
   - Inspect flagged reviews, photos, or spam accounts; hide violating content or dismiss reports. All actions logged to `audit_logs`.
5. **YouTube Video Manager (`/admin/videos`):**
   - Paste a YouTube URL or Video ID to fetch metadata (title, thumbnail, duration, publish date).
   - Link video to one or more restaurants (with optional start `timestamp_seconds` for multi-stop food tours).
6. **City Manager (`/admin/cities`):**
   - Add upcoming cities, set map center coordinates, toggle `is_active`, and control display order.
7. **User & Role Manager (`/admin/users`):**
   - Search BigBackers, grant `verified_bigbacker` badges, or assign `moderator` roles.

---

## 14. YouTube Video Integration for Kai's Reviews

Kai's YouTube channel is a primary growth engine and the heart of the platform's personality.

### Integration Touchpoints
1. **Homepage Spotlight:** "Straight From Kai" section showing the 3–4 newest reviews.
2. **Dedicated Reviews Hub (`/reviews`):** Filterable archive of all Kai's long-form reviews and YouTube Shorts, filterable by city, category, and score.
3. **Restaurant Profile Pages:** Every reviewed restaurant displays Kai's embedded video directly alongside Kai's Official BigBack Score and verdict.

### Technical Implementation
- **Lite Embed / Facade Pattern:** Never load raw YouTube `<iframe>` scripts on initial page load. Render a crisp high-res thumbnail (`i.ytimg.com/vi/{id}/hqdefault.jpg` or `maxresdefault.jpg`) with a custom `#FFC629` play button overlay; inject the `youtube-nocookie.com/embed/{id}?autoplay=1&start={timestamp}` iframe only on user click. This keeps Core Web Vitals fast.
- **Multi-Restaurant Video Support:** A single YouTube video (e.g., *"Eating at Omaha's Top 5 Taco Spots"*) can link to 5 different restaurants via `restaurant_videos`, each with its own `timestamp_seconds` so clicking play on Taco House jumps straight to that segment.
- **Metadata Sync:** Support both instant manual entry in `/admin/videos` (via YouTube oEmbed / Data API v3) and an optional scheduled sync job to pull new channel uploads automatically into a draft queue.

---

## 15. Future iOS & Android Apps Using Expo

Once the web platform and Supabase backend are proven in Omaha, KaiBigBackEats will expand to native **iOS and Android** apps using **Expo (React Native)**.

### Mobile Architecture Principles
- **Framework:** Expo SDK (latest stable) + **Expo Router** (file-based navigation mirroring Next.js mental model).
- **Styling:** **NativeWind** (Tailwind CSS for React Native) so design tokens (`#111111`, `#222222`, `#FFC629`, typography scale) stay visually identical to the website.
- **Shared Supabase Backend:** Direct connection via `@supabase/supabase-js` with `expo-secure-store` for encrypted token persistence.
- **Monorepo Readiness (Phase 5):** When mobile development begins, transition smoothly to a lightweight workspace (`apps/web`, `apps/mobile`, `packages/shared`) without rewriting the Next.js app.

### Mobile-First Features
- **Instant "Near Me" Map Tab:** Native `react-native-maps` (Apple Maps on iOS, Google Maps on Android) with custom `#FFC629` score pins.
- **Quick Photo Reviews:** Native camera & photo library picker (`expo-image-picker` + `expo-image-manipulator`) for snapping food pics right at the table.
- **Push Notifications (`expo-notifications`):** Alert BigBackers when Kai drops a new Omaha review, when their submitted Hidden Gem gets approved, or when a new city launches.
- **Universal / Deep Links:** Opening `https://kaibigbackeats.com/restaurants/delaneys-nuggets` seamlessly opens the restaurant in the native app if installed.
- **Distribution:** Built and submitted via **EAS Build** and **EAS Submit** to the Apple App Store and Google Play Store.

---

## 16. Monetization Opportunities

Monetization is phased in **after** Omaha traction and community trust are established. **Golden Rule: BigBack Scores can NEVER be bought, boosted, or altered by payment.**

| Stream | Description | Trust Safeguard | Target Phase |
| :--- | :--- | :--- | :---: |
| **1. Sponsored Discovery Slots** | Clearly labeled `SPONSORED` banner or featured card in a city feed for local restaurants, food trucks, or beverage brands. | Explicit `SPONSORED` badge; never modifies `kai_score` or `community_score`. | Phase 4+ |
| **2. Restaurant Owner Pro Profiles** | Monthly subscription (\$29–\$79/mo) letting verified owners manage menus, post weekly specials/coupons, view profile analytics, and reply to BigBacker reviews. | Owners cannot delete or alter negative reviews. | Phase 6 |
| **3. Affiliate & Ordering Links** | Referral links on restaurant profiles to DoorDash, Uber Eats, Toast, or reservation platforms (OpenTable/Resy). | Helpful UX for users wanting to order immediately. | Phase 4+ |
| **4. BigBacker Merch Drops** | Limited-run street-food inspired apparel (tees, hoodies, hats, stickers) in black, white, and `#FFC629`. | Print-on-demand initially (zero inventory risk). | Phase 4+ |
| **5. Local Events & BigBacker Pass** | Omaha food crawls, pop-up collaborations with top-rated spots, or an optional BigBacker Pass offering exclusive local perks/discounts. | Genuine value for both diners and local restaurants. | Phase 6 |
| **6. YouTube & Brand Partnerships** | Integrated brand sponsorships across Kai's YouTube videos and featured website collections. | Disclosed per FTC guidelines. | Ongoing |

---

## 17. Development Phases & Roadmap

### Phase 0 — Prototype Baseline *(Completed)*
- Next.js 16 + Tailwind CSS 4 dark-mode prototype in `app/page.tsx` with 6 sample Omaha restaurants, search, category pills, save state, and detail modal.

### Phase 1 — Omaha Web MVP & Supabase Foundation
- Update `app/layout.tsx` metadata, SEO/OpenGraph tags, and standardize hero tagline to `FIND IT. EAT IT. RATE IT. SHARE IT.`.
- Set up Supabase project, PostGIS extension, initial SQL migrations (`cities`, `categories`, `restaurants`, `restaurant_categories`, `youtube_videos`, `restaurant_videos`), and RLS policies.
- Seed **Omaha, Nebraska** as the first active city with real initial restaurants and categories.
- Replace hardcoded array in `app/page.tsx` with live Supabase queries; build dedicated `/restaurants/[slug]` and `/discover` pages.

### Phase 2 — BigBacker Accounts, Reviews, Submissions & YouTube Hub
- Implement Supabase Auth (`/login`, `/signup`, Google OAuth, Magic Link) with `@supabase/ssr` and auto-profile trigger.
- Build **BigBack Score** community review flow (4 weighted sub-scores + photo uploads to Supabase Storage + automatic score triggers).
- Persist saved restaurants and custom lists to Supabase.
- Launch `/submit` ("Suggest a Hidden Gem") with duplicate detection.
- Launch `/reviews` YouTube hub with lite-embed players and restaurant linking.
- Launch public BigBacker profiles (`/u/[username]`) and `/community` feed.

### Phase 3 — Admin Dashboard & Location-Based Discovery
- Build RBAC-protected `/admin` dashboard (Restaurant CRUD, Kai's Official Score & Verdict editor, Submissions moderation queue, Review moderation, YouTube video linker, City manager).
- Add PostGIS "Near Me" geolocation search and interactive dark-themed map view on `/discover`.
- Performance, accessibility, and SEO polish (dynamic sitemaps, structured `Restaurant` JSON-LD schema).

### Phase 4 — Multi-City Expansion & Growth
- Activate dynamic `/[city]` routes and city switcher.
- Launch 2–3 nearby Midwest expansion cities (e.g., Lincoln, Des Moines, Kansas City) using the Admin City Manager.
- Add shareable social graphic cards (OpenGraph dynamic images via `next/og`) for restaurants and BigBacker reviews.

### Phase 5 — Native iOS & Android Apps (Expo)
- Introduce shared types/schemas package and scaffold Expo Router + NativeWind mobile app.
- Ship core mobile experience: Discover, Native Near Me Map, Kai's Reviews, Camera Review Uploads, Saved Lists, Push Notifications, and Apple/Google Sign-In.
- Publish to Apple App Store and Google Play Store via EAS.

### Phase 6 — Monetization & Ecosystem
- Launch Restaurant Owner Claimed/Pro profiles, clearly labeled Sponsored Placements, BigBacker Merch store link, and Omaha local food events / BigBacker Pass.

---

## 18. Affordable Technology Stack & Budget

Designed for an indie/bootstrapped founder to launch at **nearly \$0/month** and scale cleanly only as traffic grows.

### Recommended Stack

| Layer | Technology | Why It Fits |
| :--- | :--- | :--- |
| **Web Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 | Already installed; top-tier SEO, SSR, and developer velocity. |
| **Web Hosting** | Vercel | Seamless Next.js integration, generous Hobby free tier, global CDN. |
| **Database, Auth, Storage** | Supabase (PostgreSQL + PostGIS) | All-in-one backend with RLS, Auth, Storage, and geospatial SQL. |
| **Validation & Forms** | Zod + React Hook Form | Type-safe shared validation across web, API, and mobile. |
| **Maps & Geocoding** | MapLibre GL JS (Web) + OpenFreeMap / Carto Dark Tiles + Nominatim/Mapbox free tier | Avoids expensive Google Maps per-load fees at scale. |
| **Video Hosting** | YouTube (Lite Embed Facade) | \$0 video bandwidth cost + native audience growth loop. |
| **Transactional Email** | Resend | Free up to 3,000 emails/month (welcome, submission approved). |
| **Mobile Apps (Phase 5)** | Expo + React Native + NativeWind + EAS | Single codebase for iOS & Android with Tailwind parity. |
| **Analytics & Errors** | Vercel Analytics / PostHog + Sentry | Generous free tiers for product metrics and crash tracking. |

### Estimated Monthly Budget by Stage

| Stage | Infrastructure Breakdown | Est. Monthly Cost |
| :--- | :--- | :---: |
| **Stage 1: Omaha MVP Launch** *(0–2k MAU)* | Vercel Hobby (\$0), Supabase Free (\$0), YouTube (\$0), Resend Free (\$0), Domain (~\$1/mo amortized) | **\$1 – \$15 / mo** |
| **Stage 2: Growing Omaha Community** *(2k–25k MAU)* | Vercel Pro (\$20), Supabase Pro (\$25), Map tiles/geocoding free tier (\$0–\$10), Resend (\$0) | **\$45 – \$60 / mo** |
| **Stage 3: Multi-City + Expo Mobile** *(25k–100k+ MAU)* | Vercel Pro (\$20), Supabase Pro + compute (\$25–\$75), EAS Starter (\$19), Map tiles (\$10–\$30), Apple Dev (\$99/yr) + Google Play (\$25 one-time) | **\$85 – \$160 / mo** |

---

## 19. Permanent Instructions for AI Coding Agents

**Every AI coding agent (Google Antigravity and all future agents) working on this repository MUST follow these permanent rules:**

1. **Read This Blueprint First:** Treat `KAIBIGBACKEATS_PROJECT_BLUEPRINT.md` as the master product and technical specification. Align all architecture, database, UI, and copy decisions with it.
2. **Respect Next.js 16 & `AGENTS.md` Rules:** This project runs **Next.js 16.5.3** with `cacheComponents: true` and `partialPrefetching: true`. Before writing Next.js-specific code (routing, caching, `use cache`, metadata, route handlers), consult `node_modules/next/dist/docs/` as instructed in `AGENTS.md`.
3. **Evolve Incrementally — Never Rebuild Without Permission:** Do not wipe or rewrite working pages, layouts, or styles unless explicitly asked by the user. Preserve existing components and refactor cleanly.
4. **Protect the Brand Identity:**
   - Always use the official palette: Black (`#000000`, `#111111`, `#191919`, `#222222`), White (`#FFFFFF`), and BigBack Yellow (`#FFC629`).
   - Maintain the bold, high-contrast, street-food-inspired design language.
   - Always call the community **BigBackers** and use the official tagline: `FIND IT. EAT IT. RATE IT. SHARE IT.`
5. **Multi-City by Design:** Never hardcode `"Omaha"` into database constraints, search logic, or route assumptions. Default the initial city to Omaha (`slug: 'omaha'`), but ensure every query, filter, and route works dynamically for any active city in `cities`.
6. **Database & Security Discipline:**
   - All Supabase schema changes must be written as idempotent SQL migrations in `supabase/migrations/`.
   - Enable Row Level Security (RLS) and explicit policies on **every** new table.
   - Never expose `SUPABASE_SERVICE_ROLE_KEY` or private API keys to client components (`NEXT_PUBLIC_*`).
   - Validate all user inputs server-side with Zod.
7. **Editorial Integrity of the BigBack Score:** Always keep `kai_score` (editorial) and `community_score` (crowd-sourced) separate in both schema and UI. Never tie monetization or sponsorships to score manipulation.
8. **Performance & Mobile-First Quality:**
   - Use responsive layouts that look sharp on mobile phones first (most food discovery happens on the go).
   - Use lazy-loaded YouTube facades—never raw eager YouTube iframes in lists.
   - Use TypeScript strict mode with zero `any` shortcuts where proper types exist.
9. **Keep Docs & Scope Clean:** Do not modify unrelated files when completing a focused task. Update this blueprint only when the founder approves a major product or architectural change.
