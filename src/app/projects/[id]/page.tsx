import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getProjectForUser } from "@/lib/projects";
import { listMembers } from "@/lib/members";
import { Workspace } from "@/components/playground/workspace";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const { id } = await params;
  const project = await getProjectForUser(id, session.user.id);
  if (!project) notFound();

  const members = await listMembers(project.id);
  const displayName = session.user.name?.trim() || session.user.email.split("@")[0];

  return (
    <Workspace
      project={{
        id: project.id,
        name: project.name,
        description: project.description,
        visibility: project.visibility,
        doc: project.doc,
        graph: project.graph,
        role: project.role,
        inviteCode: project.inviteCode,
        members,
      }}
      me={{ id: session.user.id, name: displayName, image: session.user.image ?? null }}
    />
  );
}
