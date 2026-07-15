import { randomUUID } from "crypto";
import { db } from "@/lib/db";

export type Visibility = "private" | "invite-only" | "public";
export type MemberRole = "owner" | "editor" | "viewer";

export type Project = {
  id: string;
  name: string;
  description: string;
  visibility: Visibility;
  ownerId: string;
  iconUrl: string | null;
  inviteCode: string | null;
  doc: unknown | null;
  graph: unknown | null;
  createdAt: string;
  updatedAt: string;
};

/** A project as seen by a member, tagged with that member's role. */
export type MemberProject = Project & { role: MemberRole };

const COLUMNS = `"id", "name", "description", "visibility", "ownerId", "iconUrl", "inviteCode", "doc", "graph", "createdAt", "updatedAt"`;
const P = COLUMNS.split(", ").map((c) => `p.${c}`).join(", ");

export const FALLBACK_PROJECT_ICON = "https://svgl.app/library/hotmart.svg";

// Readable, unambiguous invite codes (no 0/O/1/I).
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function generateInviteCode(length = 8): string {
  return Array.from(
    { length },
    () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
  ).join("");
}

/** Find a brand icon on svgl.app matching the project title; fall back to the Hotmart mark. */
export async function resolveProjectIcon(name: string): Promise<string> {
  const words = [name, ...name.split(/[^a-zA-Z0-9]+/)].filter((w) => w.length > 2);
  for (const word of words) {
    try {
      const res = await fetch(`https://api.svgl.app?search=${encodeURIComponent(word)}`, {
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) continue;
      // Prefer an exact title match, then a title starting with the word, then the first hit.
      const lower = word.toLowerCase();
      const best =
        data.find((d) => d?.title?.toLowerCase() === lower) ??
        data.find((d) => d?.title?.toLowerCase().startsWith(lower)) ??
        data[0];
      const route = best?.route;
      const url = typeof route === "string" ? route : route?.light;
      if (typeof url === "string") return url;
    } catch {
      // svgl unreachable — keep trying the next word, then fall back
    }
  }
  return FALLBACK_PROJECT_ICON;
}

export async function createProject(input: {
  ownerId: string;
  name: string;
  description: string;
  visibility: Visibility;
}): Promise<Project> {
  const iconUrl = await resolveProjectIcon(input.name);
  const client = await db.connect();
  try {
    await client.query("begin");
    // Retry a couple of times in the astronomically-unlikely event of a code collision.
    let project: Project | null = null;
    for (let attempt = 0; attempt < 5 && !project; attempt++) {
      try {
        const { rows } = await client.query(
          `insert into "project" ("id", "name", "description", "visibility", "ownerId", "iconUrl", "inviteCode")
           values ($1, $2, $3, $4, $5, $6, $7) returning ${COLUMNS}`,
          [randomUUID(), input.name, input.description, input.visibility, input.ownerId, iconUrl, generateInviteCode()]
        );
        project = rows[0];
      } catch (err: unknown) {
        // 23505 = unique_violation on inviteCode — regenerate and retry.
        if ((err as { code?: string })?.code === "23505" && attempt < 4) continue;
        throw err;
      }
    }
    // The creator is the owner-role member.
    await client.query(
      `insert into "project_member" ("id", "projectId", "userId", "role")
       values ($1, $2, $3, 'owner')
       on conflict ("projectId", "userId") do nothing`,
      [randomUUID(), project!.id, input.ownerId]
    );
    await client.query("commit");
    return project!;
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
}

/** Every project the user can open — owned or joined — newest activity first. */
export async function listProjects(userId: string): Promise<MemberProject[]> {
  const { rows } = await db.query(
    `select ${P}, m."role"
       from "project_member" m
       join "project" p on p."id" = m."projectId"
      where m."userId" = $1
      order by p."updatedAt" desc`,
    [userId]
  );
  return rows;
}

/** Load a project only if the user is a member (owner/editor/viewer), with their role. */
export async function getProjectForUser(id: string, userId: string): Promise<MemberProject | null> {
  const { rows } = await db.query(
    `select ${P}, m."role"
       from "project" p
       join "project_member" m on m."projectId" = p."id" and m."userId" = $2
      where p."id" = $1`,
    [id, userId]
  );
  return rows[0] ?? null;
}

/** Persist project fields. Any member may save (role granularity comes later). */
export async function saveProject(
  id: string,
  userId: string,
  patch: { doc?: unknown; graph?: unknown; name?: string; description?: string }
): Promise<boolean> {
  const sets: string[] = [`"updatedAt" = now()`];
  const values: unknown[] = [id, userId];
  let i = 3;
  if (patch.doc !== undefined) { sets.push(`"doc" = $${i++}`); values.push(JSON.stringify(patch.doc)); }
  if (patch.graph !== undefined) { sets.push(`"graph" = $${i++}`); values.push(JSON.stringify(patch.graph)); }
  if (patch.name !== undefined) { sets.push(`"name" = $${i++}`); values.push(patch.name); }
  if (patch.description !== undefined) { sets.push(`"description" = $${i++}`); values.push(patch.description); }
  const res = await db.query(
    `update "project" set ${sets.join(", ")}
      where "id" = $1
        and exists (select 1 from "project_member" m where m."projectId" = "project"."id" and m."userId" = $2)`,
    values
  );
  return (res.rowCount ?? 0) > 0;
}
