# 09 · Sanity stay content model and sample catalog

Status: done

## Goal

Create and deploy a Sanity schema for Roam's Home, Search, and planned stay-details experience, with typed queryable constraints, property-local descriptive text for embedding rank, and reusable host and policy documents. Seed 30 sample stays plus shared sample hosts and policies in `uk4m5erq/production`, using a repeatable, non-destructive upsert that never creates duplicate seed records.

## Decisions

- Search results include nightly rate and a typed price breakdown, guest capacity, stay type, amenities/pet policy, rating/review count, and date availability; support sorting by best match, price, and rating.
- Stay details support photo gallery, description/highlights, bedrooms/beds/bathrooms, amenities, host profile, shared policy text, price breakdown, map location, and inquiry-only booking action.
- Place is a typed exact-search field (`city`, `region`, `country`, and geographic point), even though it was not selected in the results checklist; Roam's existing rule treats place as an exact constraint.
- Stay type, price, guests, amenities, pet policy, rating, and availability are explicit queryable fields. Availability is represented as typed unavailable date ranges plus an explicit source (`unknown`, `hostManaged`, `calendarSynced`, or synthetic `sample`) so an empty range list is not mistaken for verified availability; search filters use parameterized GROQ.
- Keep each property's `description` and `discoveryDescription` on the stay document. `discoveryDescription` captures factual setting/quiet/cozy/seclusion attributes for dataset embeddings; do not move embedding-relevant copy onto references.
- Define `stay`, `host`, and `policy` as Sanity document types. Stays reference shared hosts and shared policies. Policy text is stored verbatim on policy documents.
- Seed content is synthetic demo data, marked `isSampleData: true` and clearly identified as non-authoritative. Demo policy text explicitly states that it is not actual Roam booking terms. Editorial property copy remains owned by Sanity Agent Actions; the seed descriptions are factual, structured sample summaries.
- Put the Sanity schema in the existing local Studio at `roam/schemaTypes/`. Because that Studio exists, do not create an MCP-managed schema alongside it. Deploy the Studio schema with the local Sanity CLI, as explicitly approved; use Sanity MCP for deployed-schema inspection, content verification, and any supported content operations.
- Implement seeding as an authenticated Studio-context script using `sanity exec --with-user-token`. Match only documents with seed-owned `seedKey` values; create missing records with Sanity-generated IDs, update only those matching seed-owned records, publish the sample records, and never delete documents.
- Do not add a package dependency or connect the Expo app to Sanity in this task.

## Out of scope

- Changing the existing Expo Home/Search implementation to query Sanity.
- Real bookings, payment capture, calendar-provider synchronization, live reviews, user data, and production host contact details.
- Uploading or purchasing image assets. Sample properties use credited/attributed remote placeholder image URLs and human-readable alt text.
- Generating or asserting real property, host, review, availability, cancellation, or legal-policy facts.

## Steps

### 1. Define the Studio schema

Create focused schema modules under `roam/schemaTypes/` and register them from `roam/schemaTypes/index.ts`. Define:

- `stay`: required title and slug; typed listing status and stay type; numeric nightly rate, currency, fees/tax estimate, guest capacity, bedrooms, beds, bathrooms, optional rating and review count; typed amenities and pet policy; city/region/country/geopoint; typed availability source and unavailable date ranges; photo URL/caption/alt-text entries; property-local long description, highlights, tags, and `discoveryDescription`; inquiry-only booking mode; shared `host` reference and shared `policy` references; plus `seedKey`/`isSampleData` for safely maintaining the demo records.
- `host`: display name, portrait URL/alt text, biography, languages, and public response metadata only; no private contact details in sample records.
- `policy`: title, typed policy category, exact text for display and source attribution/qualifier, plus sample-data marking. A stay's policy array must use references, not embedded copies.

Use `defineType`, `defineField`, and `defineArrayMember`, useful validation for required and bounded filter fields, and Studio previews based on stable text fields. Do not select remote URL strings as preview media because Sanity Studio expects an image source. Keep reusable vocabularies and sample content outside the Studio route code.

