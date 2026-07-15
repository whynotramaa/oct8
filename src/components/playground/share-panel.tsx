"use client";

import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/toast-provider";

type Member = {
  userId: string;
  role: string;
  name: string | null;
  email: string | null;
  image: string | null;
};

export function SharePanel({
  projectId,
  role,
  initialCode,
  members,
}: {
  projectId: string;
  role: string;
  initialCode: string | null;
  members: Member[];
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(initialCode ?? "");
  const [resetting, setResetting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isOwner = role === "owner";

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ status: "success", title: `${label} copied` });
    } catch {
      toast({ status: "error", title: "Couldn't copy", description: "Copy it manually instead." });
    }
  };

  const resetCode = async () => {
    setResetting(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/invite`, { method: "POST" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.inviteCode) throw new Error();
      setCode(data.inviteCode);
      toast({ status: "success", title: "Invite code reset", description: "The old code no longer works." });
    } catch {
      toast({ status: "error", title: "Couldn't reset the code" });
    } finally {
      setResetting(false);
    }
  };

  const joinLink = typeof window !== "undefined" && code ? `${window.location.origin}/join/${code}` : "";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 items-center gap-1.5 rounded-xl bg-[var(--oct8-indigo)] px-3.5 text-sm font-semibold text-white transition hover:bg-[var(--oct8-indigo-hover)]"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
          <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" /><line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
        </svg>
        Share
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-2xl border border-[var(--oct8-border-strong)] bg-[var(--oct8-surface)] shadow-xl">
          <div className="border-b border-[var(--oct8-border)] px-4 py-3.5">
            <p className="text-sm font-semibold text-[var(--oct8-ink)]">Invite collaborators</p>
            <p className="mt-0.5 text-[11px] text-[var(--oct8-muted)]">Anyone with this code can join and edit.</p>
          </div>

          <div className="px-4 py-4">
            <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--oct8-muted)]">Invite code</label>
            <div className="mt-1.5 flex items-center gap-2">
              <code className="flex-1 rounded-xl border border-[var(--oct8-border)] bg-[var(--oct8-canvas)] px-3 py-2.5 text-center font-mono text-lg font-bold tracking-[0.18em] text-[var(--oct8-ink)]">
                {code || "—"}
              </code>
              <button
                onClick={() => copy(code, "Code")}
                disabled={!code}
                className="h-11 shrink-0 rounded-xl border border-[var(--oct8-border)] bg-[var(--oct8-surface)] px-3 text-xs font-semibold text-[var(--oct8-text)] transition hover:bg-[var(--oct8-canvas)] disabled:opacity-50"
              >
                Copy
              </button>
            </div>

            <button
              onClick={() => copy(joinLink, "Invite link")}
              disabled={!joinLink}
              className="mt-2 w-full rounded-xl border border-[var(--oct8-border)] bg-[var(--oct8-surface)] px-3 py-2 text-xs font-semibold text-[var(--oct8-text)] transition hover:bg-[var(--oct8-canvas)] disabled:opacity-50"
            >
              Copy invite link
            </button>

            {isOwner && (
              <button
                onClick={resetCode}
                disabled={resetting}
                className="mt-2 w-full rounded-xl px-3 py-2 text-xs font-semibold text-[var(--oct8-muted)] transition hover:text-[var(--oct8-danger)] disabled:opacity-50"
              >
                {resetting ? "Resetting…" : "Reset code"}
              </button>
            )}
          </div>

          <div className="border-t border-[var(--oct8-border)] px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--oct8-muted)]">
              Members · {members.length}
            </p>
            <ul className="mt-2 space-y-1.5">
              {members.map((m) => (
                <li key={m.userId} className="flex items-center gap-2 text-sm">
                  <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--oct8-canvas)] text-[10px] font-bold text-[var(--oct8-muted)]">
                    {m.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.image} alt="" className="size-full object-cover" />
                    ) : (
                      (m.name ?? m.email ?? "?").slice(0, 1).toUpperCase()
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[var(--oct8-text)]">
                    {m.name ?? m.email ?? "Member"}
                  </span>
                  <span className="shrink-0 text-[11px] font-semibold capitalize text-[var(--oct8-muted)]">{m.role}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
