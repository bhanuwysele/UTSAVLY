# UTSAV development audit and build checklist

[Component architecture and verification](DESIGN.md#component-architecture) · U24 covers the reusable system. Full feature migration and physical-device checks remain separate.

**Baseline** · Local stack at `cd41b56` with subsequent product specification and policy tests. Remote checks remain outstanding.

**Current priority** · [UI and UX engineering](ui-ux.md) on web and Expo using synthetic data. The product specification describes target workflows. [Account recovery, PostgreSQL restore and offline planner evidence](nonfinancial-verification.md) covers the current rehearsal. Native device acceptance remains open.

[Open the filterable tracker](UTSAV-development-checklist.csv) · [Project setup](../README.md) · [Product context](PRODUCT.md)

## How to read the audit

This covers the earlier ecosystem, development checklist, stack, skills, engineering process, quality targets, sequencing and launch risks. Some earlier chat widgets were available only as headings. The tasks below reconstruct those gaps from the code, visible recommendations and product notes. Proposed business rules need owner approval. There is no defensible single completion percentage because a route, a payment lifecycle and a release process represent different amounts of work.

| Status   | Items | Meaning                                                    |
| -------- | ----: | ---------------------------------------------------------- |
| Done     |     8 | Verified for the specific scope named                      |
| Partial  |    31 | Useful foundation exists with a remaining acceptance gap   |
| Demo     |    20 | UI, fixture, local state or simulated operation exists     |
| Missing  |     2 | No working implementation found in the audited application |
| Deferred |     3 | Intentionally outside the current local-development goal   |

Sort the CSV by Build order to schedule the 64 items. U06a and U08a track completed specification work separately from operational and policy approval. U11a separates recovery from local startup so that the original restore requirement remains visible. Done applies only to the stated scope. Attach test evidence and owner details as work progresses.

## What actually works

| Area        | Evidence                                                                                                      | Boundary                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Engineering | Local stack committed. CI defines a stack build, smoke checks and browser tests.                              | Remote CI, review and branch protections still need confirmation.                                           |
| Web         | React, Vite and React Router. Explore reads API localities.                                                   | Vendor results, identity, quotes and checkout still use demo state.                                         |
| Roles       | Customer, vendor, organizer, admin and superadmin sample sign-ins route correctly. Admin has 14 page modules. | The browser controls role and identity. Staff permissions, reports and vendor switching are demonstrations. |
| API         | [FastAPI](../apps/api/app/main.py), readiness, Alembic and GET /api/v1/localities.                            | No account, event, vendor, booking or payment persistence.                                                  |
| Mobile      | Expo catalog screen and notification helper. Android and iOS bundles compiled.                                | Native device journeys and notification delivery remain unverified.                                         |
| Shared      | [Typed locality client](../packages/shared/src/localities.ts) used on both platforms.                         | Generated contract checks and business types remain open.                                                   |

## Findings to fix before a real pilot

These are local prototype findings. They do not establish that an external service has exposed real data. Source references below use the audited commit.

| Priority                  | Finding and consequence                                                                                                                                                                                                                                                                                            | Verification to require                                                                                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0 · identity             | [AuthContext](../apps/web/src/context/AuthContext.tsx) lines 40–68, 103–121 and 235–260 includes demo accounts and stores registered passwords in browser data. [ProtectedRoute](../apps/web/src/components/ProtectedRoute.tsx) checks client state.                                                               | Separate demo builds and implement server sessions. Public registration cannot create staff. A revoked or wrong-role session cannot read or modify protected records.                    |
| P0 · privacy              | [AppContext](../apps/web/src/context/AppContext.tsx) lines 99, 147 and 416–421 uses one state key. Logout clears the auth key only. Save errors are silently ignored. [Vendor dashboard](../apps/web/src/pages/VendorDashboardPage.tsx) lines 270–289 exposes a demo vendor switcher.                              | Two accounts on one device see only their own records. Failed saves visibly retry. Vendor membership comes from the authenticated identity.                                              |
| P0 · booking              | [Quotation acceptance](../apps/web/src/context/AppContext.tsx) lines 731–882 updates the quote before checking availability. A same-vendor/date booking suppresses creation even if cancelled. The event assignment can still be marked paid. Expiry matches category and date without a request boundary.         | Reproduce with two unrelated events on one date, then with one cancelled booking. Only the correct alternatives expire. A conflict creates no acceptance, assignment or financial entry. |
| P0 · payments             | [Customer dashboard](../apps/web/src/pages/CustomerDashboardPage.tsx) line 1006 accepts a quote locally. [AppContext](../apps/web/src/context/AppContext.tsx) lines 765–821 and 885–935 calculate deposits, commission and refunds in the browser and report success immediately. Refund timing uses rounded days. | Test provider-confirmed success, expired holds, failure, retries and exact cutoff times. Every monetary effect must be traceable and occur once.                                         |
| P1 · event access         | The workspace now resolves explicit IDs and rejects unknown links. Sample routes remain public.                                                                                                                                                                                                                    | Require server checks for private events and invitation access.                                                                                                                          |
| P1 · notification privacy | [Enquiry creation](../apps/web/src/context/AppContext.tsx) lines 535–563 constructs an all-role notification with customer and vendor names.                                                                                                                                                                       | Deliver to intended members only. Verify an unrelated account receives neither content nor unread count.                                                                                 |
| P1 · ticketing            | [Ticket and entry logic](../apps/web/src/context/AppContext.tsx) lines 1271–1388 reads local capacity, derives a short random code and records scan state locally.                                                                                                                                                 | Block overselling and duplicate entry across devices. Check organizer ownership, revocation and concurrent scans before enabling real tickets.                                           |
| P1 · mobile web           | The original selector overflow is fixed at 320, 390 and 768 px on the sample workspace.                                                                                                                                                                                                                            | Test all dialogs and long names at large text sizes.                                                                                                                                     |
| P1 · accessibility        | Improved labeling, heading order, contrast and keyboard access.                                                                                                                                                                                                                                                    | Verify all roles, keyboard, zoom and assistive technology on devices.                                                                                                                    |
| P2 · performance          | The web build still warns about a large chunk. Route modules load eagerly.                                                                                                                                                                                                                                         | Measure cold mobile loads, split heavy routes and set regression budgets.                                                                                                                |

## Build order and decision gates

**Current scope** · Cover all 33 categories and 12 localities in the [product requirements](product-engineering.md). Use the interface sequence below before enabling real user actions. No real supply or commercial decisions are required for UI work.

| Order | Work                                                                                                                                             | Exit test                                                                                                                          |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1     | U09, U24, U39 · Design and test web and mobile interfaces on synthetic data. Keep demo isolation U07 in scope.                                   | Accessible navigation and truthful loading, empty, error and retry states.                                                         |
| 2     | U11a–U15, U17, U25 · Rehearse recovery, define shared contracts, add database fixtures, server sessions and ownership checks. Persist one event. | Two customers pass the isolation test above, including logout, revoked access and reconnect.                                       |
| 3     | U16, U18–U22 · Secure files, onboard a vendor, add admin approval, packages, calendars and search.                                               | Only approved listings appear. Unknown availability stays unknown.                                                                 |
| 4     | U27, U30, U31 · Send one enquiry, show the vendor inbox and return a server-priced quote revision.                                               | Two browsers see the latest revision after restart. Replaying a request creates no duplicate. Enable acceptance only after step 5. |
| 5     | U32–U33 · Couple quote acceptance to a transactional hold and booking state.                                                                     | Two simultaneous requests for the last slot produce one winner. Expiry releases it. The loser has no payment or assignment.        |
| 6     | U37–U38 · Support and staff workflows using synthetic cases.                                                                                     | No privileged cross-tenant access. No financial operations.                                                                        |
| 7     | U39–U43 · Reuse each stable API in Expo, starting with identity in step 2. Add secure storage, notifications and device tests.                   | Android and iOS repeat the core journey and recover after losing connectivity.                                                     |
| 8     | U44–U48 · Add tests throughout development, then rehearse the pilot with support, privacy, accessibility, analytics and load checks.             | Resolve blockers and document recovery, owners and response times.                                                                 |

Build U24 throughout. Include U23, U26 and U28–U29 in step 4 after a single enquiry works. Include U49–U58 after their core dependencies, before final product sign-off. U34–U36 and all financial portions of other tasks are paused until both clients are complete and payments are separately resumed. U06 and U08 external approvals belong to business owners. U59–U61 remain deferred. No cloud deployment or live payments.

## Ordered checklist

Use the sequence above for scheduling. The stable IDs below group work by area. Web paths are relative to `apps/web/src/`.

### 0. Baseline and scope

- [x] **U01 · Local engineering workspace** (Done) — Keep the npm workspaces, uv lock, strict TypeScript configs, linting, formatting, Git hooks and CI.
  - **Verify** — Local check and browser suite pass. Preserve these checks on the import PR.
  - **Reference** — package.json, pyproject.toml, tools/check.py

- [x] **U02 · Local import and segregation** (Done) — Imported the filtered snapshot into apps, packages, docs and infrastructure with existing agent setup.
  - **Verify** — Web builds and both workspace type checks pass. Original agent folders were excluded.
  - **Reference** — README.md, skills.lock.json

- [ ] **U03 · Private GitHub integration** (Partial) — Review the local import diff, confirm redistribution permissions for the source and assets, then open a PR when authorized.
  - **Verify** — Fresh Linux install passes on the same commit, independent review recorded, merge by tools/merge.py. Resolve the separate TypeScript update only after compatibility checks.
  - **Reference** — .github/workflows/check.yml, tools/merge.py

- [ ] **U04 · Protect the main branch** (Partial) — Keep local checks. Require PR review and successful CI server-side if the account supports it.
  - **Verify** — Confirm rejected direct pushes and failed-check merges from a second checkout. Until then review every merge and restrict write access.
  - **Reference** — .githooks, tools/merge.py

- [ ] **U05 · Skills and context** (Partial) — Keep 42 project skills, project instructions and pinned installs. Test new-clone setup including local Gitleaks and browser provisioning.
  - **Verify** — Reinstall skills in a clean checkout, verify MCP commands and record versions. Keep third-party integrations least-privileged.
  - **Reference** — AGENTS.md, skills.lock.json, .codex/config.toml

- [x] **U06a · Define the complete local product scope** (Done) — All 33 categories across 12 Hyderabad localities, from discovery through sandbox settlement and support. Distinguish catalog scope from available supply.
  - **Verify** — Compare all 396 cells to approved primary fixtures and check category units, resource types and scope prompts.
  - **Reference** — docs/Hyderabad-coverage.csv, tests/marketplace.test.ts

- [ ] **U06 · Define the Hyderabad pilot** (Partial) — UTSAVLY is customer-facing and UTSAV is the engineering name. Verify actual service areas and supplier capacity, assign support owners and agree commercial thresholds before an external pilot.
  - **Verify** — Product owner approves pilot scope, serviceable area, success thresholds, exclusions and escalation path. Use synthetic records until approved.
  - **Reference** — docs/PRODUCT.md, data/brand.ts

- [ ] **U07 · Contain demo data** (Demo) — Separate explicit demo and API modes. Keep synthetic data isolated and clearly label simulated outcomes. Remove demo logins and seed fallbacks from real builds.
  - **Verify** — An empty API returns an empty screen. A failed payment or save never shows success. No demo admin, personal data or credentials in real builds.
  - **Reference** — context/AuthContext.tsx, context/AppContext.tsx

- [x] **U08a · Specify and test draft business rules** (Done) — Map responsibilities, transitions, recovery and acceptance scenarios P01–P10. Exercise draft quote selection, expiry, overlap and refund arithmetic without provider calls.
  - **Verify** — Run the policy tests for stale revisions, unrelated needs, resource boundaries and cutoff instants. Transaction and provider evidence is tracked separately.
  - **Reference** — docs/product-engineering.md, apps/api/tests/test_marketplace_policy.py

- [ ] **U08 · Approve lifecycle rules** (Partial) — Review the documented lifecycles, provider exceptions, fee basis, refund cutoffs and override permissions. Sign off the policy version before financial implementation.
  - **Verify** — Document capacity unit, overlapping time windows, Asia/Kolkata rules, paise rounding, quote expiry, deposits, fees, refund cutoffs and who can override them.
  - **Reference** — docs/product-engineering.md, apps/api/app/services/marketplace_policy.py

- [ ] **U09 · Baseline UX defects** (Partial) — Event selector fits narrow screens. Sign-in and search labels, contrast and shortcut layout improved. Check dialogs, assistive technology, zoom and remaining routes.
  - **Verify** — No horizontal document scroll at 320, 390 and 768 px. Check keyboard operation and screen reader names. Rerun axe on changed screens.
  - **Reference** — App.tsx, pages/MyEventsPage.tsx, components/Navbar.tsx

### 1. Shared backend and trust

- [x] **U10 · Service bootstrap** (Done) — FastAPI serves liveness, database and cache readiness, versioned OpenAPI and the locality catalog. Response headers and CORS are configured.
  - **Verify** — Health returns OK. Readiness fails when dependencies fail. Check headers on success and missing routes.
  - **Reference** — apps/api/app/main.py, apps/api/tests/test_stack.py

- [x] **U11 · Local data services** (Done) — Docker Compose runs PostgreSQL, Redis, Celery and Moto. SQLAlchemy and Alembic persist 12 Hyderabad localities. Local credentials stay outside Git.
  - **Verify** — Start from empty storage, migrate, restart and verify the catalog. Check Redis, worker refresh and temporary S3 upload, download and cleanup.
  - **Reference** — compose.yaml, apps/api/migrations, apps/api/app/verify_stack.py

- [x] **U11a · Database restore rehearsal** (Done) — Isolated PostgreSQL 17 rehearsal passed failed-upgrade rollback, downgrade and re-upgrade, import, backup, fresh restore, table comparisons, slot uniqueness and sign-in.
  - **Verify** — Restore a synthetic record absent from seed data into a fresh database. Compare values and constraints, verify migration version and test a failed upgrade without touching developer volumes.
  - **Reference** — apps/api/migrations, compose.yaml

- [ ] **U12 · Shared API contract** (Partial) — Web and Expo share a typed locality fetcher. Generate versioned clients and align role, money, status, date and error types.
  - **Verify** — CI detects contract drift. Web and Expo call the same health endpoint and handle timeouts, validation errors and auth failures consistently.
  - **Reference** — packages/shared/src, apps/web/src/types, apps/api/app/api/v1, packages/shared/src/localities.ts

- [ ] **U13 · Data boundaries and diagnostics** (Partial) — CORS, response headers and optional tracing are wired. Add request IDs, redacted logs, consistent errors, input limits, pagination and rate limits.
  - **Verify** — Reject malformed requests, deny unknown origins in restricted modes, test log redaction, surface recoverable errors and prevent silent writes.
  - **Reference** — apps/api/app/core/config.py, context/AppContext.tsx 416–421, apps/api/app/main.py, apps/api/app/core/telemetry.py

- [ ] **U14 · Account lifecycle** (Partial) — Operator-issued accounts support expiring sessions, one-time recovery and sandbox mailbox verification. Add production identity enrollment, suspension and login throttling.
  - **Verify** — No raw passwords in browser storage, logs or database. Validate expired sessions, failed login throttling, password reset and logout on shared devices.
  - **Reference** — context/AuthContext.tsx 103–289

- [ ] **U15 · Role and resource authorization** (Partial) — Bind customer, vendor, organizer and staff identities to server-side memberships. Protect privileged roles with stronger authentication.
  - **Verify** — Test anonymous, wrong role, wrong account, suspended user and authorized user on every protected operation. Separate admin from superadmin permissions.
  - **Reference** — components/ProtectedRoute.tsx, hooks/useAdminPermissions.ts

- [ ] **U16 · Private media and consent** (Partial) — Customer-owned PDF, PNG and TXT files up to 5 MiB are stored privately per ceremony. Add production scanning, consent, retention controls and object-store lifecycle management.
  - **Verify** — Reject invalid uploads and cross-account reads. Verify deletion and expiry. Use local object storage for development.
  - **Reference** — pages/BecomeVendorPage.tsx, pages/InvitationsHubPage.tsx, apps/api/app/verify_stack.py

- [ ] **U17 · Integration test harness** (Partial) — CI defines migration and service smoke checks. Add disposable fixtures for two customers, two vendors, an organizer and two staff roles, with isolation and restore tests.
  - **Verify** — Tests use a disposable database, reset cleanly and show isolation after logout and concurrent requests.
  - **Reference** — apps/api/tests, .github/workflows/check.yml, .github/workflows/check.yml

### 2. Supply and discovery

- [ ] **U18 · Vendor onboarding** (Partial) — Persist draft, submitted, approved, rejected, suspended and resubmission states. Verify service areas and evidence.
  - **Verify** — Vendor submits from one session. Authorized staff review from another. Rejection has a reason. Suspended profiles disappear from discovery.
  - **Reference** — pages/BecomeVendorPage.tsx 247, context/AppContext.tsx 1172–1257

- [ ] **U19 · Admin catalog controls** (Demo) — Back categories, Hyderabad localities, vendor verification, service groups and settings with audited operations.
  - **Verify** — Only allowed staff can change records. Historical quotes retain their original terms. Archived categories preserve history.
  - **Reference** — pages/admin/ServiceManagementPage.tsx, pages/admin/VendorManagementPage.tsx

- [ ] **U20 · Profiles and packages** (Partial) — Migrated 23 public profiles with package details to the API directory and kept local fallback data. Complete vendor-managed profile publishing and service radius.
  - **Verify** — An approved edit is visible to a different user, pending and unauthorized edits stay private. Handle unavailable media.
  - **Reference** — pages/VendorDashboardPage.tsx 65–84 and 279, pages/VendorProfilePage.tsx

- [ ] **U21 · Availability calendar** (Partial) — Account inventory hides held and reserved vendor dates from discovery. Extend one-date slots to resources, capacity, blackout dates and interval buffers.
  - **Verify** — Cover partial overlaps, midnight, different resources at one vendor, stale calendars and unavailable dates. Recheck at reservation.
  - **Reference** — context/AppContext.tsx 761–764

- [ ] **U22 · Browse and search** (Partial) — Shared development directory imports 23 approved profiles and 33 categories. Web and Expo use server listings plus account offers. Validate complete area coverage and production catalog feeds.
  - **Verify** — Test Hyderabad locality, budget, category, guest capacity and date together. Verify empty, slow, offline, unavailable and invalid-ID states.
  - **Reference** — pages/HomePage.tsx, pages/ExplorePage.tsx, pages/ServicesPage.tsx, e2e/catalog.spec.ts

- [ ] **U23 · Save and compare** (Partial) — Device-local and browser-local shortlists and three-way comparison with package units and date checks are implemented. Connect account-specific sync.
  - **Verify** — Selections survive a new session. Prevent duplicates and incompatible comparisons. Explain removed listings and accessibility of comparison tables.
  - **Reference** — context/AppContext.tsx 454–534, pages/ComparePage.tsx

- [x] **U24 · Web and Expo design system** (Done) — Shared tokens, formatting, reusable controls and dialogs are integrated in representative web and Expo flows. Continue adopting primitives during feature work.
  - **Verify** — Test long vendor names, missing photos, slow requests, zoom and narrow screens. Share tokens with Expo while keeping native controls.
  - **Reference** — docs/DESIGN.md, packages/shared/src/design.ts, apps/web/src/components/ui, apps/mobile/components/ui

### 3. Events and vendor responses

- [ ] **U25 · Event ownership and links** (Partial) — Customer-owned event schedules and planner revisions are stored on the development API. Verify account-scoped deep links and production persistence.
  - **Verify** — Two distinct links open the right event after reload. A missing or unauthorized ID never falls back to the first event. Decide which workspace implementation to retain.
  - **Reference** — App.tsx 53–56, pages/MyEventsPage.tsx 63, pages/EventWorkspacePage.tsx

- [ ] **U26 · Planning workspace** (Partial) — Separate Expo preview and web sessions exchanged a planner edit, retained a conflicting offline draft and recovered the web revision after review. Verify physical devices, delegated editing and cancellation rollups.
  - **Verify** — Rollups handle edits and cancellations without double counting. Concurrent edits surface conflicts. Collaborators lose access on revocation.
  - **Reference** — pages/MyEventsPage.tsx, context/AppContext.tsx 938–1002

- [ ] **U27 · Single enquiry** (Partial) — Send one request for a chosen event and service to one approved vendor. Store the scope and status.
  - **Verify** — Customer submits, correct vendor sees it in another browser and can reply. Duplicate retries create one enquiry. Other vendors cannot read it.
  - **Reference** — context/AppContext.tsx 535 onward, components/CustomQuoteBuilderModal.tsx

- [ ] **U28 · Multi-vendor requests** (Demo) — Fan out one brief into isolated recipient threads. Add request limits and report per-recipient failures.
  - **Verify** — Vendors cannot see other bids or private recipients. Retry only failed recipients. Customer can compare received terms.
  - **Reference** — components/MultiRfqModal.tsx

- [ ] **U29 · Chat and notifications** (Demo) — Persist messages, unread state and recipient-scoped notifications. Use reliable delivery with deduplication, retry and preferences.
  - **Verify** — Reconnecting restores the ordered thread. No other user receives customer details. Send through a development inbox before enabling external channels.
  - **Reference** — context/AppContext.tsx 535–671 and 1844–1853

- [ ] **U30 · Quotation lifecycle** (Partial) — Implement line items, server-calculated totals, version history, expiry, revise, reject and accept. Bind a quote to its request, customer and ceremony.
  - **Verify** — Reject stale or expired acceptance. Choosing a bid expires only alternatives for that request. Other events on the same day are unaffected.
  - **Reference** — context/AppContext.tsx 672–765, pages/CustomerDashboardPage.tsx 700–709

- [ ] **U31 · Role dashboards** (Demo) — Use server queries for customer and vendor inboxes, activity, statuses, saved records and profile changes.
  - **Verify** — Run an independent customer and vendor through submission, reply and revision. Customer sees the same quote after signing in elsewhere.
  - **Reference** — pages/CustomerDashboardPage.tsx, pages/VendorDashboardPage.tsx

### 4. Reservations and money

- [ ] **U32 · Atomic reservation** (Partial) — PostgreSQL restore retains unique slot enforcement. Verify concurrent holds, expiry and release against the PostgreSQL API before closing.
  - **Verify** — Two customers racing for one slot produce one hold and one conflict. Cancelled and expired holds free inventory. No orphan accepted quote.
  - **Reference** — context/AppContext.tsx 731–821

- [ ] **U33 · Booking lifecycle** (Partial) — Store booking terms and history. Support confirmed, rescheduled, fulfilled, cancelled and disputed states with explicit transitions.
  - **Verify** — Rescheduling secures the replacement before releasing the old slot. Wrong actor, stale write and impossible transitions fail safely.
  - **Reference** — context/AppContext.tsx 1772–1800

- [ ] **U34 · Razorpay sandbox** (Demo) — A test-key SDK factory exists. Checkout is simulated. Create orders from server totals, verify outcomes and process signed callbacks idempotently. Keep uncertain payments pending.
  - **Verify** — Test success, abandonment, wrong currency or amount, timeouts, duplicate callbacks, out-of-order events and late payment after hold expiry.
  - **Reference** — pages/CustomerDashboardPage.tsx 1006, context/AppContext.tsx 776–821, apps/api/app/services/providers.py

- [ ] **U35 · Refunds and cancellations** (Demo) — Exact draft refund thresholds tested. Persist the signed-off policy version and process bounded, traceable refunds with reconciliation.
  - **Verify** — Test just before, at and after each cutoff, partial and full refunds, failed retries and already-refunded cases. Confirm credit only after provider confirmation.
  - **Reference** — context/AppContext.tsx 885–935

- [ ] **U36 · Ledger and settlements** (Demo) — Store immutable financial entries for deposit, balance, commission, adjustments, tax, refunds and vendor payout. Generate receipts.
  - **Verify** — Reconcile provider sandbox reports to ledger and payout totals. Simulated duplicates produce zero extra entries. Flag mismatches for review.
  - **Reference** — pages/admin/RevenueEarningsPage.tsx, context/AppContext.tsx 771–821

- [ ] **U37 · Support and disputes** (Demo) — Attach complaints and evidence to authorized bookings. Track assignment, response deadlines, resolution, payout hold and escalation.
  - **Verify** — Support can trace a booking without unrestricted account access. Every override is attributed, reasoned and reversible where appropriate.
  - **Reference** — pages/admin/ComplaintsPage.tsx, context/AppContext.tsx 1511 and 1800

- [ ] **U38 · Operational admin** (Demo) — Replace local user, permission, booking, report, activity and settings mutations with least-privilege APIs.
  - **Verify** — Approval, suspension, price-policy edits and refunds have durable audit trails. Reports reconcile to underlying records. Test revocation across sessions.
  - **Reference** — pages/AdminDashboardPage.tsx, pages/admin/ReportsPage.tsx

### 5. Mobile and parity

- [ ] **U39 · Expo foundations** (Partial) — Expo uses shared design tokens, a searchable catalog, status messages, a dialog and reusable native controls. Add deep links and secure session storage.
  - **Verify** — Verify development builds on physical Android and iOS, including sign-in, logout, keyboard, safe areas, back navigation and text scaling.
  - **Reference** — apps/mobile/app/_layout.tsx, apps/mobile/app/index.tsx, apps/mobile/components/ui

- [ ] **U40 · Mobile customer flow** (Partial) — Android recovered after force-stop. The API 36 emulator accepted an enrolled fingerprint and rejected a mismatch and cancellation. Web and Expo preview resolved a stale offline draft. Verify iOS and physical-device handoff.
  - **Verify** — Start on web and finish on mobile. Restore after app restart and network interruption without duplicate submissions. Validate on both platforms.
  - **Reference** — apps/mobile/app, packages/shared

- [ ] **U41 · Vendor and organizer scope** (Missing) — Prioritize mobile vendor replies and calendar if required by pilot. Keep complex administration on web. Add organizer functions after ticketing is ready.
  - **Verify** — Document platform scope. Verify permissions and availability agree with web. No blank navigation destinations.
  - **Reference** — apps/mobile/app/vendor, apps/mobile/app/organiser

- [ ] **U42 · Notifications and resilience** (Partial) — An Android WorkManager job triggered via JobScheduler delivered one encrypted edit while backgrounded. The API advanced once, the queue emptied and revoking access unregistered the task. Verify automatic delivery, iOS and notifications.
  - **Verify** — Deny notifications, switch accounts, reconnect and reopen stale links. Never expose private details on the lock screen.
  - **Reference** — apps/mobile/services, apps/mobile/services/notifications.ts

- [ ] **U43 · Mobile quality pipeline** (Partial) — Android debug APK and both JS exports built. The emulator exercised biometric authentication and the native task. iOS configuration includes Face ID and background processing. Test iOS hardware and profile physical devices.
  - **Verify** — Run Android and iOS critical journeys. Test upgrade and rollback on supported app versions. Record accessibility and crash baselines.
  - **Reference** — apps/mobile/package.json, .github/workflows/check.yml, infrastructure/mobile-smoke.yaml

### 6. Pilot readiness

- [ ] **U44 · Business regression suite** (Partial) — Run scenarios P01–P10 against real application paths with synthetic data. Catalog and calculation tests cover only part of this.
  - **Verify** — Every critical state transition has a success and failure test. Run authorization and concurrency cases on each relevant PR.
  - **Reference** — e2e, apps/api/tests, tests, e2e/catalog.spec.ts

- [ ] **U45 · Security and privacy review** (Partial) — Local Semgrep, Trivy and passive ZAP checks supplement existing audits. Add threat modeling, abuse tests, upload checks and retention review.
  - **Verify** — Resolve high-impact findings. Test consent, data export or deletion, backup access, rate limits and redaction with synthetic accounts.
  - **Reference** — .github/workflows/check.yml, tools/check.py, docs/local-stack.md

- [ ] **U46 · Performance and accessibility validation** (Partial) — k6 exercised the catalog only. Profile bundle and route splits, images, database queries and realistic load. Test keyboard and screen reader journeys.
  - **Verify** — Measure the agreed targets in representative conditions. Record baseline, test data size and p95 latency budget. Resolve critical accessibility barriers.
  - **Reference** — apps/web/src/App.tsx, e2e, package.json, infrastructure/load.js

- [ ] **U47 · Product analytics and support signals** (Partial) — PostHog event and flag helpers exist but are off. Define consent, safe search, enquiry, reply, acceptance, booking, cancellation, refund and dispute events. Deduplicate retries.
  - **Verify** — Deduplicate retries. Agree pilot goals for search success, vendor response time, enquiry conversion and failed transactions. Exclude personal text.
  - **Reference** — pages/admin/ReportsPage.tsx, apps/api/app/services/events.py

- [ ] **U48 · Operational rehearsal** (Missing) — Confirm vendor availability, response expectations, refund owner, support hours, escalation and incident contacts for all Hyderabad categories and service areas.
  - **Verify** — Run a synthetic end-to-end event including cancellation, vendor no-show, network failure and payment mismatch. Record decision to proceed or stop.
  - **Reference** — docs/PRODUCT.md

### 7. Ecosystem workflows

- [ ] **U49 · Organizer and public events** (Demo) — Persist organizer verification, event publishing, moderation, tiers, seating and waitlists. Reuse identity and payments.
  - **Verify** — Approval controls visibility. Only the event owner edits. Capacity is consistent across simultaneous purchases and cancellations.
  - **Reference** — pages/OrganizerDashboardPage.tsx 127, pages/PublicEventsPage.tsx

- [ ] **U50 · Ticketing and check-in** (Demo) — Replace local ticket creation and lookup with server issuance, scoped validation, revocation and settlement.
  - **Verify** — Reject invalid quantities. Last seat sells once. Duplicate entry fails across two scanners. Refund revokes entry. Document offline policy.
  - **Reference** — context/AppContext.tsx 1271–1390

- [ ] **U51 · Invitations and RSVP** (Demo) — Persist invitation groups, per-ceremony visibility, share links, RSVP totals, reminders and revocation.
  - **Verify** — Only intended guests see private details. Edited RSVP updates counts once. Revoking a link removes access.
  - **Reference** — pages/InvitationsHubPage.tsx

- [ ] **U52 · Albums, livestream and gifts** (Demo) — Use restricted media and expiring links. Separate gift contributions from vendor payments. Confirm policy and provider support before implementation.
  - **Verify** — Guests only access allowed events. Test revoked access, upload moderation, failed payments and duplicate contributions.
  - **Reference** — pages/InvitationsHubPage.tsx 732–865, context/AppContext.tsx 1448–1510

- [ ] **U53 · Rentals** (Demo) — Add item inventory, duration, logistics, delivery, return, deposit and damage resolution.
  - **Verify** — Overlapping reservations respect quantity. Return closes the rental and reconciles the deposit once.
  - **Reference** — pages/RentalsPage.tsx 380

- [ ] **U54 · Urgent services** (Demo) — Replace sample availability flags with current availability, dispatch deadlines and fallback matching.
  - **Verify** — Expired offers disappear. Only one provider can confirm a single assignment. Unfulfilled requests have a clear outcome.
  - **Reference** — pages/UrgentServicesPage.tsx

- [ ] **U55 · Celebrity enquiries** (Demo) — Verify agency identity and availability. Manage private enquiries, contractual approval and quote handling.
  - **Verify** — Only an approved agency can reply. Remove simulated response controls from real mode.
  - **Reference** — pages/CelebritiesPage.tsx 390

- [ ] **U56 · Inspiration and trust** (Demo) — Persist posts, saves, comments, reports, moderation and abuse controls. Add verified reviews after fulfillment if approved.
  - **Verify** — Test removal, permissions, repeat reports and appeal flow. Clearly distinguish verified from sample ratings.
  - **Reference** — pages/InspirationPage.tsx, context/AppContext.tsx 1003–1171

- [ ] **U57 · Vendor plans and promotion** (Demo) — Define paid entitlements, promotion labels, commission policy, subscription reconciliation and expiry.
  - **Verify** — An expired plan loses privileges. Historical booking fees remain unchanged. Sponsored placements are labeled.
  - **Reference** — pages/VendorDashboardPage.tsx, context/AppContext.tsx 771

- [ ] **U58 · AI planner** (Demo) — Keep the deterministic helper labeled. Later ground suggestions in approved inventory and user budget using consented data.
  - **Verify** — Evaluate grounded vendor IDs, totals, unavailable inventory, cost, privacy and fallback. Require user confirmation for transactions.
  - **Reference** — pages/AIPlannerPage.tsx 80 and 185, data/aiPlanner.ts

### 8. Deferred release work

- [ ] **U59 · Staging and infrastructure** (Deferred) — After approval, isolate environments, secrets, managed PostgreSQL, storage, workers, TLS and deployment identities. Evaluate Docker and infrastructure as code.
  - **Verify** — Restore a backup into an isolated environment, rehearse migrations and rollback, prove access separation. No production work authorized now.
  - **Reference** — infrastructure/README.md

- [ ] **U60 · Monitoring and recovery** (Deferred) — Sentry and OpenTelemetry hooks exist locally. Defer external export, production alarms, queue monitoring, reconciliation alerts and incident runbooks.
  - **Verify** — Exercise a synthetic alert and restore drill. Set recovery time and data loss objectives. Measure availability and crash-free sessions.
  - **Reference** — infrastructure, .codex/config.toml, apps/api/app/core/telemetry.py

- [ ] **U61 · Release and Hyderabad rollout** (Deferred) — Set semantic version tags, changelog, signed builds, EAS distribution, feature flags, support rota and explicit release approvals.
  - **Verify** — Staging sign-off precedes a limited rollout. Test rollback, mobile update compatibility and pause criteria. Obtain approval before deployment.
  - **Reference** — .github/workflows/check.yml, AGENTS.md

## Stack decisions

| Earlier recommendation            | Current position                                 | Decision and trigger                                                                 |
| --------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Next.js and TypeScript            | React, Vite and TypeScript retained              | Reassess server rendering if public vendor pages need it for search.                 |
| FastAPI and PostgreSQL            | SQLAlchemy, Alembic and a seeded catalog         | Add business tables and test restores. Keep authorization and pricing on the server. |
| TanStack Query and Zustand        | Installed alongside existing demo state          | Move server data into queries and keep UI state separate.                            |
| Redis and Celery                  | Catalog cache and worker task verified           | Use durable delivery records and idempotent retries for business jobs.               |
| Storage, payments and push        | Moto, Razorpay test-only factory and Expo helper | Access controls, checkout and delivery remain open.                                  |
| React Native and Expo             | Shared locality client                           | Test development builds on devices.                                                  |
| Docker and GitHub Actions         | Compose and workflow configured                  | Verify remote CI. Defer signing and distribution.                                    |
| Sentry, OpenTelemetry and PostHog | Optional hooks, external calls off by default    | Review redaction and consent before enabling.                                        |

## Engineering process for every feature

1. Product owner states the role, outcome, exclusions, policy decision and acceptance examples. Include a failure and an unauthorized case.
2. Trace existing callers, data ownership, API schema and migration impact. Record consequential decisions. Split work into short-lived feature, test or fix branches.
3. Write a regression first. Implement the smallest vertical slice across persistence, API, UI and recovery. Keep old demo fixtures explicitly isolated.
4. Run `npm run check`, relevant database and contract suites, `npm run test:e2e`, dependency audits and secret checks. Attach evidence. Add device tests for mobile changes.
5. Review the diff separately from implementation. Verify permissions, failure handling, accessibility, query cost, privacy and rollback. Do not treat generated code or a passing build as approval.
6. Use Conventional Commits and a PR. Require green CI on its latest commit and recorded review. Use `python tools/merge.py NUMBER` after review. The helper checks CI and pins the commit but does not verify reviewer approval or prevent other merge paths.
7. After merge verify main. For releases, record the semantic version, migration plan, changelog and rollback. Obtain explicit production approval.

### Skills and tools

- **Available locally.** 42 project skill directories include 14 UTSAV roles. Use architecture and domain modeling for decisions, TDD and systematic debugging during changes, frontend and Expo skills for platform details, QA and accessibility for behavior, and security, review and release skills for gates. Antialgorithm supports creative work. Its optional SVG renderer remains unverified.
- **Configured outside the project.** Prior configuration review found Ponytail and EGM enabled. Use Ponytail for small changes and EGM when formal design or independent review is useful. These plugins are not guaranteed on another developer's machine.
- **Connections.** Confirm tool access in each development environment. External provider credentials are separate from development tools.
- **Automation.** Current checks cover Ruff, mypy, pytest, Bandit, ESLint, TypeScript, Prettier, Vitest, web build, Playwright, Gitleaks and dependency audits across local and CI steps. Dependabot is configured for npm, uv and Actions. Review open PR #2 separately. No release tags were found locally.
- **Installed capacity still to use.** pytest-cov, HTTPX, Hypothesis, Schemathesis, Testcontainers, Locust, axe, Lighthouse CI, Knip and dependency-cruiser are available. Add targeted checks as contracts and workflows exist. The ad hoc axe scan and coverage run are not enforced by CI.
- **On demand.** Run k6, Semgrep, Trivy and the passive ZAP baseline as described in the [local guide](local-stack.md). Maestro needs an installed native build.

## Verification record

[Reproduction commands](local-stack.md#verification) · Recorded during setup at `cd41b56`. The earlier browser and accessibility samples below were taken on the imported prototype.

| Local check                    | Result and limitation                                                                                                                                                                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                | Passed lint, typing, formatting, build, Bandit, 12 pytest tests and one Vitest test. Large web chunk warning remains.                                                                                                                                       |
| `npm run test:e2e`             | Three passed, covering a fixture, homepage and Explore reading real locality data.                                                                                                                                                                          |
| `npm run stack:test`           | 12 PostgreSQL localities, Redis, Celery refresh and temporary S3 round trip passed. No restore drill.                                                                                                                                                       |
| Load and security              | 60/60 k6 requests succeeded. Scoped Semgrep and Trivy checks passed. ZAP recorded 67 passes, zero failures and one warning for intentional no-store responses (exit 2).                                                                                     |
| Mobile                         | Both bundles compiled. Maestro syntax checked only.                                                                                                                                                                                                         |
| Local Chromium smoke           | 390 × 844, reduced motion, external requests blocked, built Vite app. Sixteen guest URLs rendered and four dashboard URLs redirected to login. Sample sign-ins for all five roles reached the expected dashboards. No full transactions tested.             |
| Guest URLs                     | /, /explore, /services, /compare, /ai-planner, /my-events, /workspace, /celebrities, /inspiration, /events, /rentals, /urgent, /invitations, /become-a-vendor, /login, /register. Vendor detail and parameterized event links were reviewed in source only. |
| Automated accessibility sample | Home had 5 rule types and 9 flagged node occurrences. Explore had 5 and 10. Login had 4 and 6. Repeated shared components can count more than once. No full WCAG certification or manual assistive technology test.                                         |
| Dependency and secret scans    | npm and Python audits passed during setup. The staged commit passed Gitleaks. Demo credentials remain a separate concern.                                                                                                                                   |
| Earlier GitHub review          | Private repository with unprotected main at the time. Recheck current settings and PR status before merge.                                                                                                                                                  |
| Untested                       | Real accounts, external media, financial providers, database contention, push delivery, native devices, production traffic and disaster recovery. No cloud changes or deployment.                                                                           |

## Acceptance targets carried forward

| Target                                                                  | Assessment                                                                                                           |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Zero failing required checks, compilation, type and lint errors         | Met locally for the current suites. Remote CI for the application branch is outstanding.                             |
| Zero exposed secrets and exploitable critical or high dependency issues | Scanners passed within their scope. Secure handling of real credentials is still missing.                            |
| Backend coverage at least 85% and all critical paths tested             | Remeasure after stack changes. The old coverage figure applied only to the bootstrap service.                        |
| Safe migrations and financial integrity                                 | Initial migration verified. Restore, contention, replay and sandbox reconciliation remain open.                      |
| WCAG 2.2 AA                                                             | Identified issues remain. Test keyboard, screen reader, zoom, focus, motion and touch behavior across the core path. |
| LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1                                    | Unmeasured. Collect representative mobile field results at the 75th percentile when permitted. Use lab budgets now.  |
| 99.9% crash-free mobile sessions and 99.9% initial service availability | No production data. Define observation period and incident response before making any reliability claim.             |

**Next review** · Record evidence after the two-account event test, then review again before enabling quote acceptance.
