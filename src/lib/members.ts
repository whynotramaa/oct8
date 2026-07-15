import { randomUUID } from "crypto";
import { db } from "@/lib/db";
import { generateInviteCode, type MemberRole } from "@/lib/projects";

export type Membership = { projectId: string; userId: string; role: MemberRole };

export type MemberSummary = {
  userId: string;
  role: MemberRole;
  name: string | null;
  email: string | null;
  image: string | null;
};

/** The user's role in a project, or null if they are not a member. */
export async function getMembership(projectId: string, userId: string): Promise<Membership | null> {
  const { rows } = await db.query(
    `select "projectId", "userId", "role" from "project_member" where "projectId" = $1 and "userId" = $2`,
    [projectId, userId]
  );
  return rows[0] ?? null;
}

export type JoinResult =
  | { ok: true; projectId: string; projectName: string; alreadyMember: boolean }
  | { ok: false; reason: "not-found" };

/** Redeem an invite code: adds the user as an editor (idempotent). */
export async function joinByInviteCode(code: string, userId: string): Promise<JoinResult> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { ok: false, reason: "not-found" };

  const { rows } = await db.query(
    `select "id", "name" from "project" where "inviteCode" = $1`,
    [normalized]
  );
  const project = rows[0];
  if (!project) return { ok: false, reason: "not-found" };

  const existing = await getMembership(project.id, userId);
  if (existing) {
    return { ok: true, projectId: project.id, projectName: project.name, alreadyMember: true };
  }

  await db.query(
    `insert into "project_member" ("id", "projectId", "userId", "role")
     values ($1, $2, $3, 'editor')
     on conflict ("projectId", "userId") do nothing`,
    [randomUUID(), project.id, userId]
  );
  return { ok: true, projectId: project.id, projectName: project.name, alreadyMember: false };
}

/** Rotate a project's invite code. Only the owner may do this. */
export async function regenerateInviteCode(projectId: string, userId: string): Promise<string | null> {
  const membership = await getMembership(projectId, userId);
  if (membership?.role !== "owner") return null;

  for (let attempt = 0; attempt < 5; attempt++) {
    const next = generateInviteCode();
    try {
      const res = await db.query(
        `update "project" set "inviteCode" = $2 where "id" = $1`,
        [projectId, next]
      );
      if ((res.rowCount ?? 0) > 0) return next;
      return null;
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "23505" && attempt < 4) continue;
      throw err;
    }
  }
  return null;
}

/** Everyone with access to a project, joined with their user profile for avatars. */
export async function listMembers(projectId: string): Promise<MemberSummary[]> {
  const { rows } = await db.query(
    `select m."userId", m."role", u."name", u."email", u."image"
       from "project_member" m
       left join "user" u on u."id" = m."userId"
      where m."projectId" = $1
      order by case m."role" when 'owner' then 0 when 'editor' then 1 else 2 end, m."createdAt"`,
    [projectId]
  );
  return rows;
}
