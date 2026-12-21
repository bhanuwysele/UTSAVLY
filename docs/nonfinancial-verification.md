# Nonfinancial workflow evidence

Run the development API and either client. On web open a saved event. In Expo open My events. Select **Start booking rehearsal**. This starts an isolated simulation with two sample events. The current device can play all six roles. Never enter customer information. Leaving the rehearsal or reloading discards the role keys. The local SQLite file under the API working directory's `.cache` retains synthetic rows.

1. Switch to Studio and submit for review. Switch to Reviewer and approve Studio.
2. As Customer A start planning and request Studio. Switch to Studio and quote. Return to Customer A and request a revision or hold a slot.
3. Reserve without payment. As Customer B request the same vendor, obtain a quote and try the occupied slot. Refresh after a conflict and choose the other slot.
4. Release the booking or start and complete the service as Studio. Archive the completed event as Customer A.

## Sample role acceptance matrix

| Area       | Local evidence                                                                                                                        | Remaining acceptance work                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| End-to-end | Shared browser sequence in tests/rehearse.ts with real FastAPI and synthetic fixtures                                                 | Connect approved listings to discovery and actual saved ceremonies. Verify all category and locality pairs.                                                                          |
| Roles      | Server checks role key on reads and writes. API tests reject a second customer's command, revoked organizer and vendor self-approval. | Authenticate independent accounts, persist scoped invitations and isolate caches across account switches. Every rehearsal participant role is available to the person who starts it. |
| Rules      | Reviewer rejection, resubmission, suspension, fixed price choices, stale revisions and hold expiry                                    | Validate arbitrary line items, quantities and calendar buffers on the server.                                                                                                        |
| Events     | Draft, planning, cancellation, completion and archive in fixed sample events                                                          | Persist existing multi-ceremony plans under authenticated ownership and enforce deep-link access.                                                                                    |
| Bookings   | Competing holds, atomic move, release, service and completion in two slots per vendor                                                 | Support shared resources across listings, multiple units and real time intervals.                                                                                                    |
| Recovery   | API version preconditions prevent duplicate effects. Playwright drops a successful reservation response before refreshing.            | Recover sessions after restart, retry individual recipients, verify native offline and notification-denied paths.                                                                    |

The development route serializes writes in a local SQLite transaction. There is no production migration. A concurrent update invalidates the entire rehearsal version, so even an unrelated action can require refresh. Test commands are `npm run check`, `npm run test:e2e -- planning.spec.ts` and `npm run test:mobile:preview`. The two Playwright configurations use the same API port and must run sequentially.

Payment callbacks, deposits, refunds and payouts remain paused. A sample reservation creates no financial obligation. This evidence does not satisfy full milestone sign-off.

## Account recovery in development

Use the same API working directory on every restart. Run the following from the repository root with the project Python environment and apps/api on PYTHONPATH. Use synthetic data only. Each command displays a secret once. Keep it out of logs and source control. Repeating a command rotates that account's key on every device. Use loopback or a trusted HTTPS endpoint.

```powershell
$env:PYTHONPATH = "apps/api"
python -m app.provision Customer/alex
python -m app.provision Reviewer
'{"2031-04-05":9800}' | Set-Content .cache/studio.json -Encoding ascii
python -m app.provision Vendor/studio --inventory .cache/studio.json
```

In My events, use **Resume account**. Submit the vendor, leave, then sign in as Reviewer and approve it. As the customer select a saved ceremony dated April 5, 2031 and link it. Start planning and request the vendor. Switch accounts to quote, hold and reserve. The inventory file supplies whole rupees and one slot per listed date. Provisioning adds or updates dates. Existing quotes keep their prices.

The server keeps linked event and ceremony details and booking history in .cache/rehearsals.sqlite3. Linking is an explicit snapshot. Use the separate account planner after linking. Local edits are not uploaded automatically. Leave clears the in-memory session and requests server revocation. Enter the same key on another device to resume without linking again. Use Refresh status after a lost response. A stale action should fail without creating a duplicate booking.

