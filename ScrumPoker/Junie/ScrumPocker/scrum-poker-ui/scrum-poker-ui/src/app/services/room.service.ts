import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Room, CreateRoomRequest, JoinRoomRequest, VoteRequest, ActiveRoom } from '../models/room.model';

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  private apiUrl = 'http://localhost:5244/api/rooms'; // Default port for dotnet
  private storageKey = 'active_rooms';

  constructor(private http: HttpClient) {}

  createRoom(request: CreateRoomRequest): Observable<string> {
    return this.http.post<string>(this.apiUrl, request).pipe(
      tap(id => this.saveToLocalStorage(id, request.name))
    );
  }

  getRoom(id: string): Observable<Room> {
    return this.http.get<Room>(`${this.apiUrl}/${id}`).pipe(
      tap(room => this.saveToLocalStorage(room.id, room.name))
    );
  }

  joinRoom(id: string, request: JoinRoomRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/join`, request).pipe(
      tap(() => this.saveToLocalStorage(id, 'Unknown Room')) // Name will be updated on next get
    );
  }

  vote(id: string, request: VoteRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/vote`, request);
  }

  resetVotes(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/reset`, {});
  }

  deleteRoom(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.removeFromLocalStorage(id))
    );
  }

  getActiveRooms(): ActiveRoom[] {
    const rooms = localStorage.getItem(this.storageKey);
    return rooms ? JSON.parse(rooms) : [];
  }

  private saveToLocalStorage(id: string, name: string): void {
    let rooms = this.getActiveRooms();
    if (!rooms.find(r => r.id === id)) {
      rooms.push({ id, name });
      localStorage.setItem(this.storageKey, JSON.stringify(rooms));
    } else if (name !== 'Unknown Room') {
        const room = rooms.find(r => r.id === id);
        if(room) room.name = name;
        localStorage.setItem(this.storageKey, JSON.stringify(rooms));
    }
  }

  private removeFromLocalStorage(id: string): void {
    let rooms = this.getActiveRooms();
    rooms = rooms.filter(r => r.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(rooms));
  }
}
