export type StayCategory = "Cabins" | "Beach" | "City" | "Villas";

export type Stay = {
  id: string;
  title: string;
  location: string;
  category: StayCategory;
  nightlyPrice: number;
  guests: number;
  rating: number;
  imageUrl: string;
  amenities: string[];
  tags: string[];
};

export const stays: Stay[] = [
  {
    id: "lake-arrowhead-cabin",
    title: "Modern Cabin with Hot Tub",
    location: "Lake Arrowhead, CA",
    category: "Cabins",
    nightlyPrice: 285,
    guests: 6,
    rating: 4.9,
    imageUrl:
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1400&q=85",
    amenities: ["Hot tub", "Pet friendly", "Fire pit", "Wi-Fi"],
    tags: ["quiet", "pine forest", "secluded", "cozy"],
  },
  {
    id: "big-bear-retreat",
    title: "Pine House with a Forest View",
    location: "Big Bear Lake, CA",
    category: "Cabins",
    nightlyPrice: 248,
    guests: 5,
    rating: 4.8,
    imageUrl:
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1400&q=85",
    amenities: ["Pet friendly", "Wood stove", "Deck", "Wi-Fi"],
    tags: ["quiet", "pine forest", "cozy"],
  },
  {
    id: "malibu-beach-house",
    title: "Bright Beach House by the Water",
    location: "Malibu, CA",
    category: "Beach",
    nightlyPrice: 295,
    guests: 4,
    rating: 4.9,
    imageUrl:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1400&q=85",
    amenities: ["Beach access", "Ocean view", "Outdoor shower", "Wi-Fi"],
    tags: ["beachfront", "sunny", "peaceful"],
  },
  {
    id: "palm-springs-villa",
    title: "Desert Villa with a Private Pool",
    location: "Palm Springs, CA",
    category: "Villas",
    nightlyPrice: 320,
    guests: 8,
    rating: 4.9,
    imageUrl:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85",
    amenities: ["Pool", "Hot tub", "Mountain view", "Pet friendly"],
    tags: ["private", "sunny", "design"],
  },
  {
    id: "san-francisco-loft",
    title: "Sunny Loft in the Heart of the City",
    location: "San Francisco, CA",
    category: "City",
    nightlyPrice: 220,
    guests: 3,
    rating: 4.7,
    imageUrl:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85",
    amenities: ["Walkable", "Workspace", "Coffee maker", "Wi-Fi"],
    tags: ["city", "bright", "central"],
  },
  {
    id: "ojai-oak-cabin",
    title: "Oak Grove Cabin with a Soaking Tub",
    location: "Ojai, CA",
    category: "Cabins",
    nightlyPrice: 275,
    guests: 4,
    rating: 4.8,
    imageUrl:
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=85",
    amenities: ["Hot tub", "Outdoor dining", "Pet friendly", "Fire pit"],
    tags: ["quiet", "oak trees", "secluded", "nature"],
  },
];

const stopWords = new Set([
  "a",
  "an",
  "and",
  "for",
  "in",
  "near",
  "night",
  "nightly",
  "of",
  "or",
  "per",
  "stay",
  "stays",
  "the",
  "to",
  "under",
  "with",
]);

export function searchStays(query: string, category?: StayCategory) {
  const priceMatch = query.match(/\bunder\s+\$?([\d,]+)/i);
  const maxPrice = priceMatch
    ? Number(priceMatch[1].replace(/,/g, ""))
    : undefined;
  const tokens = query
    .toLowerCase()
    .replace(/\bunder\s+\$?[\d,]+/g, " ")
    .match(/[a-z0-9]+/g)
    ?.filter((token) => !stopWords.has(token));

  const matchingStays = stays
    .filter((stay) => !category || stay.category === category)
    .filter((stay) => maxPrice === undefined || stay.nightlyPrice < maxPrice)
    .map((stay) => {
      const title = stay.title.toLowerCase();
      const searchableText = [
        stay.location,
        stay.category,
        ...stay.amenities,
        ...stay.tags,
      ]
        .join(" ")
        .toLowerCase();
      const score =
        tokens?.reduce(
          (total, token) =>
            total +
            (title.includes(token) ? 3 : 0) +
            (searchableText.includes(token) ? 1 : 0),
          0,
        ) ?? 0;

      return { stay, score };
    });

  if (!tokens?.length) {
    return matchingStays.map(({ stay }) => stay);
  }

  return matchingStays
    .filter(({ score }) => score > 0)
    .sort((first, second) => second.score - first.score)
    .map(({ stay }) => stay);
}
