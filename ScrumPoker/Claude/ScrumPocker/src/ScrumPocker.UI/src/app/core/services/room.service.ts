import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Room,
  CreateRoomRequest,
  CreateRoomResponse,
  JoinRoomRequest,
  JoinRoomResponse,
  VoteRequest,
  RoomStatus
} from '../models/room.model';

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  createRoom(request: CreateRoomRequest): Observable<CreateRoomResponse> {
    return this.http.post<CreateRoomResponse>(`${this.apiUrl}/rooms`, request, {
      withCredentials: true
    });
  }

  getRoom(roomId: string): Observable<Room> {
    return this.http.get<Room>(`${this.apiUrl}/rooms/${roomId}`, {
      withCredentials: true
    });
  }

  joinRoom(roomId: string, request: JoinRoomRequest): Observable<JoinRoomResponse> {
    return this.http.post<JoinRoomResponse>(`${this.apiUrl}/rooms/${roomId}/join`, request, {
      withCredentials: true
    });
  }

  vote(roomId: string, request: VoteRequest): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/rooms/${roomId}/vote`, request, {
      withCredentials: true
    });
  }

  resetVotes(roomId: string): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/rooms/${roomId}/reset`, {}, {
      withCredentials: true
    });
  }

  deleteRoom(roomId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/rooms/${roomId}`, {
      withCredentials: true
    });
  }

  getRoomStatus(roomId: string): Observable<RoomStatus> {
    return this.http.get<RoomStatus>(`${this.apiUrl}/rooms/${roomId}/status`, {
      withCredentials: true
    });
  }
}
