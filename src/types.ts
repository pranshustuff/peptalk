export type Participant = {
  id: string;
  name: string;
  imageUrl?: string;
  isAuthenticated: boolean;
  isMuted: boolean;
  socketId?: string;
};

export type Room = {
  id: string;
  hostId: string;
  participants: Participant[];
  waitlist: Participant[];
};