import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import { Pool } from "pg";

// Run only against a disposable local database and a build using that database.
// This creates synthetic accounts and exercises real Auth.js cookies/actions.
const origin = new URL(
  process.env.SECURITY_TEST_ORIGIN ?? "http://localhost:4774",
);
const dbUrl = new URL(process.env.SECURITY_TEST_DB_URL ?? "");
for (const url of [origin, dbUrl]) {
  assert(
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname),
    "Security checks require loopback hosts.",
  );
}
const db = new Pool({ connectionString: dbUrl.href });
const manifest = JSON.parse(
  await readFile(".next/server/server-reference-manifest.json", "utf8"),
);
const actions = new Map(
  Object.entries(manifest.node).map(([id, entry]) => [entry.exportedName, id]),
);
const suffix = randomUUID().replaceAll("-", "");
const privateWord = `auditprivate${suffix}`;
const ownWord = `auditown${suffix}`;
const ids = [`audit-admin-${suffix}`, `audit-player-${suffix}`];
const credentials = ids.map((id) => ({
  id,
  email: `${id}@example.test`,
  password: randomUUID(),
}));
let checks = 0;
function check(condition, message) {
  assert(condition, message);
  checks++;
}
async function request(path, cookie = "", options = {}) {
  const response = await fetch(new URL(path, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
    ...options,
    headers: { Cookie: cookie, ...options.headers },
  });
  return { response, body: await response.text() };
}
async function login(account) {
  const jar = new Map();
  const keep = (response) => {
    for (const raw of response.headers.getSetCookie()) {
      const cookie = raw.split(";")[0];
      jar.set(cookie.slice(0, cookie.indexOf("=")), cookie);
    }
  };
  const csrf = await fetch(new URL("/api/auth/csrf", origin));
  keep(csrf);
  const { csrfToken } = await csrf.json();
  const response = await fetch(
    new URL("/api/auth/callback/credentials", origin),
    {
      method: "POST",
      redirect: "manual",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Cookie: [...jar.values()].join("; "),
      },
      body: new URLSearchParams({
        csrfToken,
        email: account.email,
        password: account.password,
        callbackUrl: new URL("/admin", origin).href,
      }),
    },
  );
  check(response.status === 302, "Synthetic login must succeed.");
  keep(response);
  return [...jar.values()].join("; ");
}
async function action(
  name,
  args,
  cookie,
  path = name.startsWith("user") ? "/spielen/2024-12-01" : "/admin",
  requestOrigin = origin.origin,
) {
  assert(actions.has(name), `Missing built action: ${name}`);
  return request(path, cookie, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=UTF-8",
      "Next-Action": actions.get(name),
      Origin: requestOrigin,
    },
    body: JSON.stringify(args),
  });
}
function denied(result, message) {
  // Forwarded actions may use HTTP 200 while rejecting the action promise in
  // the Flight response. Assert the action-result error, not a page error.
  const actionRejected = /(?:^|\n)1:E\{/.test(result.body);
  check(result.response.status >= 400 || actionRejected, message);
  check(
    !result.body.includes(privateWord),
    `${message}: no private data in response`,
  );
}
try {
  for (const name of [
    "getSessionData",
    "adminGetWordVotes",
    "adminGetDictionaryPage",
    "hashPassword",
  ]) {
    check(!actions.has(name), `${name} must not be a public action.`);
  }
  const passwordHashes = [];
  for (const [index, account] of credentials.entries()) {
    const hash = await bcrypt.hash(account.password, 4);
    passwordHashes.push(hash);
    await db.query(
      "insert into users(id, name, email, password, is_admin) values($1,$2,$3,$4,$5)",
      [account.id, account.id, account.email, hash, index === 0],
    );
  }
  await db.query(
    "insert into word_votes(user_id, word, vote) values($1,$2,1),($3,$4,1)",
    [ids[0], privateWord, ids[1], ownWord],
  );
  const admin = await login(credentials[0]);
  const player = await login(credentials[1]);
  const control = await request("/admin", admin);
  check(
    control.response.status === 200 && control.body.includes(privateWord),
    "Admin control must see fixture data.",
  );
  const cacheControl = control.response.headers.get("cache-control") ?? "";
  check(
    cacheControl.includes("private") && cacheControl.includes("no-store"),
    "Admin responses must not be publicly cached.",
  );
  for (const cookie of ["", player]) {
    for (const path of ["/admin", "/admin/dictionary"]) {
      for (const headers of [
        {},
        { RSC: "1", "Next-Router-Prefetch": "1" },
        {
          "x-middleware-subrequest":
            "middleware:middleware:middleware:middleware:middleware",
        },
      ]) {
        const result = await request(path, cookie, { headers });
        check(
          !result.body.includes(privateWord) &&
            !result.body.includes("Create Amendment") &&
            !result.body.includes("matching words"),
          `Blocked HTML/RSC/prefetch access: ${path}`,
        );
        check(
          result.response.status >= 300 ||
            result.body.includes("NEXT_REDIRECT"),
          `Unauthorized route must not render normally: ${path}`,
        );
      }
    }
    for (const path of ["/admin", "/"]) {
      denied(
        await action(
          "adminCreateDictionaryAmendment",
          [[privateWord], [], "manual_action"],
          cookie,
          path,
        ),
        "Direct admin mutation must reject unauthorized requests.",
      );
    }
  }
  const ownVotes = await action("userGetWordVotes", [], player);
  check(
    ownVotes.response.status === 200 &&
      ownVotes.body.includes(ownWord) &&
      !ownVotes.body.includes(privateWord),
    "A player can only read their own votes.",
  );
  denied(
    await action("userAddWordVotes", [[ownWord], -1], ""),
    "Anonymous vote writes must be rejected.",
  );
  denied(
    await action("userAddWordVotes", [[ownWord], 2147483647], player),
    "Arbitrary vote weights must be rejected.",
  );
  denied(
    await action(
      "adminCreateDictionaryAmendment",
      [[privateWord], [], "manual_action"],
      admin,
      "/admin",
      "https://attacker.example",
    ),
    "Cross-origin admin mutation must be rejected.",
  );
  const before = await db.query(
    "select count(*)::int as count from dictionary_amendments where words_to_add::text like $1 or words_to_remove::text like $1",
    [`%${suffix}%`],
  );
  check(
    before.rows[0].count === 0,
    "Rejected calls must not create amendments.",
  );
  const voteWrite = await action(
    "userAddWordVotes",
    [[privateWord], -1],
    player,
  );
  check(
    voteWrite.response.status === 200,
    "Authenticated vote writes remain available.",
  );
  const votes = await db.query(
    "select user_id, vote from word_votes where word=$1 order by user_id",
    [privateWord],
  );
  check(
    votes.rows.find((row) => row.user_id === ids[0])?.vote === 1 &&
      votes.rows.find((row) => row.user_id === ids[1])?.vote === -1,
    "A player's vote must not overwrite an admin's vote.",
  );
  await action("userDeleteWordVote", [privateWord], player);
  const remaining = await db.query(
    "select user_id from word_votes where word=$1",
    [privateWord],
  );
  check(
    remaining.rows.length === 1 && remaining.rows[0].user_id === ids[0],
    "A player cannot delete another user's vote.",
  );
  for (const cookie of ["", player, admin]) {
    const session = await request("/api/auth/session", cookie);
    check(
      !session.body.includes('"password"') &&
        !session.body.includes('"isAdmin"') &&
        !passwordHashes.some((hash) => session.body.includes(hash)),
      "Auth.js session response must not expose hashes or privileged fields.",
    );
  }
  await db.query("update users set is_admin=false where id=$1", [ids[0]]);
  const revoked = await request("/admin", admin);
  check(
    !revoked.body.includes(privateWord) &&
      !revoked.body.includes("Create Amendment"),
    "Role revocation must apply to an existing session.",
  );
  denied(
    await action(
      "adminCreateDictionaryAmendment",
      [[privateWord], [], "manual_action"],
      admin,
    ),
    "Revoked admins cannot mutate data.",
  );
  await db.query("update users set is_admin=true where id=$1", [ids[0]]);
  const created = await action(
    "adminCreateDictionaryAmendment",
    [[privateWord], [], "manual_action"],
    admin,
  );
  check(
    created.response.status === 200,
    "Authorized admin mutations remain available.",
  );
  const amendment = await db.query(
    "select id from dictionary_amendments where words_to_add::text like $1",
    [`%${suffix}%`],
  );
  check(
    amendment.rows.length === 1,
    "Authorized action must create exactly one amendment.",
  );
  await db.query("delete from users where id=$1", [ids[0]]);
  const deletedAdmin = await request("/admin/dictionary", admin);
  check(
    !deletedAdmin.body.includes("matching words"),
    "Deleted admin accounts lose dictionary access with their existing cookie.",
  );
  denied(
    await action(
      "adminCreateDictionaryAmendment",
      [[privateWord], [], "manual_action"],
      admin,
    ),
    "Deleted admin accounts cannot mutate data.",
  );
  const replacementId = `audit-replacement-${suffix}`;
  ids.push(replacementId);
  await db.query(
    "insert into users(id, name, email, password, is_admin) values($1,$2,$3,$4,true)",
    [replacementId, replacementId, credentials[0].email, passwordHashes[0]],
  );
  const reusedEmail = await request("/admin", admin);
  check(
    !reusedEmail.body.includes("Create Amendment"),
    "An old cookie cannot inherit a replacement account with the same email.",
  );
  denied(
    await action(
      "adminCreateDictionaryAmendment",
      [[privateWord], [], "manual_action"],
      admin,
    ),
    "Email reuse must not restore a deleted admin's privileges.",
  );
  for (const path of [
    "/.env",
    "/package.json",
    "/src/server/api/session.ts",
    "/scripts/data/words.txt",
    "/.next/server/server-reference-manifest.json",
    "/_next/server/server-reference-manifest.json",
    "/_next/server/app/admin/page.js",
    "/api/admin",
    "/api/admin/dictionary",
  ]) {
    const result = await request(path);
    check(
      result.response.status === 404,
      `Private file/nonexistent API must not be served: ${path}`,
    );
  }
  // Static UI code is public by design. Check its contents rather than treating
  // knowledge of a chunk URL or an action identifier as authorization.
  const chunks = (await readdir(".next/static/chunks")).filter((file) =>
    file.endsWith(".js"),
  );
  for (const chunk of chunks) {
    const result = await request(`/_next/static/chunks/${chunk}`);
    check(
      result.response.status === 200,
      "Public client chunk must be readable for this control.",
    );
    check(
      ![
        privateWord,
        ...credentials.map((account) => account.password),
        ...passwordHashes,
      ].some((value) => result.body.includes(value)),
      "Client code must not contain account data or password hashes.",
    );
    check(
      !result.body.includes("json_array_elements_text") &&
        !result.body.includes("DATABASE_URL="),
      "Client code must not contain admin SQL or server credentials.",
    );
    const sourceMap = await request(`/_next/static/chunks/${chunk}.map`);
    check(
      sourceMap.response.status === 404,
      "Browser source maps must not be published.",
    );
  }
  console.log(
    JSON.stringify(
      {
        passed: checks,
        anonymousAndNormalUsers: "blocked",
        adminControl: "allowed",
        revokedRole: "blocked",
        publicClientChunksChecked: chunks.length,
        database: "local synthetic fixtures",
      },
      null,
      2,
    ),
  );
} finally {
  await db.query(
    "delete from dictionary_amendments where words_to_add::text like $1 or words_to_remove::text like $1",
    [`%${suffix}%`],
  );
  await db.query("delete from users where id=any($1::text[])", [ids]);
  await db.end();
}
