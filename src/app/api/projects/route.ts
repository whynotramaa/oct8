import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createProject, listProjects, type Visibility } from "@/lib/projects";

const VISIBILITIES: Visibility[] = ["private", "invite-only", "public"];

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await listProjects(session.user.id));
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const visibility = VISIBILITIES.includes(body?.visibility) ? (body.visibility as Visibility) : null;

  if (!name || name.length > 80) {
    return NextResponse.json({ error: "Project name is required (max 80 chars)." }, { status: 400 });
  }
  if (!visibility) {
    return NextResponse.json({ error: "Pick a visibility." }, { status: 400 });
  }

  const project = await createProject({ ownerId: session.user.id, name, description, visibility });
  return NextResponse.json(project, { status: 201 });
}
