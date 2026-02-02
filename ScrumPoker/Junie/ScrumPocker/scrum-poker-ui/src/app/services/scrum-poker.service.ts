import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room } from '../models/room.model';

@Injectable({
  providedIn: 'root'
})
export class ScrumPokerService {
  private apiUrl = 'http://localhost:5244/api/rooms';

  constructor(private http: HttpClient) {}

  createRoom(name: string, userName: string): Observable<string> {
    return this.http.post<string>(this.apiUrl, { name, userName }, { withCredentials: true });
  }

  getRoom(id: string): Observable<Room> {
    return this.http.get<Room>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }

  joinRoom(id: string, userName: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/join`, { userName }, { withCredentials: true });
  }

  vote(id: string, voteValue: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/vote`, { voteValue }, { withCredentials: true });
  }

  resetVotes(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/reset`, {}, { withCredentials: true });
  }

  deleteRoom(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }
}
