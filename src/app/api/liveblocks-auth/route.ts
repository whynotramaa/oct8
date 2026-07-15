import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getMembership } from "@/lib/members";
import { liveblocks, projectIdFromRoom } from "@/lib/liveblocks-server";

// A stable per-user color for cursors/avatars, derived from the user id.
const COLORS = ["#e63946", "#f4a261", "#2a9d8f", "#457b9d", "#9b5de5", "#f15bb5", "#00bbf9", "#fb8500"];
function colorFor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return COLORS[h % COLORS.length];
}

export async function POST(req: Request) {
  if (!liveblocks) {
    return NextResponse.json({ error: "Realtime is not configured." }, { status: 501 });
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const room = typeof body?.room === "string" ? body.room : "";
  const projectId = projectIdFromRoom(room);
  if (!projectId) return NextResponse.json({ error: "Unknown room" }, { status: 400 });

  // Only project members may enter the room.
  const membership = await getMembership(projectId, session.user.id);
  if (!membership) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { user } = session;
  const lbSession = liveblocks.prepareSession(user.id, {
    userInfo: {
      name: user.name?.trim() || user.email.split("@")[0],
      color: colorFor(user.id),
      avatar: user.image ?? undefined,
    },
  });
  // Core-first: every member gets full read/write access to the room.
  lbSession.allow(room, lbSession.FULL_ACCESS);

  const { status, body: authBody } = await lbSession.authorize();
  return new NextResponse(authBody, { status });
}
