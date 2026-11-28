const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(
  path.join(__dirname, "..", "src", "data", "sanity-stays.ts"),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

function loadSanityStays(fetchImpl = globalThis.fetch) {
  const module = { exports: {} };
  vm.runInNewContext(compiled, {
    module,
    exports: module.exports,
    process,
    URLSearchParams,
    fetch: fetchImpl,
    __DEV__: true,
  });
  return module.exports;
}

test("parses exact constraints and keeps soft intent in a parameter", () => {
  const { buildStayQuery, parseStaySearch } = loadSanityStays();
  const query = "quiet pet friendly cabin in California under $300";
  const parsed = parseStaySearch(query);
  const plan = buildStayQuery({ query }, true);

  assert.equal(parsed.softQuery, "quiet");
  assert.deepEqual(JSON.parse(JSON.stringify(plan.params)), {
    stayType: "cabin",
    maxRate: 300,
    petPolicy: "allowed",
    place: "California",
    softQuery: "quiet",
  });
  assert.match(plan.groq, /nightlyRate < \$maxRate/);
  assert.match(plan.groq, /text::semanticSimilarity\(\$softQuery\)/);
  assert.doesNotMatch(plan.groq, /California|pet friendly|quiet/);
});

test("uses field ordering for explicit sort modes", () => {
  const { buildStayQuery } = loadSanityStays();
  const input = {
    query: "quiet cabin under $300",
    sortBy: "priceAsc",
  };
  const pricePlan = buildStayQuery(input, true);
  const ratingPlan = buildStayQuery(
    { ...input, sortBy: "ratingDesc" },
    true,
  );

  assert.match(pricePlan.groq, /order\(nightlyRate asc/);
  assert.doesNotMatch(pricePlan.groq, /text::semanticSimilarity/);
  assert.equal(pricePlan.params.softQuery, undefined);
  assert.match(ratingPlan.groq, /averageRating desc, reviewCount desc/);
});

test("removes typed exact constraints when a guest clears them", () => {
  const { reconcileStaySearchFilters } = loadSanityStays();
  const remaining = reconcileStaySearchFilters(
    "quiet cabin with hot tub in California under $300 pet friendly",
    { amenities: [], place: "California" },
  );

  assert.equal(remaining, "quiet in California");
});

test("maps missing optional stay details without inventing values", async () => {
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({
      result: [
        {
          _id: "sample-stay",
          title: "Forest Hideaway",
          location: { city: "Nevada City", region: "California" },
          category: "cabin",
          nightlyPrice: 240,
          guests: 2,
          isSampleData: true,
        },
      ],
    }),
  });
  const { fetchSanityStays } = loadSanityStays(fetchImpl);
  const [stay] = await fetchSanityStays({}, new AbortController().signal);

  assert.equal(stay.imageUrl, null);
  assert.equal(stay.rating, undefined);
  assert.equal(stay.reviewCount, undefined);
  assert.deepEqual(JSON.parse(JSON.stringify(stay.amenities)), []);
  assert.equal(stay.petPolicy, undefined);
});

test("builds a parameterized detail query with environment visibility rules", () => {
  const { buildStayDetailsQuery } = loadSanityStays();
  const development = buildStayDetailsQuery("sample-stay-id", true);
  const production = buildStayDetailsQuery("live-stay-id", false);

  assert.deepEqual(
    JSON.parse(JSON.stringify(development.params)),
    { id: "sample-stay-id" },
  );
  assert.match(development.groq, /_id == \$id/);
  assert.match(development.groq, /isSampleData == true/);
  assert.match(development.groq, /host->/);
  assert.match(development.groq, /policies\[\]->/);
  assert.match(development.groq, /photos\[\]/);
  assert.match(development.groq, /bedrooms,\s*beds,\s*bathrooms/);
  assert.match(production.groq, /isSampleData != true/);
  assert.doesNotMatch(development.groq, /sample-stay-id/);
});