Native acceptance requires Android and iOS individually. Interrupt connectivity after reserve, restore it, refresh, then force-close and reopen. Sign back in and verify a single reservation, the same vendor and date, and no visibility from a different customer account. Verify back navigation and the events deep link after signing in. Expo web does not establish native recovery.

### Earlier account verification results

- npm run check passed with 24 Python and 12 JavaScript tests. Account coverage includes repeat linking, customer isolation, review permissions, vendor pricing, key rotation and recovery from another API client. Concurrent slot contention was tested in the sample market.
- The planning Playwright tests passed on web and Expo web using the sample roles.
- Android medium_phone emulator with Expo Go 58.0.7 authenticated against a temporary API database. A second client reserved the held slot. Removing the API port forwarding caused Refresh status to report connection loss. Restoring it and refreshing showed Reserved. After force-stop, targeting Expo Go with the events link twice and signing in again showed the same reservation. The initial untargeted launch had failed. This does not verify seamless startup, a standalone release, or an interrupted Android write.
- iOS, production identity, external inventory feeds, and automatic credential persistence remain unverified or unavailable.

## Account journey

Use the development API only. Provision Customer/alex and Reviewer as above. Run `python -m app.provision Vendor/music` without an inventory file for the vendor entry flow. Keep the keys separate. All data must be synthetic.

1. In My events sign in as Vendor/music. Enter Music, Uppal, 2099-03-08 and 8200. Save the date and submit the listing. In a separate reviewer session approve the vendor.
2. As the customer create a wedding in Uppal dated 2099-03-08. Link all ceremonies and start planning Haldi. Request the approved vendor. The assigned vendor receives ceremony scope. The private event budget stays with the customer.
3. Refresh as vendor and quote. Refresh as customer, hold the quote and reserve without payment. As vendor refresh, start service and complete it. Open a fresh customer session to resume the other ceremonies and archive Haldi.
4. Refresh after a lost response. The server serializes writes. Repeating the same successful command with the same actor and version returns the current authorized view. Conflicting writes require a refresh.

| Checklist | Local implementation and evidence                                                                                                               | Still open                                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| U14, U15  | One-hour opaque sessions, independent logout, rotation, role and customer boundaries. See apps/api/tests/test_rehearsal.py.                     | Verified registration, identity recovery, privileged authentication, rate limits and production access controls.                   |
| U18       | Vendor date, service, locality and whole-rupee price entry. Reviewer approval gates new enquiries.                                              | Evidence verification, rejection reasons, independent per-listing approvals and complete category mapping.                         |
| U25       | Explicit single or batch linking to an account. Reopening the account restores server schedules and booking actions.                            | Local planner data remains device-wide. Account edits stay out of the shared local editor. See the account planner workflow below. |
| U27, U30  | Assigned enquiry, server-priced quote, revision, expiry and hold. See e2e/accounts.spec.ts.                                                     | Itemized pricing, rejection and full messaging.                                                                                    |
| U32, U33  | SQLite transaction, unique occupied slot, stale-write conflicts, replay, service and archive. API race test uses two distinct account sessions. | Production database migration, multiple resources, interval scheduling, rescheduling and disputes.                                 |

The inventory model permits one booking per vendor per date while active. Saving a new date returns the whole listing to draft for another review. Provisioned legacy dates without a locality match all areas. This rehearsal is disabled outside development. Payment callbacks were not exercised.

### Earlier session and schedule verification

- Repository check passed with 26 Python and 12 JavaScript tests. The web account and planning tests passed, as did all five Expo web tests. The account test used separate browser contexts and confirmed another ceremony was available on a second customer session after service completion.
- Android Expo Go loaded the bundle. The link initially opened Home. After navigating to My events, UI Automator repeatedly exited with code 137 during sign-in. Recovery with the new one-hour sessions is unverified. The earlier Android result predates the session exchange. No iOS simulator or device was available on this Windows host.

## Catalog, planner and recovery

The development API remains isolated from production. Run the account journey above with the vendor form. A manually provisioned price without a service and locality is insufficient for public discovery.

