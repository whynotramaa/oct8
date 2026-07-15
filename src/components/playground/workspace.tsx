"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { RequirementsEditor } from "@/components/playground/requirements-editor";
import { ArchitectureCanvas, type GraphState } from "@/components/playground/canvas";
import { RoomBoundary, LiveAvatars } from "@/components/playground/live-canvas";
import { SharePanel } from "@/components/playground/share-panel";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/components/ui/toast-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LIVE_ENABLED, roomIdForProject } from "@/liveblocks.config";

type Member = {
  userId: string;
  role: string;
  name: string | null;
  email: string | null;
  image: string | null;
};

type WorkspaceProject = {
  id: string;
  name: string;
  description: string;
  visibility: string;
  doc: unknown | null;
  graph: unknown | null;
  role: string;
  inviteCode: string | null;
  members: Member[];
};

type Tab = "requirements" | "playground";
type SaveState = "saved" | "saving" | "dirty" | "error";

export function Workspace({
  project,
}: {
  project: WorkspaceProject;
  me: { id: string; name: string; image: string | null };
}) {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("requirements");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const live = LIVE_ENABLED;

  const pending = useRef<{ doc?: unknown; graph?: unknown }>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(async () => {
    const patch = pending.current;
    if (patch.doc === undefined && patch.graph === undefined) return;
    pending.current = {};
    setSaveState("saving");
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error();
      setSaveState((s) => (s === "saving" ? "saved" : s));
    } catch {
      pending.current = { ...patch, ...pending.current };
      setSaveState("error");
      toast({
        status: "error",
        title: "Couldn't save changes",
        description: "We'll keep retrying — check your connection.",
      });
    }
  }, [project.id, toast]);

  const queueSave = useCallback(
    (patch: { doc?: unknown; graph?: unknown }) => {
      pending.current = { ...pending.current, ...patch };
      setSaveState("dirty");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, 1000);
    },
    [flush]
  );

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const saveLabel: Record<SaveState, string> = {
    saved: "Saved",
    saving: "Saving…",
    dirty: "Unsaved changes",
    error: "Retrying save…",
  };
  const saveDot: Record<SaveState, string> = {
    saved: "bg-[var(--oct8-success)]",
    saving: "bg-[var(--oct8-warning)]",
    dirty: "bg-[var(--oct8-warning)]",
    error: "bg-[var(--oct8-danger)]",
  };

  return (
    <RoomBoundary live={live} roomId={roomIdForProject(project.id)} initialGraph={project.graph as GraphState | null}>
    <main className="flex h-screen flex-col overflow-hidden bg-[var(--oct8-page)]">
      {/* Workspace header */}
      <header className="shrink-0 border-b border-[var(--oct8-border)] bg-[var(--oct8-surface)]/85 backdrop-blur">
        <div className="flex items-center justify-between gap-4 px-5 py-3 lg:px-8">
          <div className="flex min-w-0 items-center gap-3.5">
            <Link
              href="/dashboard"
              className="grid size-9 shrink-0 place-items-center rounded-xl border border-[var(--oct8-border)] bg-[var(--oct8-surface)] text-[var(--oct8-muted)] transition hover:bg-[var(--oct8-canvas)] hover:text-[var(--oct8-ink)]"
              aria-label="Back to dashboard"
            >
              ←
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <p className="truncate font-semibold tracking-tight text-[var(--oct8-ink)]">{project.name}</p>
                <span className="rounded-md bg-[var(--oct8-canvas)] px-2 py-0.5 text-[11px] font-semibold capitalize text-[var(--oct8-muted)]">
                  {project.visibility}
                </span>
              </div>
              {project.description && (
                <p className="mt-0.5 hidden max-w-md truncate text-xs text-[var(--oct8-muted)] sm:block">{project.description}</p>
              )}
            </div>
          </div>

          {/* Tabs */}
          <nav className="flex shrink-0 rounded-xl border border-[var(--oct8-border)] bg-[var(--oct8-canvas)] p-1">
            {(
              [
                { key: "requirements", label: "Requirements" },
                { key: "playground", label: "Playground" },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                  tab === t.key
                    ? "bg-[var(--oct8-surface)] text-[var(--oct8-ink)] border border-[var(--oct8-border)]"
                    : "text-[var(--oct8-muted)] hover:text-[var(--oct8-ink)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden items-center gap-2 text-xs font-semibold text-[var(--oct8-muted)] md:flex">
              <span className={`size-1.5 rounded-full ${saveDot[saveState]}`} />
              {saveLabel[saveState]}
            </div>
            {live && <LiveAvatars />}
            <SharePanel
              projectId={project.id}
              role={project.role}
              initialCode={project.inviteCode}
              members={project.members}
            />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Panels — both stay mounted so state survives tab switches */}
      <div className="relative min-h-0 flex-1">
        <div className={`h-full ${tab === "requirements" ? "flex flex-col" : "hidden"}`}>
          <ScrollArea>
            <RequirementsEditor initialDoc={project.doc} projectName={project.name} onChange={(doc) => queueSave({ doc })} />
          </ScrollArea>
        </div>
        <div className={`h-full ${tab === "playground" ? "" : "hidden"}`}>
          <ArchitectureCanvas
            initialGraph={project.graph as GraphState | null}
            onChange={(graph) => queueSave({ graph })}
            active={tab === "playground"}
            live={live}
          />
        </div>
      </div>
    </main>
    </RoomBoundary>
  );
}
