"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, StatefulButton, type ButtonState } from "@/components/motion/button";
import { useToast } from "@/components/ui/toast-provider";

type Visibility = "private" | "invite-only" | "public";

const STEPS = [
  { key: "name", title: "Name your project", hint: "What system are you designing?" },
  { key: "description", title: "Describe the goal", hint: "One or two sentences is plenty." },
  { key: "visibility", title: "Who can see it?", hint: "You can change this later." },
] as const;

const VISIBILITY_OPTIONS: { value: Visibility; label: string; detail: string; icon: string }[] = [
  { value: "private", label: "Private", detail: "Only you can view and edit this project.", icon: "🔒" },
  { value: "invite-only", label: "Invite-only", detail: "People you invite can join with a code.", icon: "✉️" },
  { value: "public", label: "Public", detail: "Anyone on Oct8 can view and fork it.", icon: "🌍" },
];

export function NewProjectModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("private");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !creating && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, creating, onClose]);

  useEffect(() => {
    if (open) {
      setStep(0);
      setName("");
      setDescription("");
      setVisibility("private");
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const last = step === STEPS.length - 1;
  const canContinue = step === 0 ? name.trim().length > 0 : true;

  async function next() {
    setError(null);
    if (!last) {
      setStep((s) => s + 1);
      return;
    }
    setCreating(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), description: description.trim(), visibility }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      const message = data?.error ?? "Something went wrong. Try again.";
      setError(message);
      setCreating(false);
      toast({ status: "error", title: "Couldn't create project", description: message });
      return;
    }
    const project = await res.json();
    toast({ status: "success", title: "Project created", description: `“${name.trim()}” is ready.` });
    router.push(`/projects/${project.id}`);
  }

  const submitState: ButtonState = creating ? "loading" : "idle";

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[var(--oct8-scrim)] px-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (!creating && panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        className="w-full max-w-[30rem] rounded-[20px] border border-[var(--oct8-border-strong)] bg-[var(--oct8-surface)] p-8 sm:p-10"
      >
        {/* Progress */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {STEPS.map((s, i) => (
              <span
                key={s.key}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step ? "w-8 bg-[var(--oct8-indigo)]" : i < step ? "w-4 bg-[var(--oct8-indigo)]/40" : "w-4 bg-[var(--oct8-canvas)]"
                }`}
              />
            ))}
          </div>
          <p className="text-xs font-semibold text-[var(--oct8-muted)]">Step {step + 1} of {STEPS.length}</p>
        </div>

        <h2 className="mt-8 text-2xl font-bold tracking-tight text-[var(--oct8-ink)]">{STEPS[step].title}</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--oct8-muted)]">{STEPS[step].hint}</p>

        <form
          className="mt-7"
          onSubmit={(e) => {
            e.preventDefault();
            if (canContinue && !creating) next();
          }}
        >
          {step === 0 && (
            <input
              autoFocus
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Food-delivery system"
              className="field"
            />
          )}

          {step === 1 && (
            <textarea
              autoFocus
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A delivery platform handling 1M orders/day with real-time courier tracking…"
              rows={7}
              className="field h-auto min-h-44 resize-none py-3.5 leading-7"
            />
          )}

          {step === 2 && (
            <div className="space-y-3">
              {VISIBILITY_OPTIONS.map((opt) => {
                const active = visibility === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setVisibility(opt.value)}
                    className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[var(--oct8-indigo)] bg-[var(--oct8-indigo-soft)]/50 shadow-[0_0_0_3px_var(--oct8-indigo-soft)]"
                        : "border-[var(--oct8-border)] bg-[var(--oct8-surface)] hover:border-[var(--oct8-border-strong)]"
                    }`}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--oct8-canvas)] text-base">{opt.icon}</span>
                    <span>
                      <span className={`block text-sm font-semibold ${active ? "text-[var(--oct8-indigo)]" : "text-[var(--oct8-ink)]"}`}>{opt.label}</span>
                      <span className="mt-0.5 block text-[13px] leading-5 text-[var(--oct8-muted)]">{opt.detail}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-xl border border-[var(--oct8-danger)]/25 bg-[var(--oct8-danger-soft)] px-4 py-3 text-sm font-medium text-[var(--oct8-danger)]">
              {error}
            </p>
          )}

          <div className="mt-8 flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => (step === 0 ? onClose() : setStep((s) => s - 1))}
              disabled={creating}
            >
              {step === 0 ? "Cancel" : "Back"}
            </Button>
            <StatefulButton
              type="submit"
              state={submitState}
              loadingText="Creating…"
              disabled={!canContinue || creating}
            >
              {last ? "Create project" : "Continue"}
            </StatefulButton>
          </div>
        </form>
      </div>
    </div>
  );
}
