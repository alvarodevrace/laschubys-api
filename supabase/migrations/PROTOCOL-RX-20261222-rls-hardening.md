# Protocol RX — Migration `20261222000000_harden_rls_grants`

**Date:** 2026-12-22
**Actor:** KIMICO (orchestrator) + mechanical subagent (execution)
**Repository:** alvarodevrace/laschubys-api

## 1. DESIGN — what changes

- Closes the admin escalation path. The `profiles` UPDATE policy did not restrict columns, and the INSERT policy let a user create their own profile with `role='admin'`. `is_admin()` reads `profiles.role`, so either path grants admin.
- `comments` UPDATE was open to any authenticated user. It is restricted.
- The public `donations` policy exposed gateway references. It is restricted.
- `anon` and `authenticated` had ALL/TRUNCATE on every table. These grants are reduced to what each role needs.

## 2. PRE-MORTEM — 3 failure scenarios

1. **Some flow writes with the user token.** Discarded: the BFF uses `anon` only for reads in `content.controller` and `media-kit`, and the service role for everything else. The front does not call Supabase directly.
2. **Anon loses a read the BFF needs.** Mitigated by test T4 and the smoke test of the endpoints.
3. **`service_role` grants are lost.** Verified: they are not affected.

## 3. CONTRACT — how to verify success

- Transaction tests T1-T5, each wrapped in ROLLBACK:
  - T1/T2 (privilege escalation via profiles INSERT/UPDATE) → permission denied.
  - T3 (comments UPDATE by another user) → denied.
  - T4 (public reads) → same row counts as before.
  - T5 (donations as anon) → denied.
- Smoke test: content posts, categories, products, media-kit, donations/public and health all return 200.

## 4. APPLIED

- Applied 2026-12-22 in production.
- Rollback snapshot: `/root/laschubys-schema-pre-rls-20261222.sql` on the VPS.
