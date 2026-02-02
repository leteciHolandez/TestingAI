import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { RoomService } from '../../services/room.service';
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
        <button (click)="createRoom()" [disabled]="!roomName || !userName">Create Room</button>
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
    .create-room { margin-bottom: 40px; border: 1px solid #ccc; padding: 20px; border-radius: 8px; }
    input { display: block; margin-bottom: 10px; padding: 8px; width: 100%; box-sizing: border-box; }
    button { padding: 10px 20px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
    button:disabled { background-color: #ccc; }
    ul { list-style: none; padding: 0; }
    li { margin-bottom: 10px; }
    a { text-decoration: none; color: #007bff; font-weight: bold; }
  `]
})
export class HomeComponent implements OnInit {
  roomName = '';
  userName = '';
  activeRooms: ActiveRoom[] = [];

  constructor(private roomService: RoomService, private router: Router) {}

  ngOnInit(): void {
    this.activeRooms = this.roomService.getActiveRooms();
  }

  createRoom(): void {
    this.roomService.createRoom({ name: this.roomName, userName: this.userName })
      .subscribe(id => {
        this.router.navigate(['/room', id]);
      });
  }
}
