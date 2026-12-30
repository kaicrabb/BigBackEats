-- KaiBigBackEats Initial Seed Data
-- Idempotent seed for Omaha, Nebraska launch market, categories, and initial spots.

-- 1. Launch City: Omaha, Nebraska
insert into public.cities (
  slug,
  name,
  state_code,
  country_code,
  center_location,
  default_zoom,
  is_active,
  launch_order
)
values (
  'omaha',
  'Omaha',
  'NE',
  'US',
  st_setsrid(st_makepoint(-95.9345, 41.2565), 4326)::geography,
  12,
  true,
  1
)
on conflict (slug) do update set
  name = excluded.name,
  state_code = excluded.state_code,
  is_active = excluded.is_active,
  launch_order = excluded.launch_order;

-- 2. Food Categories
insert into public.categories (slug, name, sort_order)
values
  ('burgers', 'Burgers', 1),
  ('bbq', 'BBQ', 2),
  ('wings', 'Wings', 3),
  ('tacos', 'Tacos', 4),
  ('pizza', 'Pizza', 5),
  ('seafood', 'Seafood', 6),
  ('chicken', 'Chicken', 7),
  ('soul-food', 'Soul Food', 8),
  ('desserts', 'Desserts', 9),
  ('food-trucks', 'Food Trucks', 10),
  ('late-night', 'Late Night', 11)
on conflict (slug) do update set
  name = excluded.name,
  sort_order = excluded.sort_order;

-- 3. Initial Omaha Restaurants
with omaha as (
  select id from public.cities where slug = 'omaha' limit 1
)
insert into public.restaurants (
  city_id,
  slug,
  name,
  description,
  cuisine,
  price_tier,
  address_line1,
  neighborhood,
  postal_code,
  location,
  cover_image_url,
  must_order_dishes,
  editorial_tag,
  kai_score,
  kai_verdict,
  is_featured,
  status
)
select
  omaha.id,
  seed.slug,
  seed.name,
  seed.description,
  seed.cuisine,
  seed.price_tier,
  seed.address_line1,
  seed.neighborhood,
  seed.postal_code,
  st_setsrid(st_makepoint(seed.lng, seed.lat), 4326)::geography,
  seed.cover_image_url,
  seed.must_order_dishes,
  seed.editorial_tag,
  seed.kai_score,
  seed.kai_verdict,
  seed.is_featured,
  'published'
from omaha
cross join (
  values
    (
      'delaneys-nuggets',
      'Delaney''s Nuggets',
      'A burger lover''s dream featuring juicy burgers and crispy fries.',
      'American',
      2,
      '1105 Howard St',
      'Old Market',
      '68102',
      41.2557,
      -95.9309,
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900',
      array['Double Smash Burger', 'Seasoned Crispy Fries'],
      'KAI APPROVED',
      9.5,
      'Heavy-hitting sear, loaded sauce, and fries that stay crispy to the last bite.',
      true
    ),
    (
      'smokehouse-bbq',
      'Smokehouse BBQ',
      'Smoked meats, barbecue favorites, and classic comfort food.',
      'American BBQ',
      2,
      '6015 Maple St',
      'Benson',
      '68104',
      41.2849,
      -96.0056,
      'https://images.unsplash.com/photo-1544025162-d76694265947?w=900',
      array['Sliced Brisket Plate', 'Smoked Mac & Cheese'],
      'HIDDEN GEM',
      9.2,
      'Deep smoke ring, tender brisket, and comfort sides built for BigBackers.',
      true
    ),
    (
      'wing-district',
      'Wing District',
      'Crispy wings with delicious sauces and plenty of flavor.',
      'American',
      1,
      '3920 Farnam St',
      'Blackstone',
      '68131',
      41.2576,
      -95.9718,
      'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=900',
      array['Lemon Pepper Wet Wings', 'Garlic Parm Flats'],
      'BIGBACK PICK',
      9.0,
      'Extra-crispy skin with bold sauces that do not hold back.',
      true
    ),
    (
      'taco-house',
      'Taco House',
      'Flavorful tacos and Mexican-inspired street food.',
      'Mexican',
      1,
      '4820 S 24th St',
      'South Omaha',
      '68107',
      41.2102,
      -95.9467,
      'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=900',
      array['Birria Tacos', 'Carne Asada Street Tacos'],
      'COMMUNITY PICK',
      8.9,
      'Authentic street flavor, warm tortillas, and rich consome.',
      false
    ),
    (
      'pizza-corner',
      'Pizza Corner',
      'Pizza favorites with a delicious crust and plenty of toppings.',
      'Italian',
      2,
      '4963 Dodge St',
      'Dundee',
      '68132',
      41.2602,
      -95.9901,
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900',
      array['Cup & Char Pepperoni', 'Hot Honey Ricotta Pie'],
      'BIGBACK PICK',
      8.8,
      'Crispy undercarriage with generous toppings and zero flop.',
      false
    ),
    (
      'seafood-station',
      'Seafood Station',
      'Seafood favorites for your next food adventure.',
      'Seafood',
      3,
      '2110 S 67th St',
      'Aksarben',
      '68106',
      41.2392,
      -96.0155,
      'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=900',
      array['Cajun Butter Boil Bag', 'Crispy Lobster Roll'],
      'HIDDEN GEM',
      9.1,
      'Loaded garlic butter seasoning and generous portions worth the drive.',
      false
    )
) as seed(
  slug,
  name,
  description,
  cuisine,
  price_tier,
  address_line1,
  neighborhood,
  postal_code,
  lat,
  lng,
  cover_image_url,
  must_order_dishes,
  editorial_tag,
  kai_score,
  kai_verdict,
  is_featured
)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  cuisine = excluded.cuisine,
  price_tier = excluded.price_tier,
  address_line1 = excluded.address_line1,
  neighborhood = excluded.neighborhood,
  postal_code = excluded.postal_code,
  location = excluded.location,
  cover_image_url = excluded.cover_image_url,
  must_order_dishes = excluded.must_order_dishes,
  editorial_tag = excluded.editorial_tag,
  kai_score = excluded.kai_score,
  kai_verdict = excluded.kai_verdict,
  is_featured = excluded.is_featured;

-- 4. Link Seeded Restaurants to Categories
insert into public.restaurant_categories (restaurant_id, category_id)
select r.id, c.id
from (
  values
    ('delaneys-nuggets', 'burgers'),
    ('smokehouse-bbq', 'bbq'),
    ('wing-district', 'wings'),
    ('taco-house', 'tacos'),
    ('pizza-corner', 'pizza'),
    ('seafood-station', 'seafood')
) as mapping(restaurant_slug, category_slug)
join public.restaurants r on r.slug = mapping.restaurant_slug
join public.categories c on c.slug = mapping.category_slug
on conflict do nothing;
