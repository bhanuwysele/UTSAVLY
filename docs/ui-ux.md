# UTSAVLY web and mobile UI/UX

Use synthetic records only. No commercial sign-off or real customer records are needed for this phase. Payment implementation is paused. Existing simulated checkout is prototype-only. Do not accept actual credentials or card details during testing.

## Reusable foundations

[Component guide](DESIGN.md#component-architecture) · Web and Expo use the same semantic tokens, action variants, INR display and Hyderabad dates. Web dialog tests cover keyboard containment, Escape, cancel and focus return. The Expo preview uses synthetic data for search, retry, empty states and dialog interaction. Native assistive technology and full dashboard adoption are still pending.

## Design and review sequence

| Order | User task                                   | Web and Expo acceptance                                                                                                                                                                                                                            |
| ----- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Find a locality, navigate and switch events | Preserve [brand tokens](DESIGN.md). Text scales, controls have names and focus, long names wrap, active state is visible. Invalid links offer a safe return.                                                                                       |
| 2     | Discover an approved service                | Combine category, locality, date, guest count and budget. Persist filters across detail and back. Show empty results separately from errors and unknown availability. Test all [coverage pairs](Hyderabad-coverage.csv) without inventing vendors. |
| 3     | Plan an event with ceremonies               | Create, edit and resume the right event. Support keyboard, native back, unsaved changes, explicit retry and membership removal. No success message before a save.                                                                                  |
| 4     | Compare vendors and request quotes          | Compare like units, explain total scope, send privately, show per-recipient failure and recover a lost response. Display quote version and expiry.                                                                                                 |
| 5     | Review requests as a vendor                 | Show only assigned threads, revise a quote, handle a calendar conflict and distinguish tentative from confirmed reservations. No payment action.                                                                                                   |
| 6     | Coordinate as organizer or staff            | Show delegated tasks, listing review and support cases. Test read-only and denied states. Staff affordances never substitute for server permission checks.                                                                                         |
| 7     | Review nonfinancial booking and recovery    | Show requested, pending, conflicted, expired, cancelled and confirmed examples with clear next actions. Include stale links, duplicate submissions and offline recovery. Never represent a demo as a real booking.                                 |

## Evidence and limits

- Web · [Browser checks](../e2e/workspace.spec.ts) cover exact sample links, unknown links, history, refresh, keyboard labels, the event workspace at 320, 390 and 768 CSS pixels, and automated accessibility on Home, Explore, My events and Login at 320 pixels. Small screens offer individual comparison removal on the Compare page.
- Expo · [Locality directory](../apps/mobile/app/index.tsx) uses the shared catalog, safe-area spacing, search, clear, no matches and retry. Android and iOS bundles compiled. Run the [device flow](../infrastructure/mobile-smoke.yaml) on installed development builds. Native behavior, VoiceOver, TalkBack, large text and keyboard handling are unverified.
- Manual follow-up · Check dialog focus restoration, target spacing, 200% zoom, keyboard-only use, reduced motion and narrow screens with long synthetic names. Automated results cover initial page states only.
- Backend · Accounts, permissions, event storage, reservation integrity and recovery are still implementation work. Use labeled synthetic journeys for design validation. Require two-account, cross-vendor and concurrency tests before enabling shared data. See the [engineering tracker](UTSAV-development-checklist.csv).

## Marketplace discovery

Web search stores filters and the visible listing limit in the URL. Expo offers Home, Browse, Saved and Compare. Returning from details retains the mobile search. Saved vendor IDs and comparison IDs persist locally in the browser or on the device.

Both clients use the locality API and the same matching rules. The prototype includes 33 categories, 12 localities and 23 approved examples in 10 areas. Match the listed locality exactly. A missing capacity is unknown. Exclude blocked dates and require explicit dates when filtering for availability. Per-plate estimates multiply by the guest count when supplied. All prices and calendars are illustrative.

After changing synthetic fixtures, run Node 24 on tools/mobile-catalog.mjs and format apps/api/app/catalog.json with Prettier. Follow the [directory import instructions](nonfinancial-verification.md#offline-planner-files-directory-and-verification). The parity test checks the public projection. Run the repository checks, web browser tests with the local API, and Expo preview tests with intercepted locality responses. Web and Expo now use the development directory with a sample fallback. Native acceptance remains open.

## Vendor profiles and comparison

The profile gallery opens a larger image with previous, next and close controls. Packages show the price unit, inclusions and listed additional charges. On web, requesting a custom quote from a package carries its name and selected date into the draft. A custom estimate can differ from a listed price.

The calendar uses Hyderabad dates. Blocked dates take precedence. A question mark means the sample calendar has no answer. A listed date does not reserve a slot. Compare up to three vendors of one primary category and change individual packages to compare their scope. Clear the selection to change categories.

The Expo catalog includes only public sample fields. Storage holds vendor IDs for the local prototype. There is no cross-device or account sync. Build a fresh native development client with Async Storage installed before device QA. Check VoiceOver, TalkBack, large type, resuming after termination and low-storage behavior on both platforms.

Regression coverage lives in tests/profiles.test.ts, e2e/profiles.spec.ts and tests/mobile.pw.ts.

## Event planning and quotation preview

Open My Events on the website or My events in Expo. Use synthetic details only. Event dates and budgets are independent of ceremony dates and allocations. The wedding template splits the budget across Haldi, Mehndi and the wedding ceremony. Add other functions as needed. An allocated budget is a limit for planning. Vendor estimates count toward planned spend separately.

Choose a ceremony before requesting services. A request snapshots its guests, date and locality. Review the individual threads, simulate a vendor quote, edit line items, charges and discounts, and use a follow-up message to request a revision. Earlier versions remain visible in the workspace. Use in budget updates the vendor allocation without creating a booking or a payment.

Browser and mobile storage are separate. No real messages leave the device. Production requires authenticated ownership, cross-device persistence, private delivery, pricing validation and concurrency controls on the shared API. Verify the new journey in e2e/planning.spec.ts and tests/mobile.pw.ts. Device keyboard and screen-reader checks remain open.
