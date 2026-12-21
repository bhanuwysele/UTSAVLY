# Product

> **Current delivery scope** · [Web and mobile UI/UX](ui-ux.md) with synthetic data only. Payment implementation, including sandbox checkout, deposits, refunds and payouts, is paused until both clients are complete and work is explicitly resumed. Commercial policies are unapproved proposals for business owners. Financial requirements below are future reference only.

<!-- impeccable:product-schema 1 -->

## Platform

Web and Expo clients share one FastAPI service. UTSAVLY is the customer brand. UTSAV is the engineering project.

[Milestone 1 requirements](product-engineering.md) cover every existing service category across the 12 Hyderabad localities through sandbox booking, payment, cancellation and support. The capabilities below describe the imported web prototype. Use the [development tracker](UTSAV-development-checklist.csv) for implementation status.

## Users

- **Primary users (equal priority):**
  - **Individual hosts & families** planning weddings, milestone celebrations, cultural/religious ceremonies, and private gatherings in Hyderabad.
  - **Professional event organizers & corporate teams** coordinating multi-day, institutional, or high-volume events.
- **Secondary users:**
  - **Service vendors & rental providers** onboarding and managing listings, quotes, and bookings (`/become-a-vendor`, `/dashboard/vendor`).
  - **Platform administrators** overseeing marketplace operations (`/dashboard/admin`).

## Product Purpose

UTSAVLY is an all-in-one event discovery, planning, and execution platform that replaces fragmented spreadsheets, phone calls, and disconnected vendor directories with a single celebration workspace. Success means a host or organizer can go from initial event idea to structured multi-ceremony plan, vendor comparison, multi-RFQ quoting, and booking coordination in one place.

## Positioning

Unlike static event directories that stop at vendor phone numbers, UTSAVLY combines **AI-assisted event planning**, **multi-ceremony parent/sub-event workspaces**, **side-by-side vendor comparison**, **multi-RFQ & custom quote builders**, and **rentals & urgent last-minute services** in a unified multi-role marketplace.

## Operating Context

- **Market:** Hyderabad-first launch covering 12 key Hyderabad localities (e.g., Banjara Hills, Jubilee Hills, Madhapur, Gachibowli, Secunderabad, Kondapur, Uppal, Kompally, LB Nagar, Shamshabad, Kukatpally, Film Nagar) with INR (`₹`) pricing.
- **Workflows:** Discovery (`/explore`, `/services`, `/rentals`, `/celebrities`, `/urgent`, `/events`), planning (`/ai-planner`, `/my-events`, `/workspace`, `/invitations`, `/inspiration`), comparison & quoting (`/compare`, multi-RFQ, custom quote builder), and role-specific dashboards (`/dashboard/customer`, `/dashboard/vendor`, `/dashboard/organizer`, `/dashboard/admin`).

## Capabilities and Constraints

- **Product stage:** Interactive frontend prototype using sample Hyderabad marketplace data (`src/data/seedState.ts`, `src/data/vendors.ts`), with a live local locality catalog and simulated business operations.
- **Confirmed capabilities:**
  - 8-branch event taxonomy (Weddings, Maternity/Newborn, Birthdays/Personal, Cultural/Religious, Family/Life-Stage, Social/Private, Educational/Institutional, Corporate/Public).
  - Multi-ceremony parent & sub-event workspace (`/my-events/:eventId`, `/workspace/:eventId`).
  - AI Event Planner (`/ai-planner`), Vendor Compare (`/compare`), Multi-RFQ & Custom Quote Builder modals, Invitations Hub (`/invitations`), and simulated Payment Gateway modal.
- **Constraints:**
  - Do not fabricate live backend persistence, real payment processing, or real vendor availability beyond the prototype's sample data.
  - Preserve existing routes, state (`AppContext`), and Hyderabad-first marketplace framing.

## Brand Commitments

- **Name:** UTSAVLY
- **Tagline:** _Every Celebration Begins With a Plan._
- **Contact & Identity:** `concierge@utsavly.in`, `+91 40 6819 4200` (Hyderabad).
- **Demo Notice:** `Interactive Prototype — Sample Hyderabad Marketplace Data`.

## Evidence on Hand

- `src/data/brand.ts` — Brand config, Hyderabad localities, and 8-branch event taxonomy.
- `src/data/vendors.ts`, `src/data/categories.ts`, `src/data/celebrities.ts`, `src/data/subEventTemplates.ts`, `src/data/aiPlanner.ts`, `src/data/community.ts`, `src/data/seedState.ts` — Sample marketplace data and templates.
- `src/App.tsx` — Full route map across discovery, planning, and 4 role dashboards.

## Product Principles

1. **Plan-first, not directory-first:** Every celebration starts with structured intent (ceremonies, timelines, budgets) before vendor outreach.
2. **Unified multi-ceremony coordination:** Support complex multi-day Indian celebrations (e.g., Haldi, Mehndi, Sangeet, Wedding, Reception) as connected sub-events.
3. **Transparent comparison & quoting:** Enable side-by-side vendor evaluation and structured multi-RFQ requests instead of opaque back-and-forth.
4. **Role clarity:** Serve hosts, organizers, vendors, and admins with dedicated workspaces without cluttering the core planning flow.

## Accessibility & Inclusion

- Respects `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">` in `src/App.tsx`.
- Light-mode high-contrast palette (`#2C161D` espresso text on `#FFF7F5` off-white background).
