"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, StatefulButton, type ButtonState } from "@/components/motion/button";
import { useToast } from "@/components/ui/toast-provider";

export function JoinProjectButton({ variant = "ghost" }: { variant?: "solid" | "ghost" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant === "solid" ? "primary" : "secondary"} onClick={() => setOpen(true)}>
        Join with code
      </Button>
      {open && <JoinProjectModal onClose={() => setOpen(false)} />}
    </>
  );
}

function JoinProjectModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !joining && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [joining, onClose]);

  async function join() {
    const trimmed = code.trim();
    if (!trimmed || joining) return;
    setJoining(true);
    setError(null);
    try {
      const res = await fetch("/api/projects/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.projectId) {
        throw new Error(data?.error ?? "That code didn't work.");
      }
      toast({
        status: "success",
        title: data.alreadyMember ? "Already a member" : "Joined project",
        description: `Opening “${data.projectName}”…`,
      });
      router.push(`/projects/${data.projectId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "That code didn't work.";
      setError(message);
      setJoining(false);
      toast({ status: "error", title: "Couldn't join", description: message });
    }
  }

  const submitState: ButtonState = joining ? "loading" : "idle";

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[var(--oct8-scrim)] px-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (!joining && panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        className="w-full max-w-[26rem] rounded-[20px] border border-[var(--oct8-border-strong)] bg-[var(--oct8-surface)] p-8 sm:p-10"
      >
        <h2 className="text-2xl font-bold tracking-tight text-[var(--oct8-ink)]">Join a project</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--oct8-muted)]">
          Enter the invite code someone shared with you.
        </p>

        <form
          className="mt-7"
          onSubmit={(e) => {
            e.preventDefault();
            join();
          }}
        >
          <input
            autoFocus
            value={code}
            maxLength={16}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. K7QMP4RX"
            className="field text-center font-mono text-lg font-bold tracking-[0.18em]"
          />

          {error && (
            <p className="mt-4 rounded-xl border border-[var(--oct8-danger)]/25 bg-[var(--oct8-danger-soft)] px-4 py-3 text-sm font-medium text-[var(--oct8-danger)]">
              {error}
            </p>
          )}

          <div className="mt-8 flex items-center justify-between">
            <Button type="button" variant="ghost" onClick={onClose} disabled={joining}>
              Cancel
            </Button>
            <StatefulButton type="submit" state={submitState} loadingText="Joining…" disabled={!code.trim() || joining}>
              Join project
            </StatefulButton>
          </div>
        </form>
      </div>
    </div>
  );
}