- **U21 and U22**. Explore on web and Browse in Expo request approved service dates from the shared API. Search Music in Uppal on 2099-03-08. Choose Plan with Vendor/music to carry the selection into My events. Availability excludes past dates, live holds, reservations and in-service slots. The server rechecks conflicts. Refresh to see changes. Local sample listings remain available. Vendor service names are matched by slug, so free-form services do not automatically map to every category.
- **U25 and U26**. Link a single ceremony or the whole schedule. The first link imports the planner fields supported by the source client. Use Edit account plan for changes and Save account plan to publish. Refresh on a second device. Each account plan has a revision. A conflicting save is rejected, and the draft stays visible until discarded. A repeated local link cannot overwrite account tasks. Only unrequested drafts or planning ceremonies can change booking details or be explicitly removed. An account removal leaves the original local sample intact.
- **U14**. Before losing access, enter a customer or vendor account key and choose Generate recovery code. Store the code privately. Generating a new one invalidates the old one. Choose Use recovery code and Reset account key to get a replacement. Save the key before closing the view. The server consumes the code and revokes previous sessions in one transaction. A lost replacement response requires operator rotation. Reviewer recovery remains operator-only.
- **U40**. Shared fields include notes, assigned tasks, completion state, run-sheet entries, document references and planned vendor allocations. Allocations are customer estimates and do not change vendor quotes. Account data is visible after reauthentication. No private account plan is written into shared device sample storage.

The later offline planner and private file work is documented below. Collaborator access and production identity verification remain open. Recovery codes are bearer secrets and must not be included in test logs or screenshots.

### Verification for the catalog and planner changes

- The repository check passed with 27 Python and 13 JavaScript tests. The API suite verifies account separation, single-use recovery under a race, key and session revocation, planner conflicts, date edits, duplicate removal, allocation validation and unavailable dates.
- The three affected web tests passed. The account scenario follows an approved offer from Explore and verifies private notes, a run-sheet item, a document reference and an allocation in another session. A customer then uses the recovery code and replacement key to reopen the archived booking.
- All six Expo web tests passed. The account scenario creates a wedding, edits Haldi and restores a task and notes in another browser context with no device plan. TypeScript, lint and formatting checks passed for the updated fixtures.
- Native Android and iOS recovery on this version remain unverified. No production inventory, customer data or payment credentials were used.

## Offline planner, files, directory and verification

Use only synthetic data in development. Keep the API working directory consistent. Compose persists the development database in the accountdata volume. For a host API, start the inbox with `docker compose --env-file .env.stack up -d inbox`. The development inbox is shared by local testers. Do not enter real email addresses, private files or production secrets.

