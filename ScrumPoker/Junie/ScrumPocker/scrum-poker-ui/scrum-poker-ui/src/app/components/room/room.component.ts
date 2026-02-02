import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RoomService } from '../../services/room.service';
import { Room, Participant } from '../../models/room.model';
import { interval, Subscription, switchMap, catchError, of } from 'rxjs';

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="room-container" *ngIf="room">
      <h1>{{ room.name }}</h1>
      <p>Share this link to invite others: <code>{{ currentUrl }}</code></p>

      <div *ngIf="!isJoined" class="join-form">
        <h2>Join Room</h2>
        <input [(ngModel)]="userName" placeholder="Your Name" />
        <button (click)="join()" [disabled]="!userName">Join</button>
      </div>

      <div *ngIf="isJoined">
        <div class="voting-cards">
          <h2>Vote</h2>
          <div class="cards">
            <button *ngFor="let val of voteValues"
                    (click)="vote(val)"
                    [class.selected]="myVote === val">
              {{ val }}
            </button>
          </div>
        </div>

        <div class="participants">
          <h2>Participants</h2>
          <ul>
            <li *ngFor="let p of room.participants">
              <span class="participant-name">{{ p.name }}</span>
              <span class="participant-vote">
                {{ p.currentVote ? (isVotingFinished ? p.currentVote : '✓') : '...' }}
              </span>
            </li>
          </ul>
        </div>

        <div class="admin-actions" *ngIf="isAdmin">
          <h2>Admin Actions</h2>
          <button (click)="resetVotes()">Reset Votes</button>
          <button (click)="deleteRoom()" class="danger">Delete Room</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .room-container { padding: 20px; max-width: 800px; margin: 0 auto; }
    .cards { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 30px; }
    .cards button { width: 60px; height: 90px; font-size: 1.2rem; border: 1px solid #007bff; border-radius: 8px; background: white; cursor: pointer; }
    .cards button.selected { background: #007bff; color: white; }
    .participants ul { list-style: none; padding: 0; }
    .participants li { display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid #eee; }
    .participant-vote { font-weight: bold; }
    .admin-actions { margin-top: 40px; padding-top: 20px; border-top: 2px solid #eee; }
    .admin-actions button { margin-right: 10px; padding: 10px 20px; cursor: pointer; }
    button.danger { background-color: #dc3545; color: white; border: none; }
    code { background: #f4f4f4; padding: 5px; border-radius: 4px; }
  `]
})
export class RoomComponent implements OnInit, OnDestroy {
  room: Room | null = null;
  userName = '';
  isJoined = false;
  voteValues = ['0.5', '1', '3', '5', '8', '15', 'infinity'];
  myVote: string | null = null;
  currentUrl = '';
  private pollSubscription: Subscription | null = null;
  private userId: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService
  ) {
    this.currentUrl = window.location.href;
  }

  ngOnInit(): void {
    const roomId = this.route.snapshot.paramMap.get('id');
    if (!roomId) {
      this.router.navigate(['/']);
      return;
    }

    this.userId = this.getCookie('ScrumPokerUserId');

    this.refreshRoom(roomId);

    // Start polling for updates
    this.pollSubscription = interval(2000).pipe(
      switchMap(() => this.roomService.getRoom(roomId).pipe(
        catchError(err => {
          if (err.status === 404) {
            alert('Room deleted');
            this.router.navigate(['/']);
          }
          return of(null);
        })
      ))
    ).subscribe(room => {
      if (room) {
        this.room = room;
        this.checkIfJoined();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.pollSubscription) {
      this.pollSubscription.unsubscribe();
    }
  }

  refreshRoom(id: string): void {
    this.roomService.getRoom(id).subscribe(room => {
      this.room = room;
      this.checkIfJoined();
    });
  }

  checkIfJoined(): void {
    if (!this.room || !this.userId) return;
    const participant = this.room.participants.find(p => p.id === this.userId);
    if (participant) {
      this.isJoined = true;
      this.myVote = participant.currentVote;
    }
  }

  get isAdmin(): boolean {
    return this.room !== null && this.userId !== null && this.room.adminId === this.userId;
  }

  get isVotingFinished(): boolean {
    return this.room !== null && this.room.participants.every(p => p.currentVote !== null);
  }

  join(): void {
    if (!this.room) return;
    this.roomService.joinRoom(this.room.id, { userName: this.userName }).subscribe(() => {
      this.userId = this.getCookie('ScrumPokerUserId');
      this.isJoined = true;
      this.refreshRoom(this.room!.id);
    });
  }

  vote(val: string): void {
    if (!this.room) return;
    this.roomService.vote(this.room.id, { voteValue: val }).subscribe(() => {
      this.myVote = val;
      this.refreshRoom(this.room!.id);
    });
  }

  resetVotes(): void {
    if (!this.room) return;
    this.roomService.resetVotes(this.room.id).subscribe(() => {
      this.myVote = null;
      this.refreshRoom(this.room!.id);
    });
  }

  deleteRoom(): void {
    if (!this.room) return;
    if (confirm('Are you sure you want to delete this room?')) {
      this.roomService.deleteRoom(this.room.id).subscribe(() => {
        this.router.navigate(['/']);
      });
    }
  }

  private getCookie(name: string): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  }
}
