import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { OtpSignIn } from "@/components/auth/otp-sign-in";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  // Only honor same-origin relative paths, never an absolute/external URL.
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect(safeNext);
  return <OtpSignIn next={safeNext} />;
}
