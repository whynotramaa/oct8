"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Handle,
  Position,
  useReactFlow,
  MarkerType,
  type Node,
  type Edge,
  type Connection,
  type NodeProps,
  type OnNodesChange,
  type OnEdgesChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { CATALOG, CATALOG_BY_KEY, type ConfigField } from "@/components/playground/catalog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select } from "@/components/motion/select";

export type GraphState = { nodes: Node[]; edges: Edge[] };
export type NodeConfig = Record<string, string>;
export type SystemNodeData = { label: string; catalogKey: string; config?: NodeConfig };

/**
 * A storage-agnostic interface over the architecture graph. The presentational
 * CanvasView talks only to this; a local (single-player) and a Liveblocks
 * (multiplayer) implementation both satisfy it.
 */
export type GraphController = {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange<Node>;
  onEdgesChange: OnEdgesChange<Edge>;
  onConnect: (connection: Connection) => void;
  addNode: (catalogKey: string, position: { x: number; y: number }) => void;
  updateNodeData: (id: string, patch: (data: SystemNodeData) => SystemNodeData) => void;
};

/* --------------------------------- custom node -------------------------------- */

function configSummary(data: SystemNodeData): string | null {
  const meta = CATALOG_BY_KEY.get(data.catalogKey);
  if (!meta || !data.config) return null;
  const parts = meta.fields
    .map((f) => data.config?.[f.key])
    .filter((v): v is string => Boolean(v && v.trim()));
  return parts.length ? parts.slice(0, 2).join(" · ") : null;
}

function SystemNode({ data, selected }: NodeProps) {
  const d = data as SystemNodeData;
  const meta = CATALOG_BY_KEY.get(d.catalogKey);
  const IconGlyph = meta?.icon;
  const accent = meta?.accent ?? "var(--oct8-indigo)";
  const soft = meta?.soft ?? "var(--oct8-indigo-soft)";
  const summary = configSummary(d);

  return (
    <div
      className="group flex min-w-44 max-w-56 items-center gap-3 rounded-2xl border bg-[var(--oct8-surface)] py-3 pl-3 pr-4 transition"
      style={{
        borderColor: selected ? accent : "var(--oct8-border)",
        boxShadow: selected ? `0 0 0 3px ${soft}` : undefined,
      }}
    >
      <Handle type="target" position={Position.Left} className="!size-2.5 !border-2 !border-[var(--oct8-surface)] !bg-[var(--oct8-muted)]" />
      <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: soft, color: accent }}>
        {IconGlyph && <IconGlyph size={20} weight="duotone" />}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold leading-tight text-[var(--oct8-ink)]">{d.label}</p>
        <p className="mt-0.5 truncate text-[11px] font-medium text-[var(--oct8-muted)]">
          {summary ?? meta?.category ?? "Component"}
        </p>
      </div>
      <Handle type="source" position={Position.Right} className="!size-2.5 !border-2 !border-[var(--oct8-surface)] !bg-[var(--oct8-indigo)]" />
    </div>
  );
}

export const nodeTypes = { system: SystemNode };

// Neutral zinc — no blue tint, legible on both light and near-black canvases.
export const EDGE_COLOR = "#8a8a92";
export const defaultEdgeOptions = {
  type: "smoothstep" as const,
  style: { stroke: EDGE_COLOR, strokeWidth: 1.75 },
  markerEnd: { type: MarkerType.ArrowClosed, color: EDGE_COLOR, width: 18, height: 18 },
};

/* ------------------------------- node construction ---------------------------- */

let nodeSeq = 0;
export const nextId = () => `n-${Date.now().toString(36)}-${nodeSeq++}`;

export function makeNode(catalogKey: string, position: { x: number; y: number }): Node | null {
  const meta = CATALOG_BY_KEY.get(catalogKey);
  if (!meta) return null;
  return {
    id: nextId(),
    type: "system",
    position,
    data: { label: meta.label, catalogKey, config: {} },
  };
}

/* --------------------------------- canvas view -------------------------------- */

