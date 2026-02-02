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

export interface CreateRoomRequest {
  name: string;
  userName: string;
}

export interface JoinRoomRequest {
  userName: string;
}

export interface VoteRequest {
  voteValue: string;
}

export interface ActiveRoom {
  id: string;
  name: string;
}
