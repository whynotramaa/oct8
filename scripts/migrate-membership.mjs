// One-off migration: add invite codes + project membership.
// Run with: node scripts/migrate-membership.mjs
import pg from "pg";
import { randomUUID } from "crypto";
import fs from "fs";

const env = fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const url = env.match(/DATABASE_URL=["']?([^"'\n]+)/)?.[1];
if (!url) throw new Error("DATABASE_URL not found in .env.local");

const pool = new pg.Pool({ connectionString: url });

// Readable, unambiguous invite codes (no 0/O/1/I).
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const code = () =>
  Array.from({ length: 8 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

async function main() {
  await pool.query(`alter table "project" add column if not exists "inviteCode" text`);
  await pool.query(
    `create unique index if not exists "project_inviteCode_key" on "project" ("inviteCode")`
  );

  await pool.query(`
    create table if not exists "project_member" (
      "id" text primary key,
      "projectId" text not null references "project"("id") on delete cascade,
      "userId" text not null,
      "role" text not null default 'editor',
      "createdAt" timestamptz not null default now(),
      unique ("projectId", "userId")
    )
  `);
  await pool.query(
    `create index if not exists "project_member_userId_idx" on "project_member" ("userId")`
  );

  // Backfill: every existing owner is a member with role 'owner'.
  await pool.query(`
    insert into "project_member" ("id", "projectId", "userId", "role")
    select $1 || "id", "id", "ownerId", 'owner' from "project"
    on conflict ("projectId", "userId") do nothing
  `, ["m-"]);

  // Backfill: give every project that lacks one a unique invite code.
  const { rows } = await pool.query(`select "id" from "project" where "inviteCode" is null`);
  for (const { id } of rows) {
    // Retry on the rare collision against the unique index.
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        await pool.query(`update "project" set "inviteCode" = $2 where "id" = $1`, [id, code()]);
        break;
      } catch (err) {
        if (attempt === 4) throw err;
      }
    }
  }

  const members = await pool.query(`select count(*)::int as n from "project_member"`);
  const coded = await pool.query(`select count(*)::int as n from "project" where "inviteCode" is not null`);
  console.log(`OK — memberships: ${members.rows[0].n}, projects with invite codes: ${coded.rows[0].n}`);
}

main()
  .then(() => pool.end())
  .catch((err) => {
    console.error(err);
    pool.end();
    process.exit(1);
  });