- **U14**. Sign into My events with a customer or vendor key. Enter an address ending in .test, request a code and retrieve it from [Mailpit](http://127.0.0.1:8025). A code is valid for ten minutes and five attempts. Resends are limited to one per minute. Verification records are bound to the operator account. Verification does not grant roles or constitute identity proof. This local inbox is unsuitable for production.
- **U16**. Upload synthetic PDF, PNG or UTF-8 TXT documents from a linked ceremony. Files are limited to 5 MiB each and 50 per account. The API checks the owning account on each request, stores bytes in SQLite separately from plan metadata, deduplicates matching bytes in each ceremony and removes documents with their unrequested ceremony. Downloads require a valid session. Type checks are basic, with no malware scanning. Uploads and downloads require connectivity.
- **U20 and U22**. The public directory and taxonomy live in apps/api/app/catalog.json. An empty development database imports the projection on first directory read. To refresh, regenerate with Node 24 using tools/mobile-catalog.mjs, review the public projection, and run `python -m app.import_catalog` with apps/api on PYTHONPATH. The transaction replaces only the directory and service taxonomy. It does not touch account inventory, private files or reservations. Apply the previous reviewed projection to roll back. Web and Expo retain a sample fallback. Public catalog data is synthetic.
- **U26, U40 and U42**. Open an existing linked account plan while signed in. Save while disconnected. Each edit is encrypted on the device and retried while the account page is active. Reloading requires signing back in to unlock pending data. An old revision cannot replace a newer server edit. Review conflicting drafts before discarding them. Initial sign-in, first linking, vendor changes and reservations require live server checks. See the opt-in offline flow below.

### Local evidence

An isolated database and Mailpit container completed the request, SMTP delivery, code confirmation and verified-account read using a random .test address. The disposable inbox was stopped afterwards. Docker Compose configuration validated. The API tests include verification expiry, attempt limits, code reuse, duplicate email, private file ownership, size, type, deletion and catalog import. The browser journey interrupts a save, checks encrypted local storage, reloads, reauthenticates, waits for synchronization, and retrieves and deletes the file from another authenticated context.

The final browser runs passed all 16 web tests and six Expo web tests. Android and iOS JavaScript bundles exported successfully. These checks do not establish device behavior. A separate temporary SQLite database passed reimport, rollback after a simulated destructive change, comparison of all 23 profiles and 33 categories, preservation of its synthetic account, and the SQLite integrity check. This covers the development directory only. See the separate PostgreSQL rehearsal below.

## PostgreSQL restore

U11a passed with synthetic data. Run `python tools/rehearse_postgres.py` in the project virtual environment with Docker running. The isolated PostgreSQL 17 container uses temporary storage. The rehearsal checks rollback after an upgrade failure, downgrade and re-upgrade, SQLite import, dump and restore into a fresh database, schema revision, table contents, duplicate slot rejection and account sign-in.

Compose enables `ACCOUNT_POSTGRES`. Standalone development defaults to SQLite. For a controlled import, stop writers, back up the source and target, upgrade the empty target to Alembic head, then run `python -m app.migrate_accounts PATH_TO_SQLITE` from apps/api with ACCOUNT_POSTGRES=true, APP_ENV=development and the target DATABASE_URL configured. The importer reads the source and refuses populated destination tables. Users sign in again. Before resuming writes, compare counts and verify access. For rollback before cutover, switch back to the unchanged SQLite source. After new writes, reconcile changes before switching. Downgrading drops account tables. The shared room lock serializes writes, so measure contention before scaling.

## Offline access and native sync

U26, U40 and U42 remain partial. Customers can choose offline access at online sign-in on a private device. Open the saved planner with the same issued account key during the next hour. Native devices request local authentication when enrolled. The encrypted snapshot belongs to one API and customer. Leave rehearsal or choose Forget saved planner to clear access. Pending edits remain encrypted for later online sign-in. Revocation on another device cannot reach a disconnected client until reconnect. First sign-in, reservations and file transfers require the API. Browser reload requires the app assets to be reachable.

Native builds request background execution at a minimum interval of 15 minutes. The OS can delay or skip it. SecureStore holds the time-limited grant. Foreground retry remains available. Five worker tests cover acknowledgment and isolation, expiration, unauthorized responses, conflicting revisions and service failure. On each native platform test reconnect while suspended, then relaunch, compare the planner on a second device, verify expiry and logout, and confirm one server edit. Use a development build with the native plugins for scheduler acceptance.

### Native recovery evidence

The API 36 Android emulator ran Expo Go with a temporary customer, vendor, reviewer and local database. The account key was accepted. After a reservation change, removing the API port forwarding produced a connection warning. Reconnecting showed the reservation. After force-stop and a cold launch into My events, disconnecting the API again and entering the same key opened the customer planner. Restoring connectivity and refreshing showed the same reservation. Metro stayed reachable for development assets. This covers loss of API connectivity. It does not establish a fully disconnected standalone launch.

Expo Go displayed a storage or scheduling warning despite successful offline unlock. The app now reports scheduling failures separately. Native logs also showed stray text between account controls. Those spaces were removed after the initial bundle loaded. Repeat on a fresh development build to verify the final UI, enrolled device authentication and actual OS task delivery. Both Android and iOS exports compiled. This Windows host had no iOS simulator or attached iPhone.

### Cross-client and native acceptance

Run `npm run test:mobile:preview` with ports 4177, 4181 and 4812 free. The test uses independent browser storage for the Expo preview and Vite web client. Both sign in to the same disposable account. Expo creates a plan and web reads its task and notes. Expo saves offline while web updates the same ceremony. On reconnect the Expo user reviews the retained local draft, discards it explicitly and sees the web version. The same test runs the headless worker against the journey API, interrupts queue removal after the write, and replays it. A new session sees exactly one revision increment and Expo reads the new notes. Device storage is simulated during that replay. This verifies two browser contexts. Physical device handoff remains open.

Run `npm run test -- tests/background.test.ts tests/native-sync.test.ts` to exercise the worker and the native adapter with simulated OS calls. An enrolled device must report biometric success before opening a cached planner. Cancellation or denial keeps the planner locked. A device without enrollment still requires the issued account key. The scheduler stops on expired or absent grants. A failed SecureStore write cancels registration. Do not use customer accounts, secrets or production data in these tests.

For iOS, Expo config introspection on Windows returned the Face ID permission text, background mode `processing` and permitted identifier `com.expo.modules.backgroundtask.processing`. Windows skipped iOS prebuild. The following Maestro flows require an installed standalone test build with the plugins and a disposable account with one linked, reserved ceremony. The operator supplies the app ID, a throwaway key and the expected reservation label through Maestro variables `APP_ID`, `SYNTHETIC_KEY` and `RESERVATION`. Keep automation output private and discard the account after the test.

1. Enroll test biometrics. With the API online, run `maestro test infrastructure/mobile-recovery-setup.yaml`. It checks the reservation and stops the app.
2. Disconnect the API at the test server. Run `maestro test infrastructure/mobile-recovery-offline.yaml`. Cancel the first biometric prompt, then approve the second within 60 seconds. The flow checks denial, successful unlock and that a failed refresh leaves the planner accessible.
3. Restore the API. Run `maestro test infrastructure/mobile-recovery-reconnect.yaml`. Confirm the same single reservation and local logout.
4. Sign back in with offline access enabled. Disconnect the API, save an edit and send the app to the background without force-stopping. Restore connectivity. Keep the app suspended and verify the exact edit and a single revision increment from another signed-in device. Record OS version, scheduler delivery time and permission state. A foreground refresh alone cannot establish background delivery. Repeat with background refresh restricted and verify foreground retry.

These flows have not been executed on iOS. A simulator can exercise the prompt UI. Physical iOS acceptance requires observing a background launch on hardware.

### Android native worker and biometric evidence

An API 36 x86_64 emulator ran a locally built debug APK with the Expo plugins. A temporary harness imported the app's native adapter, encrypted pending store and offline hook. It signed in against a synthetic account and invoked the biometric adapter directly. The sensor recorded one accepted match and one rejected mismatch. Cancelling the second prompt returned rejection to the adapter. These checks exercise the OS prompt independently of the full unlock screen.

With the Android launcher in front, a manually triggered WorkManager job ran `utsav.planner.sync`. The API changed from revision 0 to 1 and returned the expected notes. WorkManager reported success, the encrypted pending queue was empty, and forgetting access removed the job. Triggered delivery is separate from observing the OS choose the start time.

To repeat with a development build, follow the offline edit procedure above. Record the API revision, press Home, then find the app's job and namespace with `adb shell dumpsys jobscheduler`. For a forced diagnostic run on API 36 use `adb shell cmd jobscheduler run -f -n androidx.work.systemjobscheduler PACKAGE JOB_ID` with the observed package and job ID. Inspect the server before resuming. A second session must see one revision increment and the correct notes. Repeat without the command to measure normal scheduling.

The Windows build used a disposable project under .cache with application ID `dev.utsavly.rehearsal`. The first build exceeded Ninja's path limit. The successful local build used Ninja 1.12.1 from CMake 3.31.6 and `CMAKE_OBJECT_PATH_MAX=290`. Those temporary paths and debug settings are excluded from release configuration.
