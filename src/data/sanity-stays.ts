export type StayCategory = "Cabins" | "Beach" | "City" | "Villas";
export type SanityStayType = "cabin" | "beach" | "city" | "villa";
const stayAmenityOptions = [
  "airConditioning",
  "beachAccess",
  "coffeeMaker",
  "firePit",
  "fireplace",
  "freeParking",
  "hotTub",
  "kitchen",
  "mountainView",
  "oceanView",
  "outdoorShower",
  "pool",
  "sauna",
  "washerDryer",
  "wifi",
  "workspace",
] as const;
export type StayAmenity = (typeof stayAmenityOptions)[number];
const petPolicyOptions = [
  "allowed",
  "notAllowed",
  "serviceAnimalsOnly",
  "askHost",
] as const;
export type SanityPetPolicy = (typeof petPolicyOptions)[number];
export type StaySortOrder = "bestMatch" | "priceAsc" | "ratingDesc";

export type Stay = {
  id: string;
  title: string;
  location: string;
  category: StayCategory;
  nightlyPrice: number;
  guests: number;
  rating?: number;
  reviewCount?: number;
  amenities: StayAmenity[];
  petPolicy?: SanityPetPolicy;
  imageUrl: string | null;
  imageAlt?: string;
  isSampleData: boolean;
};

export type SearchConstraints = {
  maxRate?: number;
  guests?: number;
  stayType?: SanityStayType;
  amenities: StayAmenity[];
  petPolicy?: "allowed" | "notAllowed";
  place?: string;
  softQuery: string;
};

export type StayFilters = Omit<SearchConstraints, "softQuery">;

export type StayQueryInput = {
  category?: StayCategory;
  query?: string;
  filters?: StayFilters;
  softIntentTerms?: string[];
  sortBy?: StaySortOrder;
};

type StayQueryPlan = {
  groq: string;
  params: Record<string, string | number | string[]>;
};

const projectId =
  process.env.EXPO_PUBLIC_SANITY_PROJECT_ID || "uk4m5erq";
const dataset = process.env.EXPO_PUBLIC_SANITY_DATASET || "production";
const apiVersion = "v2025-02-19";

const categoryToType: Record<StayCategory, SanityStayType> = {
  Cabins: "cabin",
  Beach: "beach",
  City: "city",
  Villas: "villa",
};

const stayAmenitySet = new Set<string>(stayAmenityOptions);
const petPolicySet = new Set<string>(petPolicyOptions);

function isStayAmenity(value: unknown): value is StayAmenity {
  return typeof value === "string" && stayAmenitySet.has(value);
}

function isSanityPetPolicy(value: unknown): value is SanityPetPolicy {
  return typeof value === "string" && petPolicySet.has(value);
}

const amenityPatterns = [
  { pattern: /\bhot\s+tub\b/i, value: "hotTub" as const },
  { pattern: /\bfire\s+pit\b/i, value: "firePit" as const },
  { pattern: /\bfireplace\b/i, value: "fireplace" as const },
  { pattern: /\bbeach\s+access\b/i, value: "beachAccess" as const },
  { pattern: /\bocean\s+view\b/i, value: "oceanView" as const },
  { pattern: /\bmountain\s+view\b/i, value: "mountainView" as const },
  { pattern: /\b(?:swimming\s+)?pool\b/i, value: "pool" as const },
  { pattern: /\bsauna\b/i, value: "sauna" as const },
  { pattern: /\bcoffee\s+maker\b/i, value: "coffeeMaker" as const },
  { pattern: /\bfree\s+parking\b/i, value: "freeParking" as const },
  { pattern: /\bair\s+conditioning\b/i, value: "airConditioning" as const },
  { pattern: /\bwasher(?:\s+and)?\s+dryer\b/i, value: "washerDryer" as const },
  { pattern: /\bwi[- ]?fi\b/i, value: "wifi" as const },
  { pattern: /\bworkspace\b|\bwork\s+space\b/i, value: "workspace" as const },
  { pattern: /\bkitchen\b/i, value: "kitchen" as const },
  { pattern: /\boutdoor\s+shower\b/i, value: "outdoorShower" as const },
];

