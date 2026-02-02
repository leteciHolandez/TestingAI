import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RoomService } from '../../core/services/room.service';
import { StorageService } from '../../core/services/storage.service';
import { StoredRoom } from '../../core/models/room.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="home-container">
      <h1>Scrum Poker</h1>

      <div class="create-room-section">
        <h2>Create a New Room</h2>
        <form (ngSubmit)="createRoom()">
          <div class="form-group">
            <label for="roomName">Room Name</label>
            <input
              id="roomName"
              type="text"
              [(ngModel)]="roomName"
              name="roomName"
              placeholder="Enter room name"
              required
            />
          </div>
          <div class="form-group">
            <label for="adminName">Your Name</label>
            <input
              id="adminName"
              type="text"
              [(ngModel)]="adminName"
              name="adminName"
              placeholder="Enter your name"
              required
            />
          </div>
          <button type="submit" [disabled]="!roomName || !adminName || isCreating">
            {{ isCreating ? 'Creating...' : 'Create Room' }}
          </button>
        </form>
      </div>

      @if (storedRooms.length > 0) {
        <div class="my-rooms-section">
          <h2>My Rooms</h2>
          <div class="rooms-list">
            @for (room of storedRooms; track room.id) {
              <div class="room-card" (click)="openRoom(room.id)">
                <div class="room-name">{{ room.name }}</div>
                <div class="room-info">
                  @if (room.isAdmin) {
                    <span class="admin-badge">Admin</span>
                  }
                  <span class="joined-date">Joined {{ formatDate(room.joinedAt) }}</span>
                </div>
              </div>
            }
          </div>
        </div>
      }

      @if (error) {
        <div class="error-message">{{ error }}</div>
      }
    </div>
  `,
  styles: [`
    .home-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    h1 {
      text-align: center;
      color: #2c3e50;
      margin-bottom: 40px;
    }

    h2 {
      color: #34495e;
      margin-bottom: 20px;
    }

    .create-room-section {
      background: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      margin-bottom: 30px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      color: #555;
      font-weight: 500;
    }

    input {
      width: 100%;
      padding: 12px;
      border: 2px solid #ddd;
      border-radius: 8px;
      font-size: 16px;
      transition: border-color 0.2s;
      box-sizing: border-box;
    }

    input:focus {
      outline: none;
      border-color: #3498db;
    }

    button {
      width: 100%;
      padding: 14px;
      background: #3498db;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }

    button:hover:not(:disabled) {
      background: #2980b9;
    }

    button:disabled {
      background: #bdc3c7;
      cursor: not-allowed;
    }

    .my-rooms-section {
      background: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .rooms-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .room-card {
      padding: 16px;
      border: 2px solid #ecf0f1;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .room-card:hover {
      border-color: #3498db;
      background: #f8f9fa;
    }

    .room-name {
      font-weight: 600;
      color: #2c3e50;
      margin-bottom: 8px;
    }

    .room-info {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 14px;
      color: #7f8c8d;
    }

    .admin-badge {
      background: #27ae60;
      color: white;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 12px;
    }

    .error-message {
      margin-top: 20px;
      padding: 12px;
      background: #e74c3c;
      color: white;
      border-radius: 8px;
      text-align: center;
    }
  `]
})
export class HomeComponent implements OnInit {
  roomName = '';
  adminName = '';
  isCreating = false;
  error = '';
  storedRooms: StoredRoom[] = [];

  constructor(
    private roomService: RoomService,
    private storageService: StorageService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadStoredRooms();
  }

  loadStoredRooms(): void {
    this.storedRooms = this.storageService.getStoredRooms();
  }

  createRoom(): void {
    if (!this.roomName || !this.adminName) return;

    this.isCreating = true;
    this.error = '';

    this.roomService.createRoom({
      roomName: this.roomName,
      adminName: this.adminName
    }).subscribe({
      next: (response) => {
        this.storageService.saveRoom({
          id: response.room.id,
          name: response.room.name,
          participantId: response.adminParticipantId,
          isAdmin: true,
          joinedAt: new Date().toISOString()
        });
        this.router.navigate(['/room', response.room.id]);
      },
      error: (err) => {
        this.error = err.error?.error || 'Failed to create room';
        this.isCreating = false;
      }
    });
  }

  openRoom(roomId: string): void {
    this.router.navigate(['/room', roomId]);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  }
}
