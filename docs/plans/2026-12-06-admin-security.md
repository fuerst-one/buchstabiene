# Admin access-control audit and hardening

Scope: admin HTML/RSC routes, callable server actions, account identity and authorization, user-owned vote operations, and private-file downloads. This is the third task, after dependency commit `93e3871` and admin restructuring commit `c35390f`.

## Findings and changes

1. **Internal session data was exposed as an HTTP action.** The previous `"use server"` session helper was registered in the production action manifest and returned the complete database user record. A real request using a synthetic normal-user cookie returned HTTP 200 with that user's password hash and database timestamps. The helper is now `server-only`, absent from the action manifest, and returns an explicit safe DTO backed by a column allowlist. The old action was retested after the fix and returned no private data.
2. **Sessions were resolved by mutable email.** A deleted account's existing cookie could otherwise match a replacement account reusing that email. Auth.js now derives session user ID exclusively from the signed JWT subject, and account/role lookups use the database primary key. Missing subjects fail closed. Existing credentials JWTs already carry that subject; posted credentials cannot choose it.
3. **Server-only admin reads no longer create public actions.** Vote and dictionary reads are server-only functions. They retain their own fresh database-backed admin guards. Authorization is enforced at the data/mutation boundary and does not depend on navigation visibility, a layout, middleware, or opaque action IDs.
4. **Mutation inputs are validated on the server after authorization.** Word batches are bounded to 1,000 entries, words are trimmed/lowercased/deduplicated and limited to 64 characters, vote weights are restricted to -1 or +1, and amendments reject invalid reasons, empty requests, and conflicting additions/removals. User IDs continue to come exclusively from the authenticated account.
5. Auth, credential checking, session/guard code, and private admin readers have `server-only` import boundaries. Session types expose only required fields. The password-hashing helper is private to signup.

The only custom API route is Auth.js's catch-all handler. Signup writes an explicit field allowlist, so posted admin flags do not grant privileges. Private admin responses use private/no-store caching. Source maps and server manifests are not served.

## Verification

- 106 tests across 33 files pass, including the real Auth.js cookie flow, safe session projection, immutable account identity, forged signup/admin fields, anonymous/normal/deleted-account authorization, immediate role revocation, and mutation validation.
- Full lint, TypeScript, production build, formatting, and diff checks pass. The pre-existing tsconfig.json edit remains outside this commit.
- `scripts/checkAdminSecurity.mjs` passed 166 assertions against the actual production build with a disposable local PostgreSQL database and synthetic accounts. The script refuses remote hosts and removes its generated accounts/amendments afterward.
- HTTP checks cover anonymous and normal-user admin HTML, RSC/prefetch requests and middleware-header tricks; direct admin action POSTs to admin and public routes; cross-origin rejection; ownership of vote reads/writes/deletes; safe Auth.js session responses; revoked/deleted admins and reuse of a deleted admin's email; and a successful authorized admin control.
- Private source, environment files, server manifests, nonexistent admin APIs, and browser source maps returned 404. All 23 public client JavaScript chunks were checked for synthetic account data/hashes and admin SQL.
- Independent reviews covered security, logic, and code quality, including the immutable identity change; no unresolved actionable findings remained.

To rerun the HTTP audit, initialize a **disposable local database** with `drizzle/0000_baseline.sql`, build the app, and start that build against the same database with a local Auth.js URL/secret. Then run:

```sh
SECURITY_TEST_DB_URL=postgres://USER@127.0.0.1:PORT/DATABASE \
SECURITY_TEST_ORIGIN=http://localhost:4774 \
node scripts/checkAdminSecurity.mjs
```

## Download boundary and deployment

Browser UI JavaScript remains publicly downloadable by design. Its availability or an exposed action identifier does not grant authorization. Private admin data, database queries, password hashes, and server source are protected separately; browser code is not treated as a secret.

Checks were local. No production host/proxy audit, push, deployment, or database migration was performed.
