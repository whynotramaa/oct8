import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { joinByInviteCode } from "@/lib/members";

// Deep-link target for shared invite links: /join/<CODE>
export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect(`/sign-in?next=${encodeURIComponent(`/join/${code}`)}`);
  }

  const result = await joinByInviteCode(code, session.user.id);
  if (!result.ok) {
    redirect("/dashboard?join=invalid");
  }
  redirect(`/projects/${result.projectId}`);
}
