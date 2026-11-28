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