### 2. Prepare a repeat-safe MCP seed

Create 30 diverse California/West Coast demo stays spanning cabins, beach, city, and villas, with plausible but explicitly synthetic prices, occupancy, amenities, ratings, availability, room counts, and remote photo placeholders. Add a smaller set of shared sample hosts and reusable demo policies. Provide factual, property-local sample discovery text composed from the stay's own setting and typed attributes; mark every sample record clearly.

Seed through Sanity MCP rather than a local write script. Assign stable `seedKey` values to this batch, query for all existing matching keys before each create batch, create only missing documents, and use `patch_documents` only for documents already carrying one of this seed's keys. Create and publish shared hosts/policies first, use their returned Sanity-generated IDs in stay references, then create and publish the stays. On a rerun, query by seed key and skip unchanged records; never create a second document for a key or delete documents. Surface tool errors and partial failures.

### 3. Validate and deploy the local Studio schema

Run the Studio's schema validation and production build. After the local files validate, deploy the existing `default` Studio workspace to the configured project/dataset with the local Sanity CLI (`npx sanity schemas deploy --workspace default`). Do not call MCP `deploy_schema`, which is reserved for projects without a local Studio. Verify the resulting authoritative schema with Sanity MCP.

### 4. Seed, publish, and verify through Sanity MCP

Run the seed operation against the configured `uk4m5erq/production` project. Confirm counts for 30 seed-keyed stays and the shared sample hosts/policies; verify typed filters and stay references via bounded GROQ projections. Validate sample documents in batches of no more than 25 through Sanity MCP. Repeat the query/create-or-skip workflow and confirm counts and IDs remain stable, with no duplicate seed keys. Ensure no records outside the seed-owned keys were modified.

### 5. Update lasting project memory

Update the root `AGENTS.md` Content section with the document ownership and model invariants: Sanity is production property content; hard constraints remain typed/parameterized; soft-intent text lives on each stay for embeddings; hosts/policies are shared references; sample seed content is non-authoritative; seed operations must be safe to repeat and must not delete content. Keep the file under 150 lines.

## Verification

- Run Studio schema validation and `npm run build` in `roam/`.
- Deploy the Studio schema to the correct project and dataset, then use Sanity MCP `get_schema` to inspect `stay`, `host`, and `policy`.
- Run the MCP seed workflow once; query and confirm exactly 30 documents where `_type == "stay" && isSampleData == true && defined(seedKey)`, plus referenced sample host/policy docs.
- Query representative stays to confirm typed price, capacity, type, amenities, pet policy, rating, availability source/date ranges, location, and property-local discovery text; resolve the `host` and `policies` references.
- Verify no official, real-world policy claims are presented as actual terms and sample data is identifiable as demo content.
- Repeat the MCP query/create-or-skip workflow; confirm there are still 30 records with the same stable Sanity IDs and no duplicate keys. Confirm no unmarked documents were changed.
- Report MCP calls, CLI deployment output, counts, validation results, and any tool or dataset limitations.

## AGENTS.md updates

- Under **Content** / **Rules**: typed constraints and parameterized GROQ remain authoritative; embeddings use descriptive fields on the stay document; host and policy documents are shared references; sample content is non-authoritative; reseeding matches `seedKey` and never deletes.

## Result

Deployed the local Studio schema to `uk4m5erq/production` and seeded 30 synthetic West Coast stays, six fictional hosts, and six demo-only policies through Sanity MCP. All documents use Sanity-generated IDs, stable `seedKey` values, published shared references, and explicitly synthetic availability and pricing. A repeat lookup found the same 42 records and unique keys; the Expo app remains on its local prototype fixture.

Validation: Studio schema validation and build passed; deployed schema inspection confirmed `stay`, `host`, and `policy`; Sanity MCP validated all 42 documents as valid, though stay custom callbacks were not executed by the beta validator. The MCP schema inventory labels the deployed `_.schemas.default` entry as legacy `system.schema`; it is still the schema read by `get_schema`, and no MCP-managed parallel schema was created because the local Studio remains the source of truth. The app lint/type-check commands were run at closeout.

