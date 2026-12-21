# Product and code map

UTSAV is the engineering workspace for UTSAVLY. Scope and vocabulary live in docs/product-engineering.md and GLOSSARY.md. Target synthetic Hyderabad journeys across 33 categories and 12 localities (docs/Hyderabad-coverage.csv). Consult docs/PRODUCT.md, docs/DESIGN.md and docs/ui-ux.md for presentation. docs/UTSAV-development-audit.md explains tracker limits.

- Start with apps/web/src/App.tsx, pages and context for React/Vite. Trace Expo Router from apps/mobile/app/_layout.tsx through explore, vendor, compare and events. Distinguish demo state from persisted actions.
- packages/shared/src holds design, discovery, profiles, planning, account, offline and rehearsal contracts. Follow a client action through the shared call to apps/api/app/api/v1/router.py and services before modifying it.
- FastAPI exposes health and catalog. Directory, rehearsal and account tools are development-gated. Follow services/rehearsal.py, events.py, marketplace_policy.py and providers.py for behavior. docs/nonfinancial-verification.md gives six-role scenarios, account recovery, storage modes and native procedures.
- Exercise reviewer approval, request, vendor quote, revision, hold, unpaid reservation, competing customer conflict, release or service completion and archive. Compare actual server state after reload. A working demo screen alone does not establish integration.
