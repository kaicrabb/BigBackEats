export type VideoType = "long_form" | "short";

export interface LinkedRestaurantSummary {
  slug: string;
  name: string;
  kaiScore: number | null;
  neighborhood: string | null;
  timestampSeconds: number;
  isPrimary: boolean;
}

export interface ReviewVideo {
  id: string;
  youtubeVideoId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoType: VideoType;
  durationSeconds: number | null;
  publishedAt: string | null;
  isFeatured: boolean;
  restaurants: LinkedRestaurantSummary[];
}

export const SAMPLE_REVIEW_VIDEOS: readonly ReviewVideo[] = [
  {
    id: "sample-video-1",
    youtubeVideoId: "dQw4w9WgXcQ",
    title: "Omaha's Best Smash Burger? Trying Delaney's Nuggets!",
    description:
      "Pulling up to the Old Market to put Delaney's Nuggets to the official BigBack Score test—juicy patties, loaded sauce, and crispy fries.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900",
    videoType: "long_form",
    durationSeconds: 524,
    publishedAt: "2026-12-15T18:00:00Z",
    isFeatured: true,
    restaurants: [
      {
        slug: "delaneys-nuggets",
        name: "Delaney's Nuggets",
        kaiScore: 9.5,
        neighborhood: "Old Market",
        timestampSeconds: 0,
        isPrimary: true,
      },
    ],
  },
  {
    id: "sample-video-2",
    youtubeVideoId: "aqz-KE-bpKQ",
    title: "Benson BBQ Hidden Gem — Smokehouse Brisket & Mac Review",
    description:
      "Testing out tender smoked brisket and heavy-hitting comfort sides in Benson. Is this Omaha's most underrated BBQ plate?",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=900",
    videoType: "long_form",
    durationSeconds: 618,
    publishedAt: "2026-12-10T18:00:00Z",
    isFeatured: false,
    restaurants: [
      {
        slug: "smokehouse-bbq",
        name: "Smokehouse BBQ",
        kaiScore: 9.2,
        neighborhood: "Benson",
        timestampSeconds: 0,
        isPrimary: true,
      },
    ],
  },
  {
    id: "sample-video-3",
    youtubeVideoId: "M7lc1UVf-VE",
    title: "60-Second Wing Check in Blackstone (Lemon Pepper Wet)",
    description:
      "Quick bite review at Wing District in Blackstone—crunch test, sauce pull, and the official BigBack Score.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=900",
    videoType: "short",
    durationSeconds: 58,
    publishedAt: "2026-12-05T18:00:00Z",
    isFeatured: false,
    restaurants: [
      {
        slug: "wing-district",
        name: "Wing District",
        kaiScore: 9.0,
        neighborhood: "Blackstone",
        timestampSeconds: 0,
        isPrimary: true,
      },
    ],
  },
];