export function CanvasView({
  controller,
  active,
  onGraphChange,
  onCursorMove,
  presenceLayer,
}: {
  controller: GraphController;
  active: boolean;
  onGraphChange: (graph: GraphState) => void;
  onCursorMove?: (position: { x: number; y: number } | null) => void;
  presenceLayer?: React.ReactNode;
}) {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode, updateNodeData } = controller;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { screenToFlowPosition, deleteElements, fitView } = useReactFlow();
  const wrapper = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  const selected = selectedId ? nodes.find((n) => n.id === selectedId) ?? null : null;
  const selectedMeta = selected ? CATALOG_BY_KEY.get((selected.data as SystemNodeData).catalogKey) : null;

  // Persist graph after any structural change (skip initial mount).
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    onGraphChange({ nodes, edges });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges]);

  // The playground mounts inside a hidden (0×0) panel, so React Flow's initial
  // fitView runs against an empty box and lands zoomed-out. Refit once the panel
  // becomes visible and has real dimensions, so we open framed on the content.
  useEffect(() => {
    if (!active) return;
    const raf = requestAnimationFrame(() =>
      fitView({ padding: 0.2, maxZoom: 1.25, duration: 220 })
    );
    return () => cancelAnimationFrame(raf);
  }, [active, fitView]);

  const addFromPalette = useCallback(
    (catalogKey: string, position?: { x: number; y: number }) => {
      const rect = wrapper.current?.getBoundingClientRect();
      const fallback = screenToFlowPosition({
        x: (rect?.left ?? 0) + (rect?.width ?? 800) / 2 + (Math.random() - 0.5) * 120,
        y: (rect?.top ?? 0) + (rect?.height ?? 600) / 2 + (Math.random() - 0.5) * 120,
      });
      addNode(catalogKey, position ?? fallback);
    },
    [addNode, screenToFlowPosition]
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const key = event.dataTransfer.getData("application/oct8-node");
      if (!key) return;
      addFromPalette(key, screenToFlowPosition({ x: event.clientX, y: event.clientY }));
    },
    [addFromPalette, screenToFlowPosition]
  );

  const reportCursor = useCallback(
    (event: React.PointerEvent) => {
      if (!onCursorMove) return;
      onCursorMove(screenToFlowPosition({ x: event.clientX, y: event.clientY }));
    },
    [onCursorMove, screenToFlowPosition]
  );

  return (
    <div className="flex h-full">
      {/* Palette */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-[var(--oct8-border)] bg-[var(--oct8-surface)]/70 backdrop-blur md:flex">
        <div className="px-5 pb-2 pt-5">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--oct8-muted)]">Components</p>
          <p className="mt-1.5 text-[11px] leading-4 text-[var(--oct8-muted)]/80">Click or drag onto the canvas. Connect nodes left → right.</p>
        </div>
        <ScrollArea className="px-4 pb-6 pt-2">
          <div className="space-y-5">
            {CATALOG.map((group) => (
              <div key={group.category}>
                <p className="px-1 text-[11px] font-semibold text-[var(--oct8-muted)]">{group.category}</p>
                <div className="mt-1.5 space-y-1">
                  {group.items.map((item) => {
                    const IconGlyph = item.icon;
                    return (
                      <button
                        key={item.key}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("application/oct8-node", item.key);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onClick={() => addFromPalette(item.key)}
                        className="flex w-full cursor-grab items-center gap-2.5 rounded-xl border border-transparent px-2 py-1.5 text-left transition hover:border-[var(--oct8-border)] hover:bg-[var(--oct8-surface)] active:cursor-grabbing"
                      >
                        <span
                          className="grid size-7 shrink-0 place-items-center rounded-lg"
                          style={{ background: group.soft, color: group.accent }}
                        >
                          <IconGlyph size={15} weight="duotone" />
                        </span>
                        <span className="text-[13px] font-medium text-[var(--oct8-text)]">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </aside>

      {/* Canvas */}
      <div ref={wrapper} className="relative min-w-0 flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDrop={onDrop}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
          }}
          onPointerMove={onCursorMove ? reportCursor : undefined}
          onPointerLeave={onCursorMove ? () => onCursorMove(null) : undefined}
          onSelectionChange={({ nodes: sel }) => setSelectedId(sel[0]?.id ?? null)}
          nodeTypes={nodeTypes}
          defaultEdgeOptions={defaultEdgeOptions}
          deleteKeyCode={["Backspace", "Delete"]}
          fitView
          fitViewOptions={{ padding: 0.2, maxZoom: 1.25 }}
          proOptions={{ hideAttribution: true }}
          className="bg-[var(--oct8-page)]"
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1.5} color="var(--oct8-dot)" />
          <Controls position="bottom-left" showInteractive={false} />
          <MiniMap
            position="bottom-right"
            pannable
            zoomable
            className="!h-28 !w-40 overflow-hidden rounded-xl border border-[var(--oct8-border)] !bg-[var(--oct8-surface)]"
            nodeColor={() => "#ef8088"}
            maskColor="var(--oct8-minimap-mask)"
          />
        </ReactFlow>

        {/* Live collaborator cursors (multiplayer only) */}
        {presenceLayer}

        {/* Empty state */}
        {nodes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="rounded-2xl border border-dashed border-[var(--oct8-border-strong)] bg-[var(--oct8-surface)]/85 px-8 py-6 text-center backdrop-blur">
              <p className="font-semibold text-[var(--oct8-ink)]">Blank canvas.</p>
              <p className="mt-1 text-sm text-[var(--oct8-muted)]">Add a component from the palette to start designing.</p>
            </div>
          </div>
        )}

        {/* Component inspector */}
        {selected && selectedMeta && (
          <div className="absolute bottom-4 right-4 top-4 flex w-72 flex-col overflow-hidden rounded-2xl border border-[var(--oct8-border-strong)] bg-[var(--oct8-surface)]/95 backdrop-blur">
            <div className="flex items-center gap-3 border-b border-[var(--oct8-border)] px-4 py-3.5">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-xl"
                style={{ background: selectedMeta.soft, color: selectedMeta.accent }}
              >
                <selectedMeta.icon size={18} weight="duotone" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--oct8-ink)]">{selectedMeta.label}</p>
                <p className="text-[11px] font-medium text-[var(--oct8-muted)]">{selectedMeta.category}</p>
              </div>
            </div>

            <ScrollArea className="px-4 py-4">
              <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--oct8-muted)]">Name</label>
              <input
                value={(selected.data as SystemNodeData).label}
                onChange={(e) => updateNodeData(selected.id, (d) => ({ ...d, label: e.target.value }))}
                className="field mt-1.5 h-10 text-sm"
                placeholder="Component name"
              />

              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--oct8-muted)]">Configuration</p>
              <div className="mt-1.5 space-y-3.5 pb-2">
                {selectedMeta.fields.map((field) => (
                  <ConfigInput
                    key={field.key}
                    field={field}
                    value={(selected.data as SystemNodeData).config?.[field.key] ?? ""}
                    onChange={(value) =>
                      updateNodeData(selected.id, (d) => ({ ...d, config: { ...d.config, [field.key]: value } }))
                    }
                  />
                ))}
              </div>
            </ScrollArea>

            <div className="border-t border-[var(--oct8-border)] p-3">
              <button
                onClick={() => deleteElements({ nodes: [{ id: selected.id }] })}
                className="w-full rounded-xl border border-[var(--oct8-danger)]/25 bg-[var(--oct8-danger-soft)] px-3 py-2 text-xs font-semibold text-[var(--oct8-danger)] transition hover:brightness-95"
              >
                Remove component
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ConfigInput({
  field,
  value,
  onChange,
}: {
  field: ConfigField;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-[var(--oct8-text)]">{field.label}</label>
      {field.type === "select" ? (
        <Select
          className="mt-1.5"
          aria-label={field.label}
          value={value}
          onChange={onChange}
          options={field.options}
          placeholder="Choose…"
        />
      ) : (
        <input
          type={field.type === "number" ? "number" : "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="field mt-1.5 h-10 text-sm"
        />
      )}
    </div>
  );
}
