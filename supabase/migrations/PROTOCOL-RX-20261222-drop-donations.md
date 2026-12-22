# Protocol RX — Migration `20261222010000_drop_donations`

**Date:** 2026-12-22
**Actor:** KIMICO (orchestrator) + mechanical subagent (execution)
**Repository:** alvarodevrace/laschubys-api

## 1. DESIGN — what changes

- The "Invítame un Churu" donations feature is discontinued; its frontend (invitame.laschubys.com) was decommissioned. The `donations` module, PayPal gateway and related config are removed from the BFF.
- `DROP TABLE IF EXISTS laschubys.donations;` removes the table together with its dependent objects: primary key, unique constraint on `gateway_ref`, CHECK constraints, indexes (`idx_donations_public_wall`, `idx_donations_gateway_order_id`), trigger `trg_lch_donations_updated_at`, and grants.
- The table holds 16 sandbox rows: none completed, last one 2026-09-09. An encrypted export was taken before the drop.
- No donations-only functions, sequences or types exist: the trigger reuses the shared `laschubys.update_updated_at_column()`, which other tables use, and the id default is `gen_random_uuid()`.

## 2. PRE-MORTEM — 3 failure scenarios

1. **Something still reads the table.** Mitigation: the code that referenced it is removed in the same change; deploy the code first, then run the migration. `git grep` on `donation` returns nothing in `src/`.
2. **An old container is still running during the drop.** It would return 500 on `/api/donations*`. Mitigation: confirm the new container is serving before applying the migration; the old endpoints are not called by any live frontend.
3. **The export is not restorable.** Mitigation: the encrypted export is restore-tested into a scratch database before the drop is applied.

## 3. CONTRACT — how to verify success

- `to_regclass('laschubys.donations')` returns NULL.
- `/api/donations*` endpoints return 404.
- `GET /api/health` returns 200.
- `bun run typecheck`, `bun run build` and `bun run test` pass.
