import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { joinByInviteCode } from "@/lib/members";

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const code = typeof body?.code === "string" ? body.code : "";
  if (!code.trim()) {
    return NextResponse.json({ error: "Enter an invite code." }, { status: 400 });
  }

  const result = await joinByInviteCode(code, session.user.id);
  if (!result.ok) {
    return NextResponse.json({ error: "That invite code doesn't match any project." }, { status: 404 });
  }
  return NextResponse.json({
    projectId: result.projectId,
    projectName: result.projectName,
    alreadyMember: result.alreadyMember,
  });
}
