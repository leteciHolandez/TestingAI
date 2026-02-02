export interface Participant {
  id: string;
  name: string;
  currentVote: string | null;
}

export interface Room {
  id: string;
  name: string;
  adminId: string;
  participants: Participant[];
}

export interface ActiveRoom {
  id: string;
  name: string;
}
