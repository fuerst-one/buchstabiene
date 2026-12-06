# Admin restructuring

Approved direction: open `/admin` to word review, with the dictionary on a separate route.

## Structure and behavior

- `/admin`: review suggestions and downvotes, search each list, select across pages, and create an amendment. Lists render 50 entries per page. Vote aggregation happens on the server in a single pass.
- `/admin/dictionary`: search the current game dictionary, filter pangrams or other words, and browse 100 words per page. Filters and page are carried in the URL. Selection is explicitly scoped to the current page; adding downvotes hands the words to the review workflow.
- Shared navigation disables prefetching so opening word review does not trigger a dictionary scan.
- Existing Button, Input, Checkbox, Label, and WordVoteDialog components are reused.
- Actions block empty and repeated submissions, preserve selections after errors, and show save feedback. Admin layout invalidation refreshes both routes after votes or amendments change.
- Creating an amendment retains the existing queued workflow; it does not apply the amendment to games immediately.

## Dictionary performance

The former entry point loaded every game, flattened every word list, and serialized the entire dictionary into a client component. Word review now has no dictionary dependency.

Dictionary reads select distinct words in PostgreSQL. One shared word list is cached per server process for 60 seconds, with concurrent reads deduplicated and failures retried. Authorization and downvotes are never cached. The short TTL accommodates the separate game-update script; a server restart clears the cache. Filtering and pagination happen on the server before client serialization. No schema migration is required.

A temporary PostgreSQL 16 instance validated the actual SQL using 1,000 synthetic games with 999,003 word entries:

| Query          |   Returned JSON | Local cold query time |
| -------------- | --------------: | --------------------: |
| All game rows  | 9,985,025 bytes |                 77 ms |
| Distinct words |    18,945 bytes |                243 ms |

This demonstrates reduced transfer size, not a production latency improvement. Cold distinct queries still scan game word lists. The cache avoids that scan on repeated requests within a process; client payloads contain at most 100 words.

## Validation

- 91 tests pass across 30 test files, including dictionary filters, pagination boundaries, admin authorization before reads, cache expiry/concurrency/failure retry, selection persistence, route separation, and mutation feedback.
- Full ESLint, TypeScript, production build, Prettier, and `git diff --check` pass after refreshing the dependencies.
- The dependency-only commit is `93e3871`. An archived pre-admin HEAD also passed all 72 of its tests against the updated dependencies. Updates stay within current major versions.
- Code reviews covered bugs, code quality, security, and UI. Narrow-screen pagination and sticky selection-preview findings were fixed.
- Browser checks used the actual production build, an isolated PostgreSQL 16 instance, and a synthetic admin account. Verified login, word review, dictionary search, dictionary pagination with exactly 100 rendered words, adding a downvote and seeing it in review, and creating an amendment. The resulting database record had the selected word in words_to_remove and applied_at remained null, as expected for the queued workflow.
- At 375px viewport width, both admin routes had document width 375px. Review pagination was exercised with 60 synthetic suggestions. Screenshots were inspected, and the fresh browser error log was empty.
- The configured database refused connections. No production query timings or production admin behavior were verified.

No deployment or database migration was performed. The pre-existing tsconfig.json change is outside this task and is preserved.
