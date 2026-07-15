"use client";

import { useCallback, useMemo, useState } from "react";
import {
  LiveblocksProvider,
  RoomProvider,
  useStorage,
  useMutation,
  useUpdateMyPresence,
  useOthers,
  useSelf,
  shallow,
} from "@liveblocks/react";
import { LiveMap } from "@liveblocks/client";
import type { JsonObject } from "@liveblocks/client";
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  useViewport,
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
  type EdgeChange,
  type OnNodesChange,
} from "@xyflow/react";
import {
  CanvasView,
  makeNode,
  type GraphController,
  type GraphState,
  type SystemNodeData,
} from "@/components/playground/canvas-view";

/* ---------------------- Liveblocks-backed graph controller --------------------- */

// React Flow's Node/Edge aren't valid Liveblocks LSON, so storage holds plain
// JSON objects. These casts are identity at runtime and just re-attach the
// Node/Edge types the rest of the code works in.
const toNode = (o: JsonObject) => o as unknown as Node;
const toEdge = (o: JsonObject) => o as unknown as Edge;
const asJson = (v: Node | Edge) => v as unknown as JsonObject;

function useLiveGraph(): GraphController {
  // Select the raw values as arrays; `shallow` skips re-renders when refs are unchanged.
  const nodeValues = useStorage(
    (root) => Array.from((root.nodes as unknown as ReadonlyMap<string, JsonObject>).values()),
    shallow
  );
  const edgeValues = useStorage(
    (root) => Array.from((root.edges as unknown as ReadonlyMap<string, JsonObject>).values()),
    shallow
  );
  // Selection stays per-user and out of shared storage, so collaborators don't
  // fight over what's selected or persist selection into the saved graph.
  const [selection, setSelection] = useState<Record<string, boolean>>({});

  const nodes = useMemo(() => {
    const base = (nodeValues ?? []).map((o) => toNode(o as JsonObject));
    return base.map((n) => {
      const sel = Boolean(selection[n.id]);
      return Boolean(n.selected) === sel ? n : { ...n, selected: sel };
    });
  }, [nodeValues, selection]);

  const edges = useMemo(
    () => (edgeValues ?? []).map((o) => toEdge(o as JsonObject)),
    [edgeValues]
  );

  const applyStructural = useMutation(({ storage }, changes: NodeChange<Node>[]) => {
    const map = storage.get("nodes");
    const current = Array.from(map.values(), toNode);
    const next = applyNodeChanges(changes, current);
    const keep = new Set(next.map((n) => n.id));
    for (const id of Array.from(map.keys())) if (!keep.has(id)) map.delete(id);
    for (const n of next) if (toNode(map.get(n.id) ?? ({} as JsonObject)) !== n) map.set(n.id, asJson(n));
  }, []);

  const onNodesChange = useCallback<OnNodesChange<Node>>(
    (changes) => {
      const selects = changes.filter((c) => c.type === "select");
      const structural = changes.filter((c) => c.type !== "select");
      if (selects.length) {
        setSelection((prev) => {
          const next = { ...prev };
          for (const c of selects) if (c.type === "select") next[c.id] = c.selected;
          return next;
        });
      }
      if (structural.length) applyStructural(structural);
    },
    [applyStructural]
  );

  const onEdgesChange = useMutation(({ storage }, changes: EdgeChange<Edge>[]) => {
    const structural = changes.filter((c) => c.type !== "select");
    if (!structural.length) return;
    const map = storage.get("edges");
    const current = Array.from(map.values(), toEdge);
    const next = applyEdgeChanges(structural, current);
    const keep = new Set(next.map((e) => e.id));
    for (const id of Array.from(map.keys())) if (!keep.has(id)) map.delete(id);
    for (const e of next) if (toEdge(map.get(e.id) ?? ({} as JsonObject)) !== e) map.set(e.id, asJson(e));
  }, []);

  const onConnect = useMutation(({ storage }, connection: Connection) => {
    const map = storage.get("edges");
    const next = addEdge(connection, Array.from(map.values(), toEdge));
    for (const e of next) if (toEdge(map.get(e.id) ?? ({} as JsonObject)) !== e) map.set(e.id, asJson(e));
  }, []);

  const addNode = useMutation(({ storage }, catalogKey: string, position: { x: number; y: number }) => {
    const node = makeNode(catalogKey, position);
    if (node) storage.get("nodes").set(node.id, asJson(node));
  }, []);

  const updateNodeData = useMutation(
    ({ storage }, id: string, patch: (data: SystemNodeData) => SystemNodeData) => {
      const map = storage.get("nodes");
      const raw = map.get(id);
      if (!raw) return;
      const n = toNode(raw);
      map.set(id, asJson({ ...n, data: patch(n.data as SystemNodeData) as unknown as Node["data"] }));
    },
    []
  );

  return { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode, updateNodeData };
}