test("fetches and maps photo gallery, host, and exact referenced policies", async () => {
  let requestedUrl = "";
  const fetchImpl = async (url) => {
    requestedUrl = String(url);
    return {
      ok: true,
      json: async () => ({
        result: {
          _id: "sample-stay-id",
          title: "Santa Cruz Beach Stay",
          location: { city: "Santa Cruz", region: "California" },
          category: "beach",
          nightlyPrice: 295,
          currency: "USD",
          guests: 4,
          bedrooms: 2,
          beds: 3,
          bathrooms: 1.5,
          rating: 4.9,
          reviewCount: 342,
          amenities: ["wifi", "beachAccess"],
          petPolicy: "allowed",
          imageUrl: "https://example.com/hero.jpg",
          imageAlt: "Sample beach stay",
          photos: [
            {
              url: "https://example.com/hero.jpg",
              alt: "Sample beach stay",
              caption: "Demo image",
              credit: "Sample source",
            },
            { url: "https://example.com/room.jpg", alt: "Bedroom" },
          ],
          host: {
            name: "Lila Bennett",
            responseTime: "Usually replies within a few hours (sample)",
            languages: ["English", "Spanish"],
          },
          policies: [
            {
              _id: "policy-cancellation",
              title: "Flexible cancellation example (demo only)",
              category: "cancellation",
              exactText: "SAMPLE ONLY — This is illustrative policy text.",
              sourceNote: "Synthetic wording only.",
              isSampleData: true,
            },
            {
              _id: "policy-house-rules",
              title: "House rules example (demo only)",
              category: "houseRules",
              exactText: "SAMPLE ONLY — Quiet hours are an example.",
              isSampleData: true,
            },
          ],
          isSampleData: true,
        },
      }),
    };
  };
  const { fetchSanityStayDetails } = loadSanityStays(fetchImpl);
  const stay = await fetchSanityStayDetails(
    "sample-stay-id",
    new AbortController().signal,
  );

  assert.ok(stay);
  assert.equal(stay.title, "Santa Cruz Beach Stay");
  assert.equal(stay.bedrooms, 2);
  assert.equal(stay.beds, 3);
  assert.equal(stay.bathrooms, 1.5);
  assert.equal(stay.photos.length, 2);
  assert.equal(stay.host.name, "Lila Bennett");
  assert.equal(stay.host.responseTime, "Usually replies within a few hours (sample)");
  assert.equal(
    stay.policies[0].exactText,
    "SAMPLE ONLY — This is illustrative policy text.",
  );
  assert.equal(stay.policies[0].sourceNote, "Synthetic wording only.");
  assert.equal(stay.policies[1].category, "houseRules");

  const url = new URL(requestedUrl);
  assert.equal(url.searchParams.get("$id"), JSON.stringify("sample-stay-id"));
});

test("maps missing detail references and optional gallery data explicitly", async () => {
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({
      result: {
        _id: "sparse-stay-id",
        title: "Quiet Cabin",
        location: { city: "Bend", region: "Oregon" },
        category: "cabin",
        nightlyPrice: 260,
        currency: "USD",
        guests: 2,
        bedrooms: 0,
        beds: 1,
        bathrooms: 1,
        amenities: [],
        petPolicy: "askHost",
        isSampleData: true,
      },
    }),
  });
  const { fetchSanityStayDetails } = loadSanityStays(fetchImpl);
  const stay = await fetchSanityStayDetails(
    "sparse-stay-id",
    new AbortController().signal,
  );

  assert.ok(stay);
  assert.deepEqual(JSON.parse(JSON.stringify(stay.photos)), []);
  assert.equal(stay.host, null);
  assert.deepEqual(JSON.parse(JSON.stringify(stay.policies)), []);
  assert.equal(stay.rating, undefined);
  assert.equal(stay.imageUrl, undefined);
});

test("returns not-found separately and rejects invalid required stay counts", async () => {
  const missingFetch = async () => ({
    ok: true,
    json: async () => ({ result: null }),
  });
  const missingStays = loadSanityStays(missingFetch);
  assert.equal(
    await missingStays.fetchSanityStayDetails(
      "missing-stay-id",
      new AbortController().signal,
    ),
    null,
  );

  const invalidFetch = async () => ({
    ok: true,
    json: async () => ({
      result: {
        _id: "invalid-stay",
        title: "Invalid Count Cabin",
        location: { city: "Bend", region: "Oregon" },
        category: "cabin",
        nightlyPrice: 260,
        currency: "USD",
        guests: 2,
        bedrooms: 1,
        beds: 0,
        bathrooms: 1,
        isSampleData: true,
      },
    }),
  });
  const invalidStays = loadSanityStays(invalidFetch);
  await assert.rejects(
    invalidStays.fetchSanityStayDetails(
      "invalid-stay",
      new AbortController().signal,
    ),
    /invalid bed count/,
  );
});
