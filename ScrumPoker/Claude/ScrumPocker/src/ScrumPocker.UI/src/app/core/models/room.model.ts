import { Participant } from './participant.model';

export interface Room {
  id: string;
  name: string;
  adminId: string;
  createdAt: string;
  participants: Participant[];
}

export interface CreateRoomRequest {
  roomName: string;
  adminName: string;
}

export interface CreateRoomResponse {
  room: Room;
  adminParticipantId: string;
}

export interface JoinRoomRequest {
  participantName: string;
}

export interface JoinRoomResponse {
  room: Room;
  participantId: string;
}

export interface VoteRequest {
  vote: string;
}

export interface RoomStatus {
  isParticipant: boolean;
  isAdmin: boolean;
  participantId: string | null;
  adminId: string | null;
}

export interface StoredRoom {
  id: string;
  name: string;
  participantId: string;
  isAdmin: boolean;
  joinedAt: string;
}
