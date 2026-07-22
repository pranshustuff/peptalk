export const SocketEvents = {
  JOIN_ROOM: "join-room",
  JOIN_WAITLIST: "join-waitlist",
  LEAVE_WAITLIST: "leave-waitlist",
  ADD_PARTICIPANT: "add-participant",
  LEAVE_ROOM: "leave-room",
  PARTICIPANTS_UPDATED: "participants-updated",
  WAITLIST_UPDATED: "waitlist-updated",
  ROOM_STATE_UPDATED: "room-state-updated",
  KICKED: "kicked",
  DECLINED: "declined",
  TOGGLE_MUTE: "toggle-mute",
} as const;