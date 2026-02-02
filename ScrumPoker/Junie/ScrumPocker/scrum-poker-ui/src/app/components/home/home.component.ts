import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ScrumPokerService } from '../../services/scrum-poker.service';
import { ActiveRoom } from '../../models/room.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="home-container">
      <h1>Scrum Poker</h1>

      <div class="create-room">
        <h2>Create New Room</h2>
        <input [(ngModel)]="roomName" placeholder="Room Name" />
        <input [(ngModel)]="userName" placeholder="Your Name" />
        <button (click)="createRoom()" [disabled]="!roomName || !userName">Create</button>
      </div>

      <div class="active-rooms" *ngIf="activeRooms.length > 0">
        <h2>Your Active Rooms</h2>
        <ul>
          <li *ngFor="let room of activeRooms">
            <a [routerLink]="['/room', room.id]">{{ room.name }}</a>
          </li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .home-container { padding: 20px; max-width: 600px; margin: 0 auto; }
    .create-room { margin-bottom: 30px; display: flex; flex-direction: column; gap: 10px; }
    .active-rooms ul { list-style: none; padding: 0; }
    .active-rooms li { margin-bottom: 10px; }
  `]
})
export class HomeComponent implements OnInit {
  roomName = '';
  userName = '';
  activeRooms: ActiveRoom[] = [];

  constructor(private service: ScrumPokerService, private router: Router) {}

  ngOnInit() {
    this.loadActiveRooms();
  }

  loadActiveRooms() {
    const saved = localStorage.getItem('activeRooms');
    if (saved) {
      this.activeRooms = JSON.parse(saved);
    }
  }

  createRoom() {
    this.service.createRoom(this.roomName, this.userName).subscribe(roomId => {
      const newRoom: ActiveRoom = { id: roomId, name: this.roomName };
      this.activeRooms.push(newRoom);
      localStorage.setItem('activeRooms', JSON.stringify(this.activeRooms));
      this.router.navigate(['/room', roomId]);
    });
  }
}