/* --------------------------------- cursors ------------------------------------ */

function Cursor({
  point,
  color,
  name,
  zoom,
}: {
  point: { x: number; y: number };
  color: string;
  name: string;
  zoom: number;
}) {
  return (
    <div
      className="absolute"
      style={{ left: point.x, top: point.y, transform: `scale(${1 / zoom})`, transformOrigin: "0 0" }}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ filter: "drop-shadow(0 1px 1px rgba(0,0,0,.35))" }}>
        <path d="M3 2l14 6-6 2-2 6-6-14z" fill={color} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <span
        className="absolute left-4 top-4 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-white"
        style={{ background: color }}
      >
        {name}
      </span>
    </div>
  );
}

function Cursors() {
  const others = useOthers();
  const { x, y, zoom } = useViewport();
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute left-0 top-0"
        style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})`, transformOrigin: "0 0" }}
      >
        {others.map(({ connectionId, presence, info }) =>
          presence.cursor ? (
            <Cursor
              key={connectionId}
              point={presence.cursor}
              color={info?.color ?? "#e63946"}
              name={info?.name ?? "Guest"}
              zoom={zoom}
            />
          ) : null
        )}
      </div>
    </div>
  );
}

/* ------------------------------ live canvas inner ------------------------------ */

export function LiveCanvasInner({
  active,
  onChange,
}: {
  active: boolean;
  onChange: (graph: GraphState) => void;
}) {
  const controller = useLiveGraph();
  const updateMyPresence = useUpdateMyPresence();
  const onCursorMove = useCallback(
    (position: { x: number; y: number } | null) => updateMyPresence({ cursor: position }),
    [updateMyPresence]
  );

  return (
    <CanvasView
      controller={controller}
      active={active}
      onGraphChange={onChange}
      onCursorMove={onCursorMove}
      presenceLayer={<Cursors />}
    />
  );
}

/* ------------------------------- room boundary -------------------------------- */

/** Wraps children in a Liveblocks room for a project. A no-op passthrough when not live. */
export function RoomBoundary({
  live,
  roomId,
  initialGraph,
  children,
}: {
  live: boolean;
  roomId: string;
  initialGraph: GraphState | null;
  children: React.ReactNode;
}) {
  if (!live) return <>{children}</>;
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        id={roomId}
        initialPresence={{ cursor: null }}
        initialStorage={{
          nodes: new LiveMap(
            (initialGraph?.nodes ?? []).map((n) => [n.id, n as unknown as JsonObject] as const)
          ),
          edges: new LiveMap(
            (initialGraph?.edges ?? []).map((e) => [e.id, e as unknown as JsonObject] as const)
          ),
        }}
      >
        {children}
      </RoomProvider>
    </LiveblocksProvider>
  );
}

/* -------------------------------- live avatars -------------------------------- */

function Avatar({ name, color, image }: { name: string; color: string; image?: string }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      className="grid size-8 place-items-center rounded-full border-2 border-[var(--oct8-surface)] text-[11px] font-bold text-white ring-1 ring-black/5"
      style={{ background: color }}
      title={name}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={name} className="size-full rounded-full object-cover" />
      ) : (
        initials || "?"
      )}
    </div>
  );
}

/** A presence-driven avatar stack for the workspace header (multiplayer only). */
export function LiveAvatars() {
  const others = useOthers();
  const self = useSelf();

  // Collapse multiple tabs/connections of the same user into one avatar.
  const seen = new Set<string>();
  const people: { key: string; name: string; color: string; image?: string }[] = [];
  if (self?.info) {
    seen.add(self.id);
    people.push({ key: "self", name: `${self.info.name} (you)`, color: self.info.color, image: self.info.avatar });
  }
  for (const other of others) {
    if (!other.info || seen.has(other.id)) continue;
    seen.add(other.id);
    people.push({ key: other.id, name: other.info.name, color: other.info.color, image: other.info.avatar });
  }

  const shown = people.slice(0, 5);
  const overflow = people.length - shown.length;

  return (
    <div className="flex items-center">
      <div className="flex -space-x-2">
        {shown.map((p) => (
          <Avatar key={p.key} name={p.name} color={p.color} image={p.image} />
        ))}
      </div>
      {overflow > 0 && (
        <span className="ml-2 text-xs font-semibold text-[var(--oct8-muted)]">+{overflow}</span>
      )}
    </div>
  );
}
