import { Liveblocks } from "@liveblocks/node";

const secret = process.env.LIVEBLOCKS_SECRET_KEY;

/** Server-side Liveblocks client. Null when no key is configured (multiplayer disabled). */
export const liveblocks = secret ? new Liveblocks({ secret }) : null;

// Room id helpers live in the client-safe config so both sides agree on the format.
export { ROOM_PREFIX, roomIdForProject, projectIdFromRoom } from "@/liveblocks.config";
