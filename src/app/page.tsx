import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  const signedIn = Boolean(session);
  const cta = signedIn ? "/dashboard" : "/sign-in";

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--oct8-page)]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-9 place-items-center rounded-xl bg-[var(--oct8-ink)] text-lg font-bold text-[var(--oct8-page)]">8</span>
          <span className="text-lg">Oct8</span>
        </Link>
        <div className="hidden items-center gap-7 text-sm font-medium text-[var(--oct8-muted)] md:flex">
          <a href="#how-it-works" className="transition hover:text-[var(--oct8-ink)]">How it works</a>
          <a href="#practice" className="transition hover:text-[var(--oct8-ink)]">Practice</a>
          <a href="#community" className="transition hover:text-[var(--oct8-ink)]">Community</a>
        </div>
        <div className="flex items-center gap-3 text-sm font-semibold">
          <ThemeToggle />
          {!signedIn && (
            <Link href="/sign-in" className="hidden rounded-xl px-4 py-2.5 transition hover:bg-[var(--oct8-ink)]/5 sm:block">Sign in</Link>
          )}
          <Link href={cta} className="rounded-xl bg-[var(--oct8-indigo)] px-4 py-2.5 text-white transition hover:bg-[var(--oct8-indigo-hover)]">
            {signedIn ? "Open dashboard" : "Start designing"}
          </Link>
        </div>
      </nav>

      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-16 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="absolute right-[-14rem] top-8 -z-0 size-[34rem] rounded-full bg-[var(--oct8-indigo-soft)] blur-3xl" />
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[var(--oct8-border)] bg-[var(--oct8-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--oct8-text)]">
            <span className="size-2 rounded-full bg-[var(--oct8-success)]" />
            System design, with evidence
          </div>
          <h1 className="text-5xl font-bold tracking-[-0.055em] text-[var(--oct8-ink)] sm:text-6xl lg:text-7xl">Design. Defend.<br /><span className="text-[var(--oct8-indigo)]">Scale.</span></h1>
          <p className="mx-auto mt-7 max-w-xl text-lg leading-8 text-[var(--oct8-muted)]">A calm studio for engineers to build system designs, test their resilience, and explain the decisions that matter.</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={cta} className="rounded-xl bg-[var(--oct8-indigo)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--oct8-indigo-hover)]">Start a challenge <span aria-hidden>→</span></Link>
            <a href="#how-it-works" className="rounded-xl border border-[var(--oct8-border)] bg-[var(--oct8-surface)] px-5 py-3.5 text-sm font-semibold text-[var(--oct8-ink)] transition hover:bg-[var(--oct8-canvas)]">See the workflow</a>
          </div>
        </div>

        <div className="relative z-10 mx-auto mt-16 max-w-5xl rounded-[28px] border border-[var(--oct8-border)] bg-[var(--oct8-surface)] p-3">
          <div className="dot-grid min-h-[360px] overflow-hidden rounded-[20px] border border-[var(--oct8-border)] bg-[var(--oct8-canvas)] p-5 sm:p-8">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-[var(--oct8-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--oct8-success)]">● Saved just now</span>
              <span className="rounded-lg bg-[var(--oct8-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--oct8-muted)]">Food delivery system</span>
            </div>
            <div className="relative mx-auto mt-12 h-52 max-w-3xl">
              <div className="absolute left-[20%] top-8 h-px w-[18%] bg-[var(--oct8-muted)]/40" />
              <div className="absolute left-[39%] top-8 h-px w-[21%] bg-[var(--oct8-muted)]/40" />
              <div className="absolute left-[60%] top-8 h-20 w-px bg-[var(--oct8-muted)]/40" />
              <ArchitectureNode className="left-0 top-0" label="Client" title="Customer app" detail="iOS · Android" color="bg-sky-100 text-sky-700" />
              <ArchitectureNode className="left-[30%] top-0" label="Gateway" title="API gateway" detail="Rate limited" color="bg-indigo-100 text-indigo-700" />
              <ArchitectureNode className="left-[55%] top-0" label="Service" title="Order service" detail="3 replicas" color="bg-violet-100 text-violet-700" />
              <ArchitectureNode className="left-[55%] top-[116px]" label="Storage" title="Orders DB" detail="Primary + replica" color="bg-emerald-100 text-emerald-700" />
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-[var(--oct8-border)] bg-[var(--oct8-surface)]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="max-w-xl"><p className="text-sm font-semibold text-[var(--oct8-indigo)]">The complete loop</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Practice the thinking, not just the diagram.</h2></div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <Feature number="01" title="Frame the system" text="Start with a real brief. Capture traffic, constraints, requirements, and the trade-offs you accept." tone="bg-[var(--oct8-indigo-soft)] text-[var(--oct8-indigo)]" />
            <Feature number="02" title="Build it visibly" text="Connect services, queues, data stores, contracts, and schema tables on one focused canvas." tone="bg-[var(--oct8-violet-soft)] text-[var(--oct8-violet)]" />
            <Feature number="03" title="Defend every choice" text="Receive repeatable architecture checks and an interview-style defense rooted in your own design." tone="bg-[var(--oct8-warning-soft)] text-[var(--oct8-warning)]" />
          </div>
        </div>
      </section>

      <section id="practice" className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:px-8">
        <div><p className="text-sm font-semibold text-[var(--oct8-indigo)]">Evidence over vibes</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Feedback you can inspect.</h2><p className="mt-5 max-w-lg leading-7 text-[var(--oct8-muted)]">Every issue points to an affected component, connection, or assumption. Deterministic checks create the repeatable floor; AI helps you reason through the gaps.</p><Link href={cta} className="mt-7 inline-flex rounded-xl border border-[var(--oct8-border)] bg-[var(--oct8-surface)] px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--oct8-canvas)]">Explore the food delivery challenge <span className="ml-2">→</span></Link></div>
        <div className="rounded-[24px] border border-[var(--oct8-border)] bg-[var(--oct8-canvas)] p-5"><div className="rounded-2xl border border-[var(--oct8-warning)]/30 bg-[var(--oct8-warning-soft)] p-5"><span className="rounded-lg bg-[var(--oct8-surface)] px-2 py-1 text-xs font-bold text-[var(--oct8-warning)]">Needs attention</span><h3 className="mt-4 text-lg font-bold">Order service has no redundant datastore path.</h3><p className="mt-2 text-sm leading-6 text-[var(--oct8-text)]">Removing the primary database makes the critical order flow unreachable.</p><div className="mt-5 border-t border-[var(--oct8-warning)]/30 pt-4 text-sm font-medium"><span className="text-[var(--oct8-muted)]">Rule </span>SP-01 <span className="mx-2 text-[var(--oct8-muted)]">·</span> Critical path</div></div></div>
      </section>

      <footer id="community" className="border-t border-[var(--oct8-border)] px-6 py-8 text-sm text-[var(--oct8-muted)]"><div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><span className="font-semibold text-[var(--oct8-ink)]">Oct8</span><span>Design. Defend. Scale.</span></div></footer>
    </main>
  );
}

function ArchitectureNode({ className, label, title, detail, color }: { className: string; label: string; title: string; detail: string; color: string }) {
  return <div className={`absolute w-[132px] ${className}`}><span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ${color}`}>{label}</span><div className="mt-1.5 rounded-xl border border-[var(--oct8-border-strong)] bg-[var(--oct8-surface)] p-3"><p className="text-xs font-bold text-[var(--oct8-ink)]">{title}</p><p className="mt-1 text-[10px] text-[var(--oct8-muted)]">{detail}</p></div></div>;
}

function Feature({ number, title, text, tone }: { number: string; title: string; text: string; tone: string }) {
  return <article className="rounded-2xl border border-[var(--oct8-border)] bg-[var(--oct8-page)] p-6"><span className={`inline-grid size-9 place-items-center rounded-xl text-sm font-bold ${tone}`}>{number}</span><h3 className="mt-6 text-lg font-bold">{title}</h3><p className="mt-2 leading-7 text-[var(--oct8-muted)]">{text}</p></article>;
}
