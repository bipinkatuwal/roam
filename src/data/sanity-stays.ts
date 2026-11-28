export type StayCategory = "Cabins" | "Beach" | "City" | "Villas";
export type SanityStayType = "cabin" | "beach" | "city" | "villa";

export type Stay = {
  id: string;
  title: string;
  location: string;
  category: StayCategory;
  nightlyPrice: number;
  guests: number;
  rating?: number;
  imageUrl: string | null;
  imageAlt?: string;
  isSampleData: boolean;
};

type SearchConstraints = {
  maxRate?: number;
  guests?: number;
  stayType?: SanityStayType;
  amenities: string[];
  petPolicy?: "allowed" | "notAllowed";
  place?: string;
  softQuery: string;
};

type StayQueryInput = {
  category?: StayCategory;
  query?: string;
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

const amenityPatterns = [
  { pattern: /\bhot\s+tub\b/i, value: "hotTub" },
  { pattern: /\bfire\s+pit\b/i, value: "firePit" },
  { pattern: /\bfireplace\b/i, value: "fireplace" },
  { pattern: /\bbeach\s+access\b/i, value: "beachAccess" },
  { pattern: /\bocean\s+view\b/i, value: "oceanView" },
  { pattern: /\bmountain\s+view\b/i, value: "mountainView" },
  { pattern: /\b(?:swimming\s+)?pool\b/i, value: "pool" },
  { pattern: /\bsauna\b/i, value: "sauna" },
  { pattern: /\bcoffee\s+maker\b/i, value: "coffeeMaker" },
  { pattern: /\bfree\s+parking\b/i, value: "freeParking" },
  { pattern: /\bair\s+conditioning\b/i, value: "airConditioning" },
  { pattern: /\bwasher(?:\s+and)?\s+dryer\b/i, value: "washerDryer" },
  { pattern: /\bwi[- ]?fi\b/i, value: "wifi" },
  { pattern: /\bworkspace\b|\bwork\s+space\b/i, value: "workspace" },
  { pattern: /\bkitchen\b/i, value: "kitchen" },
  { pattern: /\boutdoor\s+shower\b/i, value: "outdoorShower" },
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

export function buildStayQuery(
  input: StayQueryInput,
  includeSampleData: boolean,
): StayQueryPlan {
  const filters = [
    '_type == "stay"',
    'listingStatus == "active"',
    includeSampleData ? "isSampleData == true" : "isSampleData != true",
  ];
  const params: StayQueryPlan["params"] = {};
  const constraints = parseStaySearch(input.query ?? "");

  if (input.category) {
    filters.push("stayType == $stayType");
    params.stayType = categoryToType[input.category];
  } else if (constraints.stayType) {
    filters.push("stayType == $stayType");
    params.stayType = constraints.stayType;
  }

  if (constraints.maxRate !== undefined) {
    filters.push("nightlyRate < $maxRate");
    params.maxRate = constraints.maxRate;
  }
  if (constraints.guests !== undefined) {
    filters.push("guestCapacity >= $guests");
    params.guests = constraints.guests;
  }
  if (constraints.amenities.length > 0) {
    filters.push("count(amenities[@ in $amenities]) == count($amenities)");
    params.amenities = constraints.amenities;
  }
  if (constraints.petPolicy) {
    filters.push("petPolicy == $petPolicy");
    params.petPolicy = constraints.petPolicy;
  }
  if (constraints.place) {
    filters.push(
      "(lower(location.city) == lower($place) || lower(location.region) == lower($place) || lower(location.country) == lower($place))",
    );
    params.place = constraints.place;
  }

  const ranking = constraints.softQuery
    ? "| score(text::semanticSimilarity($softQuery)) | order(_score desc, _createdAt desc)"
    : "| order(_createdAt desc)";
  if (constraints.softQuery) params.softQuery = constraints.softQuery;

  return {
    groq: `*[${filters.join(" && ")}] ${ranking} {
      _id,
      title,
      "location": location { city, region },
      "category": stayType,
      "nightlyPrice": nightlyRate,
      "guests": guestCapacity,
      "rating": averageRating,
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
