# Decisions and constraints

- One API and shared contracts keep web and Expo behavior aligned. Enforce prices, authorization and reservation conflicts server-side. Independent client policy would allow inconsistent results (AGENTS.md, `de44850`, `5d6033f`).
- Use synthetic nonfinancial rehearsal while business rules await owners. Payment, deposits, refunds and payout implementation explicitly paused. Existing UI affordances confer no authorization.
- Development SQLite supports isolated rehearsal. PostgreSQL migration 0002 stores account data, receipts and occupancy with a composite uniqueness constraint. Client availability alone cannot prevent concurrent claims. See apps/api/migrations/versions and tools/rehearse_postgres.py.
- Preserve both source lines after the upstream UI import. Replacing either wholesale risks losing functionality. The restore still requires comparison. No merge strategy approved here.
- Handoff choice: omit disabled remote MCP entries to prevent accidental activation. Retain local skills and hooks unchanged. Archive only selected reviewed transcript excerpts outside active memory.

These are constraints and engineering rationale. No record establishes every historical alternative considered.
