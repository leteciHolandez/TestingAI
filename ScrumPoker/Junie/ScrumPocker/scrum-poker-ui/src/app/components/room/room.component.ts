import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ScrumPokerService } from '../../services/scrum-poker.service';
import { Room } from '../../models/room.model';
import { interval, Subscription, switchMap } from 'rxjs';

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="room-container" *ngIf="room">
      <h1>{{ room.name }}</h1>
      <p>Share this link: {{ currentUrl }}</p>

      <div class="join-form" *ngIf="!isJoined">
        <input [(ngModel)]="userName" placeholder="Your Name" />
        <button (click)="joinRoom()" [disabled]="!userName">Join Room</button>
      </div>

      <div class="voting-area" *ngIf="isJoined">
        <h3>Vote:</h3>
        <div class="cards">
          <button *ngFor="let v of voteValues" (click)="vote(v)" [class.selected]="myVote === v">
            {{ v === 'infinity' ? '∞' : v }}
          </button>
        </div>
      </div>

      <div class="participants">
        <h3>Participants:</h3>
        <ul>
          <li *ngFor="let p of room.participants">
            {{ p.name }}:
            <span [class.voted]="p.currentVote">
              {{ allVoted ? (p.currentVote === 'infinity' ? '∞' : p.currentVote || '?') : (p.currentVote ? '✓' : '?') }}
            </span>
          </li>
        </ul>
      </div>

      <div class="admin-actions" *ngIf="isAdmin">
        <button (click)="resetVotes()">Reset Votes</button>
        <button (click)="deleteRoom()" class="danger">Delete Room</button>
      </div>
    </div>
  `,
  styles: [`
    .room-container { padding: 20px; }
    .cards { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
    .cards button { width: 60px; height: 90px; font-size: 1.2rem; cursor: pointer; }
    .cards button.selected { background-color: #007bff; color: white; border: none; }
    .voted { color: green; font-weight: bold; }
    .admin-actions { margin-top: 30px; display: flex; gap: 10px; }
    .danger { background-color: #dc3545; color: white; border: none; padding: 5px 10px; cursor: pointer; }
  `]
})
export class RoomComponent implements OnInit, OnDestroy {
  room: Room | null = null;
  roomId: string = '';
  userName: string = '';
  isJoined = false;
  voteValues = ['0.5', '1', '3', '5', '8', '15', 'infinity'];
  myVote: string | null = null;
  private pollSubscription?: Subscription;

  constructor(private route: ActivatedRoute, private service: ScrumPokerService, private router: Router) {
    this.roomId = this.route.snapshot.params['id'];
  }

  get currentUrl() { return window.location.href; }
  get allVoted() { return this.room?.participants.every(p => p.currentVote != null); }
  get isAdmin() {
    const userId = this.getUserIdFromCookie();
    return this.room?.adminId === userId;
  }

  ngOnInit() {
    this.checkIfJoined();
    this.startPolling();
  }

  ngOnDestroy() {
    this.pollSubscription?.unsubscribe();
  }

  checkIfJoined() {
    const userId = this.getUserIdFromCookie();
    this.service.getRoom(this.roomId).subscribe(room => {
      this.room = room;
      if (room.participants.some(p => p.id === userId)) {
        this.isJoined = true;
        this.myVote = room.participants.find(p => p.id === userId)?.currentVote || null;
      }
    });
  }

  startPolling() {
    this.pollSubscription = interval(2000).pipe(
      switchMap(() => this.service.getRoom(this.roomId))
    ).subscribe(room => {
      this.room = room;
      const userId = this.getUserIdFromCookie();
      this.myVote = room.participants.find(p => p.id === userId)?.currentVote || null;
    });
  }

  joinRoom() {
    this.service.joinRoom(this.roomId, this.userName).subscribe(() => {
      this.isJoined = true;
      this.checkIfJoined();
    });
  }

  vote(value: string) {
    this.service.vote(this.roomId, value).subscribe(() => {
      this.myVote = value;
    });
  }

  resetVotes() {
    this.service.resetVotes(this.roomId).subscribe();
  }

  deleteRoom() {
    if (confirm('Are you sure you want to delete this room?')) {
      this.service.deleteRoom(this.roomId).subscribe(() => {
        this.router.navigate(['/']);
      });
    }
  }

  private getUserIdFromCookie(): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ScrumPokerUserId=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  }
}
