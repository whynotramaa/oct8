import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { regenerateInviteCode } from "@/lib/members";

type Ctx = { params: Promise<{ id: string }> };

// Rotate the project's invite code (owner only). Any previously shared code stops working.
export async function POST(_req: Request, ctx: Ctx) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const code = await regenerateInviteCode(id, session.user.id);
  if (!code) {
    return NextResponse.json({ error: "Only the project owner can reset the invite code." }, { status: 403 });
  }
  return NextResponse.json({ inviteCode: code });
}
