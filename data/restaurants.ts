export type EditorialTag =
  | "KAI APPROVED"
  | "HIDDEN GEM"
  | "BIGBACK PICK"
  | "COMMUNITY PICK";

export type PriceTier = "$" | "$$" | "$$$" | "$$$$";

export type RestaurantCategory =
  | "All"
  | "Burgers"
  | "BBQ"
  | "Wings"
  | "Tacos"
  | "Pizza"
  | "Seafood"
  | "Chicken"
  | "Soul Food"
  | "Desserts"
  | "Food Trucks"
  | "Late Night"
  | "Local Eats";

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  category: Exclude<RestaurantCategory, "All">;
  cuisine: string;
  score: number | null;
  kaiScore?: number | null;
  communityScore?: number | null;
  reviewCount?: number;
  price: PriceTier;
  location: string;
  neighborhood?: string | null;
  citySlug?: string;
  address: string;
  description: string;
  image: string;
  tag: EditorialTag | null;
  kaiVerdict?: string | null;
  mustOrderDishes?: string[];
  phone?: string | null;
  websiteUrl?: string | null;
  menuUrl?: string | null;
  instagramHandle?: string | null;
  lat?: number | null;
  lng?: number | null;
}

export const RESTAURANT_CATEGORIES: readonly RestaurantCategory[] = [
  "All",
  "Burgers",
  "BBQ",
  "Wings",
  "Tacos",
  "Pizza",
  "Seafood",
  "Chicken",
  "Desserts",
  "Food Trucks",
  "Local Eats",
];

export const SAMPLE_RESTAURANTS: readonly Restaurant[] = [
  {
    id: "sample-1",
    slug: "delaneys-nuggets",
    name: "Delaney's Nuggets",
    category: "Burgers",
    cuisine: "American",
    score: 9.5,
    kaiScore: 9.5,
    communityScore: null,
    reviewCount: 0,
    price: "$$",
    location: "Old Market · Omaha, NE",
    neighborhood: "Old Market",
    citySlug: "omaha",
    address: "1105 Howard St, Old Market, Omaha, NE",
    description:
      "A burger lover's dream featuring juicy burgers and crispy fries.",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900",
    tag: "KAI APPROVED",
    kaiVerdict:
      "Heavy-hitting sear, loaded sauce, and fries that stay crispy to the last bite.",
    mustOrderDishes: ["Double Smash Burger", "Seasoned Crispy Fries"],
    lat: 41.2557,
    lng: -95.9309,
  },
  {
    id: "sample-2",
    slug: "smokehouse-bbq",
    name: "Smokehouse BBQ",
    category: "BBQ",
    cuisine: "American BBQ",
    score: 9.2,
    kaiScore: 9.2,
    communityScore: null,
    reviewCount: 0,
    price: "$$",
    location: "Benson · Omaha, NE",
    neighborhood: "Benson",
    citySlug: "omaha",
    address: "6015 Maple St, Benson, Omaha, NE",
    description:
      "Smoked meats, barbecue favorites, and classic comfort food.",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=900",
    tag: "HIDDEN GEM",
    kaiVerdict:
      "Deep smoke ring, tender brisket, and comfort sides built for BigBackers.",
    mustOrderDishes: ["Sliced Brisket Plate", "Smoked Mac & Cheese"],
    lat: 41.2849,
    lng: -96.0056,
  },
  {
    id: "sample-3",
    slug: "wing-district",
    name: "Wing District",
    category: "Wings",
    cuisine: "American",
    score: 9.0,
    kaiScore: 9.0,
    communityScore: null,
    reviewCount: 0,
    price: "$",
    location: "Blackstone · Omaha, NE",
    neighborhood: "Blackstone",
    citySlug: "omaha",
    address: "3920 Farnam St, Blackstone, Omaha, NE",
    description: "Crispy wings with delicious sauces and plenty of flavor.",
    image:
      "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=900",
    tag: "BIGBACK PICK",
    kaiVerdict:
      "Extra-crispy skin with bold sauces that do not hold back.",
    mustOrderDishes: ["Lemon Pepper Wet Wings", "Garlic Parm Flats"],
    lat: 41.2576,
    lng: -95.9718,
  },
  {
    id: "sample-4",
    slug: "taco-house",
    name: "Taco House",
    category: "Tacos",
    cuisine: "Mexican",
    score: 8.9,
    kaiScore: 8.9,
    communityScore: null,
    reviewCount: 0,
    price: "$",
    location: "South Omaha · Omaha, NE",
    neighborhood: "South Omaha",
    citySlug: "omaha",
    address: "4820 S 24th St, South Omaha, Omaha, NE",
    description: "Flavorful tacos and Mexican-inspired street food.",
    image:
      "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=900",
    tag: "COMMUNITY PICK",
    kaiVerdict:
      "Authentic street flavor, warm tortillas, and rich consome.",
    mustOrderDishes: ["Birria Tacos", "Carne Asada Street Tacos"],
    lat: 41.2102,
    lng: -95.9467,
  },
  {
    id: "sample-5",
    slug: "pizza-corner",
    name: "Pizza Corner",
    category: "Pizza",
    cuisine: "Italian",
    score: 8.8,
    kaiScore: 8.8,
    communityScore: null,
    reviewCount: 0,
    price: "$$",
    location: "Dundee · Omaha, NE",
    neighborhood: "Dundee",
    citySlug: "omaha",
    address: "4963 Dodge St, Dundee, Omaha, NE",
    description:
      "Pizza favorites with a delicious crust and plenty of toppings.",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900",
    tag: "BIGBACK PICK",
    kaiVerdict:
      "Crispy undercarriage with generous toppings and zero flop.",
    mustOrderDishes: ["Cup & Char Pepperoni", "Hot Honey Ricotta Pie"],
    lat: 41.2602,
    lng: -95.9901,
  },
  {
    id: "sample-6",
    slug: "seafood-station",
    name: "Seafood Station",
    category: "Seafood",
    cuisine: "Seafood",
    score: 9.1,
    kaiScore: 9.1,
    communityScore: null,
    reviewCount: 0,
    price: "$$$",
    location: "Aksarben · Omaha, NE",
    neighborhood: "Aksarben",
    citySlug: "omaha",
    address: "2110 S 67th St, Aksarben, Omaha, NE",
    description: "Seafood favorites for your next food adventure.",
    image:
      "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=900",
    tag: "HIDDEN GEM",
    kaiVerdict:
      "Loaded garlic butter seasoning and generous portions worth the drive.",
    mustOrderDishes: ["Cajun Butter Boil Bag", "Crispy Lobster Roll"],
    lat: 41.2392,
    lng: -96.0155,
  },
];