const stayTypePatterns: {
  pattern: RegExp;
  value: SanityStayType;
}[] = [
  { pattern: /\bcabins?\b/i, value: "cabin" },
  { pattern: /\bbeach(?:\s+(?:home|house|stay))?\b/i, value: "beach" },
  { pattern: /\bvillas?\b/i, value: "villa" },
  { pattern: /\bcity(?:\s+(?:stay|home|loft))?\b/i, value: "city" },
];

const petPatterns: {
  pattern: RegExp;
  value: "allowed" | "notAllowed";
}[] = [
  {
    pattern: /\bpet[- ]friendly\b|\bpets?\s+(?:welcome|allowed)\b/i,
    value: "allowed",
  },
  {
    pattern:
      /\bno\s+pets?\b|\bnot\s+allowed\s+pets?\b|\bpets?\s+not\s+allowed\b|\bpet[- ]free\b/i,
    value: "notAllowed",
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
  "with",
]);

export function parseStaySearch(text: string): SearchConstraints {
  let remaining = text.trim();
  const constraints: SearchConstraints = {
    amenities: [],
    softQuery: "",
  };

  const priceMatch = remaining.match(
    /\bunder\s+\$?([\d,]+)(?:\s+(?:(?:a|per)\s+)?night(?:ly)?)?\b/i,
  );
  if (priceMatch) {
    constraints.maxRate = Number(priceMatch[1].replace(/,/g, ""));
    remaining = remaining.replace(priceMatch[0], " ");
  }

  const guestMatch =
    remaining.match(
      /\b(?:for|sleeps?)\s+(\d+)(?:\s+(?:guests?|people|persons?))?\b/i,
    ) ?? remaining.match(/\b(\d+)\s+(?:guests?|people)\b/i);
  if (guestMatch) {
    constraints.guests = Number(guestMatch[1]);
    remaining = remaining.replace(guestMatch[0], " ");
  }

  for (const petPattern of petPatterns) {
    const match = remaining.match(petPattern.pattern);
    if (match) {
      constraints.petPolicy = petPattern.value;
      remaining = remaining.replace(petPattern.pattern, " ");
      break;
    }
  }

  for (const amenity of amenityPatterns) {
    const match = remaining.match(amenity.pattern);
    if (match) {
      constraints.amenities.push(amenity.value);
      remaining = remaining.replace(amenity.pattern, " ");
    }
  }

  for (const stayType of stayTypePatterns) {
    const match = remaining.match(stayType.pattern);
    if (match) {
      constraints.stayType = stayType.value;
      remaining = remaining.replace(stayType.pattern, " ");
      break;
    }
  }

  const placeMatch = remaining.match(
    /\b(?:in|near)\s+(?:the\s+)?([a-z][a-z0-9.' -]*?)(?=,|\s+(?:under|with|for|pet|pets|quiet|cozy|secluded)\b|$)/i,
  );
  if (placeMatch) {
    const place = placeMatch[1].trim().replace(/^(?:a|the)\s+/i, "");
    if (place) constraints.place = place;
    remaining = remaining.replace(placeMatch[0], " ");
  }

  constraints.softQuery = remaining
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((token) => token && !stopWords.has(token))
    .join(" ")
    .trim();

  return constraints;
}

function removePattern(text: string, pattern: RegExp): string {
  return text.replace(new RegExp(pattern.source, `${pattern.flags}g`), " ");
}

export function reconcileStaySearchFilters(
  query: string,
  filters: StayFilters,
): string {
  const parsed = parseStaySearch(query);
  let remaining = query;

  if (parsed.stayType && parsed.stayType !== filters.stayType) {
    const typePattern = stayTypePatterns.find(
      (pattern) => pattern.value === parsed.stayType,
    );
    if (typePattern) remaining = removePattern(remaining, typePattern.pattern);
  }
  if (parsed.maxRate !== undefined && parsed.maxRate !== filters.maxRate) {
    remaining = removePattern(
      remaining,
      /\bunder\s+\$?([\d,]+)(?:\s+(?:(?:a|per)\s+)?night(?:ly)?)?\b/i,
    );
  }
  if (parsed.petPolicy && parsed.petPolicy !== filters.petPolicy) {
    const petPattern = petPatterns.find(
      (pattern) => pattern.value === parsed.petPolicy,
    );
    if (petPattern) remaining = removePattern(remaining, petPattern.pattern);
  }
  for (const amenity of parsed.amenities) {
    if (!filters.amenities.includes(amenity)) {
      const amenityPattern = amenityPatterns.find(
        (pattern) => pattern.value === amenity,
      );
      if (amenityPattern) {
        remaining = removePattern(remaining, amenityPattern.pattern);
      }
    }
  }

  return remaining
    .replace(/\b(?:with|and)\s+(?=(?:in|near)\b)/gi, "")
    .replace(/\b(?:with|and)\s*$/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildStayQuery(
  input: StayQueryInput,
  includeSampleData: boolean,
): StayQueryPlan {
  const where = [
    '_type == "stay"',
    'listingStatus == "active"',
    includeSampleData ? "isSampleData == true" : "isSampleData != true",
  ];
  const params: StayQueryPlan["params"] = {};
  const constraints = parseStaySearch(input.query ?? "");
  const filters = input.filters;
  const stayType =
    input.category !== undefined
      ? categoryToType[input.category]
      : (filters?.stayType ?? constraints.stayType);
  const maxRate = filters?.maxRate ?? constraints.maxRate;
  const guests = filters?.guests ?? constraints.guests;
  const amenities = [
    ...new Set([
      ...constraints.amenities,
      ...(filters?.amenities ?? []),
    ]),
  ];
  const petPolicy = filters?.petPolicy ?? constraints.petPolicy;
  const place = filters?.place ?? constraints.place;

  if (stayType) {
    where.push("stayType == $stayType");
    params.stayType = stayType;
  }

  if (maxRate !== undefined) {
    where.push("nightlyRate < $maxRate");
    params.maxRate = maxRate;
  }
  if (guests !== undefined) {
    where.push("guestCapacity >= $guests");
    params.guests = guests;
  }
  if (amenities.length > 0) {
    where.push("count(amenities[@ in $amenities]) == count($amenities)");
    params.amenities = amenities;
  }
  if (petPolicy) {
    where.push("petPolicy == $petPolicy");
    params.petPolicy = petPolicy;
  }
  if (place) {
    where.push(
      "(lower(location.city) == lower($place) || lower(location.region) == lower($place) || lower(location.country) == lower($place))",
    );
    params.place = place;
  }

  const softQuery = [
    ...new Set([
      constraints.softQuery,
      ...(input.softIntentTerms ?? []),
    ]),
  ]
    .filter(Boolean)
    .join(" ");
  const sortBy = input.sortBy ?? "bestMatch";
  const ranking =
    sortBy === "priceAsc"
      ? "| order(nightlyRate asc, _createdAt desc)"
      : sortBy === "ratingDesc"
        ? "| order(defined(averageRating) desc, averageRating desc, reviewCount desc, _createdAt desc)"
        : softQuery
          ? "| score(text::semanticSimilarity($softQuery)) | order(_score desc, _createdAt desc)"
          : "| order(_createdAt desc)";
  if (sortBy === "bestMatch" && softQuery) params.softQuery = softQuery;

  return {
    groq: `*[${where.join(" && ")}] ${ranking} {
      _id,
      title,
      "location": location { city, region },
      "category": stayType,
      "nightlyPrice": nightlyRate,
      "guests": guestCapacity,
      "rating": averageRating,
      reviewCount,
      amenities,
      petPolicy,
      "imageUrl": photos[0].url,
      "imageAlt": photos[0].alt,
      "isSampleData": isSampleData
    }`,
    params,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requiredString(
  value: unknown,
  fieldName: string,
  documentId: string,
): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Sanity stay ${documentId} has an invalid ${fieldName}.`);
  }
  return value;
}

function mapStay(value: unknown): Stay {
  if (!isRecord(value)) {
    throw new Error("Sanity returned a stay with an invalid shape.");
  }

  const id = requiredString(value._id, "_id", "unknown");
  const title = requiredString(value.title, "title", id);
  if (!isRecord(value.location)) {
    throw new Error(`Sanity stay ${id} has an invalid location.`);
  }
  const city = requiredString(value.location.city, "location.city", id);
  const region = requiredString(value.location.region, "location.region", id);
  const stayType = value.category;
  if (
    stayType !== "cabin" &&
    stayType !== "beach" &&
    stayType !== "city" &&
    stayType !== "villa"
  ) {
    throw new Error(`Sanity stay ${id} has an unsupported stay type.`);
  }
  if (
    typeof value.nightlyPrice !== "number" ||
    !Number.isFinite(value.nightlyPrice)
  ) {
    throw new Error(`Sanity stay ${id} has an invalid nightly rate.`);
  }
  if (typeof value.guests !== "number" || !Number.isFinite(value.guests)) {
    throw new Error(`Sanity stay ${id} has an invalid guest capacity.`);
  }

  const category: Record<SanityStayType, StayCategory> = {
    cabin: "Cabins",
    beach: "Beach",
    city: "City",
    villa: "Villas",
  };
  const imageUrl =
    typeof value.imageUrl === "string" && value.imageUrl.length > 0
      ? value.imageUrl
      : null;
  const rating =
    typeof value.rating === "number" && Number.isFinite(value.rating)
      ? value.rating
      : undefined;
  if (
    value.rating !== undefined &&
    (typeof value.rating !== "number" || !Number.isFinite(value.rating))
  ) {
    throw new Error(`Sanity stay ${id} has an invalid rating.`);
  }
  const reviewCount =
    typeof value.reviewCount === "number" &&
    Number.isInteger(value.reviewCount) &&
    value.reviewCount >= 0
      ? value.reviewCount
      : undefined;
  if (
    value.reviewCount !== undefined &&
    reviewCount === undefined
  ) {
    throw new Error(`Sanity stay ${id} has an invalid review count.`);
  }
  const amenityValues = value.amenities;
  if (amenityValues !== undefined && !Array.isArray(amenityValues)) {
    throw new Error(`Sanity stay ${id} has invalid amenities.`);
  }
  const amenities = (amenityValues ?? []).map((amenity): StayAmenity => {
    if (!isStayAmenity(amenity)) {
      throw new Error(`Sanity stay ${id} has an unsupported amenity.`);
    }
    return amenity;
  });
  const petPolicy = value.petPolicy;
  if (petPolicy !== undefined && !isSanityPetPolicy(petPolicy)) {
    throw new Error(`Sanity stay ${id} has an unsupported pet policy.`);
  }
  const imageAlt =
    typeof value.imageAlt === "string" ? value.imageAlt : undefined;

  return {
    id,
    title,
    location: `${city}, ${region}`,
    category: category[stayType],
    nightlyPrice: value.nightlyPrice,
    guests: value.guests,
    rating,
    reviewCount,
    amenities,
    petPolicy,
    imageUrl,
    imageAlt,
    isSampleData: value.isSampleData === true,
  };
}

export async function fetchSanityStays(
  input: StayQueryInput,
  signal: AbortSignal,
): Promise<Stay[]> {
  const plan = buildStayQuery(input, __DEV__);
  const searchParams = new URLSearchParams({ query: plan.groq });
  searchParams.set("perspective", "published");
  for (const [name, value] of Object.entries(plan.params)) {
    searchParams.set(`$${name}`, JSON.stringify(value));
  }

  const url = `https://${projectId}.api.sanity.io/${apiVersion}/data/query/${dataset}?${searchParams.toString()}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Sanity stay query failed (${response.status}): ${detail.slice(0, 240)}`,
    );
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload) || !Array.isArray(payload.result)) {
    throw new Error("Sanity returned an invalid stay query response.");
  }

  return payload.result.map(mapStay);
}
