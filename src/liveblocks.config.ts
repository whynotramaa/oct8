import type { LiveMap, JsonObject } from "@liveblocks/client";

// Whether to attempt a live multiplayer connection at all. Kept as a public flag so
// the app runs fully single-player until a Liveblocks key + this flag are configured.
export const LIVE_ENABLED = process.env.NEXT_PUBLIC_LIVEBLOCKS_ENABLED === "1";

// Room id convention: one Liveblocks room per project. Client-safe (no Node SDK).
export const ROOM_PREFIX = "oct8:project:";
export const roomIdForProject = (projectId: string) => `${ROOM_PREFIX}${projectId}`;
export const projectIdFromRoom = (room: string) =>
  room.startsWith(ROOM_PREFIX) ? room.slice(ROOM_PREFIX.length) : null;

// Global typing for all Liveblocks hooks (3.x declaration-merging style).
declare global {
  interface Liveblocks {
    // Per-connection ephemeral state — where each collaborator's cursor is (flow coords).
    Presence: {
      cursor: { x: number; y: number } | null;
    };
    // Conflict-free shared document: the architecture graph, keyed by element id.
    // Stored as plain JSON objects (React Flow Node/Edge aren't valid LSON types);
    // the live-canvas controller casts them back to Node/Edge at the boundary.
    Storage: {
      nodes: LiveMap<string, JsonObject>;
      edges: LiveMap<string, JsonObject>;
    };
    // Identity attached server-side by /api/liveblocks-auth.
    UserMeta: {
      id: string;
      info: {
        name: string;
        color: string;
        avatar?: string;
      };
    };
  }
}
