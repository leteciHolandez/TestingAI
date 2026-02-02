import { Injectable } from '@angular/core';
import { StoredRoom } from '../models/room.model';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly ROOMS_KEY = 'scrum_poker_rooms';

  getStoredRooms(): StoredRoom[] {
    const data = localStorage.getItem(this.ROOMS_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveRoom(room: StoredRoom): void {
    const rooms = this.getStoredRooms();
    const existingIndex = rooms.findIndex(r => r.id === room.id);

    if (existingIndex >= 0) {
      rooms[existingIndex] = room;
    } else {
      rooms.push(room);
    }

    localStorage.setItem(this.ROOMS_KEY, JSON.stringify(rooms));
  }

  removeRoom(roomId: string): void {
    const rooms = this.getStoredRooms().filter(r => r.id !== roomId);
    localStorage.setItem(this.ROOMS_KEY, JSON.stringify(rooms));
  }

  getRoom(roomId: string): StoredRoom | undefined {
    return this.getStoredRooms().find(r => r.id === roomId);
  }
}
