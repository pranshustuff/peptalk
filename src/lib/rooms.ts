import { RoomStore } from "./room-store";

declare global {
  var roomStore: RoomStore | undefined;
}

const store = global.roomStore || new RoomStore();
if (process.env.NODE_ENV !== "production") {
  global.roomStore = store;
}

export const roomStore = store;