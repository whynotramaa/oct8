"use client";

import { useCallback } from "react";
import {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type Connection,
} from "@xyflow/react";
import {
  CanvasView,
  makeNode,
  type GraphController,
  type GraphState,
  type SystemNodeData,
} from "@/components/playground/canvas-view";
import { LiveCanvasInner } from "@/components/playground/live-canvas";

export type { GraphState };

/* -------------------------- single-player graph controller -------------------------- */

function useLocalGraph(initialGraph: GraphState | null): GraphController {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(initialGraph?.nodes ?? []);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initialGraph?.edges ?? []);

  const onConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges]
  );

  const addNode = useCallback(
    (catalogKey: string, position: { x: number; y: number }) => {
      const node = makeNode(catalogKey, position);
      if (node) setNodes((nds) => [...nds, node]);
    },
    [setNodes]
  );

  const updateNodeData = useCallback(
    (id: string, patch: (data: SystemNodeData) => SystemNodeData) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id ? { ...n, data: patch(n.data as SystemNodeData) as unknown as Node["data"] } : n
        )
      );
    },
    [setNodes]
  );

  return { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode, updateNodeData };
}

function LocalCanvasInner({
  initialGraph,
  onChange,
  active,
}: {
  initialGraph: GraphState | null;
  onChange: (graph: GraphState) => void;
  active: boolean;
}) {
  const controller = useLocalGraph(initialGraph);
  return <CanvasView controller={controller} active={active} onGraphChange={onChange} />;
}

/* --------------------------------- entry point --------------------------------- */

export function ArchitectureCanvas({
  initialGraph,
  onChange,
  active,
  live,
}: {
  initialGraph: GraphState | null;
  onChange: (graph: GraphState) => void;
  active: boolean;
  /** When true the graph is driven by Liveblocks storage (must be inside a RoomProvider). */
  live: boolean;
}) {
  return (
    <ReactFlowProvider>
      {live ? (
        <LiveCanvasInner active={active} onChange={onChange} />
      ) : (
        <LocalCanvasInner initialGraph={initialGraph} onChange={onChange} active={active} />
      )}
    </ReactFlowProvider>
  );
}
