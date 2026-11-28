# 10 · Grounded Sanity copy, embeddings, and live discovery

Status: done

## Goal

Write and verify grounded editorial copy for Roam's 30 synthetic Sanity stays, enable Dataset Embeddings for stay-local discovery text, and connect Home and Search to live Sanity content. Demo stays remain clearly labeled in development and are excluded from production results.

## Decisions

- Target the existing Sanity project `uk4m5erq` and dataset `production`; the deployed local Studio schema remains authoritative.
- Rewrite `title`, `description`, `discoveryDescription`, `highlights`, and `searchTags` for all 30 sample stays using only that stay's typed facts. Do not treat existing copy, tags, or linked documents as evidence; do not claim subjective qualities such as quiet or secluded unless the stay's own source facts support them.
- Generate into drafts, audit every factual claim against its source fields, and publish only verified copy. Touch only the 30 seed-owned sample stays; preserve IDs and never delete data.
- Use Agent Actions only within existing entitlement/quota. Stop before generation if availability is unclear or additional charges would be required.
- Enable Dataset Embeddings on `production` with a projection limited to each stay's `title` and `discoveryDescription`. Embeddings rank soft intent; they never replace exact filters.
- Connect both Home and Search to public Sanity content. Use parameterized GROQ: exact constraints remain typed filters; guest prose is used only for semantic ranking.
- Display the synthetic catalog with an explicit demo label in development. Exclude `isSampleData` documents from production; because the current dataset has no real stays, production initially shows a designed empty state.
- Fetch the public dataset directly with `fetch`; no write token, organization token, or other secret enters the app. Add the Expo web development CORS origin if needed for browser verification. No production web domain has been provided.
- Add no data-fetching or Sanity client dependency unless the existing APIs prove insufficient.

## Out of scope

- Creating real listings, verifying real-world availability, or representing sample prices, ratings, policies, or hosts as authentic.
- Booking, payment, calendar synchronization, or changes to the Sanity schema.
- Enabling semantic filtering or sending guest queries to analytics.
- Configuring a production web domain that has not been supplied.

## Steps

### 1. Generate and audit sample-stay copy

Inspect the deployed stay schema and a bounded sample of seed records. Confirm Agent Actions availability and existing quota before making any calls; if its entitlement or cost cannot be confirmed within the user's instruction, stop and report the blocker. Use the supported Sanity Agent Actions Generate API from the authenticated Studio context, with the deployed schema and only each stay's structured facts as inputs. Generate the five approved fields into drafts for the 30 records identified by their existing sample marker and seed keys. Keep an auditable per-record mapping from each factual statement to its source fields, reject unsupported claims, and do not publish a record until its copy passes that review. Publish only verified updates to those seed-owned records; preserve their IDs and all unrelated fields.

### 2. Enable and verify Dataset Embeddings

Read the current Sanity Dataset Embeddings documentation and inspect the existing dataset status. Enable embeddings on `production` with a projection restricted to `stay` documents and their `title` and `discoveryDescription`. Wait for the dataset status to report ready. Run bounded semantic queries for representative soft-intent phrases and verify that results are ranked rather than filtered by embedding similarity. Keep all exact constraints outside the embedding projection and in parameterized GROQ filters.

### 3. Connect Home and Search to live content

Create a small typed Sanity query/fetch layer outside `src/app/` and map the projected stay fields to the existing card model. Replace local fixture reads in `src/app/(protected)/home.tsx` and `src/app/(protected)/search.tsx`. Keep exact constraints such as price, stay type, amenities, pets, guest capacity, and place in code-parsed parameters and GROQ filters; use the search phrase as the parameter to Dataset Embeddings scoring for soft intent. Home categories should filter the live typed stay type. Do not add a secret to the client bundle.

Implement loading, error/retry, empty, and content states on both screens. In development, query only sample stays and show a clear demo label. In production, exclude sample stays and show the empty state until real active listings exist. Keep the existing visual layout and card behavior otherwise. Add the public Sanity project/dataset configuration to the app using non-secret public values. Add the local Expo web origin to Sanity CORS only if required by browser testing; document that production web still needs its own approved origin.

### 4. Update lasting project memory

Update `AGENTS.md` to record that Home and Search now consume public Sanity content, demo records are development-only and visibly labeled, the production query excludes samples, and the typed-filter/embedding separation remains mandatory. Keep the file under 150 lines.

## Verification

- Confirm the Agent Actions quota/entitlement before use; if additional billing is required or status is unclear, stop without generation.
- Query all 30 sample stays before and after generation. Verify stable IDs, unique `seedKey` values, correct sample markers, and no changes to unmarked records or non-copy fields.
- Review every generated title, description, discovery description, highlight, and tag against that record's typed source facts. Confirm unsupported claims are absent before publishing.
- Use Sanity MCP to verify the published copy and sample markers; check Dataset Embeddings status reports ready and run bounded semantic queries for realistic soft-intent prompts.
- Test parameterized GROQ filters for price, guest capacity, type, amenities, pets, and place independently of semantic score. Confirm low-similarity stays can still appear when they satisfy exact constraints and that sample data never appears in production results.
- Run the app lint and `npx tsc --noEmit`; run focused tests for query construction, response mapping, sample visibility, and loading/error/empty states.
- Verify Home and Search end to end against the live public dataset in development, including a realistic phrase and a phrase with an exact price/pet constraint; verify graceful error/retry and the production empty state.
- Build the Studio and confirm the dataset CORS configuration only contains the intended development origin if a change was required.

## AGENTS.md updates

- Under **Content** / **Rules**: Home and Search read public Sanity content; sample listings are visibly demo-only in development and excluded from production; typed GROQ filters remain authoritative and Dataset Embeddings rank only stay-local descriptive text.

## Result

- Published and verified copy for all 30 seed-owned sample stays. All 30 seed keys and copy fields are present, and the Newport correction is live.
- Enabled Dataset Embeddings for `title` and `discoveryDescription`; the dataset reports ready and realistic semantic searches return ranked results after exact filters.
- Connected Home and Search to public Sanity queries with typed filters, live loading/error/empty states, and development-only sample labeling.
- Added exact local Expo web CORS origins for verification; production domains remain unconfigured.
- App lint, typecheck, Studio build, web export, the app query/mapper, and a browser-origin Sanity semantic query passed. The protected Home/Search UI could not be exercised without signing into Clerk.
