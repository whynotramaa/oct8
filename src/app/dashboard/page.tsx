import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { FALLBACK_PROJECT_ICON, listProjects } from "@/lib/projects";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { NewProjectButton } from "@/components/projects/new-project-button";
import { JoinProjectButton } from "@/components/projects/join-project-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const { user } = session;
  const projects = await listProjects(user.id);
  const displayName = user.name?.trim() || user.email.split("@")[0];
  const firstName = displayName.split(" ")[0];

  return (
    <main className="min-h-screen bg-[var(--oct8-page)]">
      <header className="border-b border-[var(--oct8-border)] bg-[var(--oct8-surface)]/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5 font-semibold">
            <span className="grid size-8 place-items-center rounded-lg bg-[var(--oct8-ink)] text-sm font-bold text-[var(--oct8-page)]">8</span>
            Oct8
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{displayName}</p>
              <p className="text-xs text-[var(--oct8-muted)]">{user.email}</p>
            </div>
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-14 lg:px-10">
        <p className="text-sm font-semibold text-[var(--oct8-indigo)]">Your design studio</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Good to see you, {firstName}.</h1>
        <p className="mt-3 text-[var(--oct8-muted)]">Pick up a design where you left off, or start a new one.</p>

        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Your projects</h2>
            {projects.length > 0 && (
              <div className="flex items-center gap-2.5">
                <JoinProjectButton />
                <NewProjectButton variant="ghost" />
              </div>
            )}
          </div>
          {projects.length === 0 ? (
            <div className="mt-4 rounded-[20px] border border-dashed border-[var(--oct8-border-strong)] bg-[var(--oct8-surface)] px-6 py-14 text-center">
              <p className="font-semibold">Start your first system design.</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[var(--oct8-muted)]">
                Capture requirements, then build the architecture on an interactive canvas.
              </p>
              <div className="mt-7 flex justify-center gap-3">
                <NewProjectButton />
                <JoinProjectButton />
              </div>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="group rounded-[20px] border border-[var(--oct8-border)] bg-[var(--oct8-surface)] p-6 transition hover:-translate-y-0.5 hover:border-[var(--oct8-border-strong)] hover:bg-[var(--oct8-surface-subtle)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center overflow-hidden rounded-xl border border-[var(--oct8-border)] bg-[var(--oct8-surface)] p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.iconUrl ?? FALLBACK_PROJECT_ICON} alt="" className="size-full object-contain" />
                    </span>
                    <div className="flex items-center gap-1.5">
                      {p.role !== "owner" && (
                        <span className="rounded-lg bg-[var(--oct8-indigo-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--oct8-indigo)]">
                          Joined
                        </span>
                      )}
                      <VisibilityChip visibility={p.visibility} />
                    </div>
                  </div>
                  <p className="mt-4 font-semibold text-[var(--oct8-ink)] transition group-hover:text-[var(--oct8-indigo)]">{p.name}</p>
                  <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-[var(--oct8-muted)]">
                    {p.description || "No description yet."}
                  </p>
                  <p className="mt-4 text-xs text-[var(--oct8-muted)]">
                    Updated {new Date(p.updatedAt).toLocaleDateString("en-US", { day: "numeric", month: "short" })}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function VisibilityChip({ visibility }: { visibility: string }) {
  const styles: Record<string, string> = {
    private: "bg-[var(--oct8-canvas)] text-[var(--oct8-muted)]",
    "invite-only": "bg-[var(--oct8-warning-soft)] text-[var(--oct8-warning)]",
    public: "bg-[var(--oct8-success-soft)] text-[var(--oct8-success)]",
  };
  return (
    <span className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize ${styles[visibility] ?? styles.private}`}>
      {visibility}
    </span>
  );
}
