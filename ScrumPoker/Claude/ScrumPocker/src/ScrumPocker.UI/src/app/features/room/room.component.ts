import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { RoomService } from '../../core/services/room.service';
import { SignalRService } from '../../core/services/signalr.service';
import { StorageService } from '../../core/services/storage.service';
import { Room, RoomStatus } from '../../core/models/room.model';
import { VotingCardComponent } from '../../shared/components/voting-card/voting-card.component';

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [CommonModule, FormsModule, VotingCardComponent],
  template: `
    <div class="room-container">
      @if (isLoading) {
        <div class="loading">Loading room...</div>
      } @else if (needsToJoin) {
        <div class="join-section">
          <h2>Join Room: {{ room?.name }}</h2>
          <form (ngSubmit)="joinRoom()">
            <div class="form-group">
              <label for="participantName">Your Name</label>
              <input
                id="participantName"
                type="text"
                [(ngModel)]="participantName"
                name="participantName"
                placeholder="Enter your name"
                required
              />
            </div>
            <button type="submit" [disabled]="!participantName || isJoining">
              {{ isJoining ? 'Joining...' : 'Join Room' }}
            </button>
          </form>
          @if (error) {
            <div class="error-message">{{ error }}</div>
          }
        </div>
      } @else if (room) {
        <div class="room-header">
          <h1>{{ room.name }}</h1>
          <div class="room-actions">
            <button class="copy-link-btn" (click)="copyLink()">
              {{ linkCopied ? 'Copied!' : 'Copy Link' }}
            </button>
            @if (isAdmin) {
              <button class="reset-btn" (click)="resetVotes()" [disabled]="isResetting">
                {{ isResetting ? 'Resetting...' : 'Reset Votes' }}
              </button>
              <button class="delete-btn" (click)="deleteRoom()" [disabled]="isDeleting">
                {{ isDeleting ? 'Deleting...' : 'Delete Room' }}
              </button>
            }
          </div>
        </div>

        <div class="voting-section">
          <h2>Your Vote</h2>
          <div class="voting-cards">
            @for (value of votingValues; track value) {
              <app-voting-card
                [value]="value"
                [isSelected]="selectedVote === value"
                (selected)="vote($event)"
              ></app-voting-card>
            }
          </div>
        </div>

        <div class="participants-section">
          <h2>Participants ({{ room.participants.length }})</h2>
          <div class="participants-grid">
            @for (participant of room.participants; track participant.id) {
              <div class="participant-card" [class.voted]="participant.hasVoted">
                <div class="participant-name">
                  {{ participant.name }}
                  @if (participant.isAdmin) {
                    <span class="admin-badge">Admin</span>
                  }
                  @if (participant.id === currentParticipantId) {
                    <span class="you-badge">You</span>
                  }
                </div>
                <div class="participant-vote">
                  @if (participant.hasVoted) {
                    <span class="vote-value">{{ participant.vote }}</span>
                  } @else {
                    <span class="not-voted">?</span>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        @if (error) {
          <div class="error-message">{{ error }}</div>
        }
      }
    </div>
  `,
  styles: [`
    .room-container {
      max-width: 900px;
      margin: 0 auto;
      padding: 20px;
    }

    .loading {
      text-align: center;
      padding: 60px;
      font-size: 18px;
      color: #7f8c8d;
    }

    .join-section {
      max-width: 400px;
      margin: 60px auto;
      background: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .join-section h2 {
      text-align: center;
      margin-bottom: 24px;
      color: #2c3e50;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      color: #555;
      font-weight: 500;
    }

    .form-group input {
      width: 100%;
      padding: 12px;
      border: 2px solid #ddd;
      border-radius: 8px;
      font-size: 16px;
      box-sizing: border-box;
    }

    .form-group input:focus {
      outline: none;
      border-color: #3498db;
    }

    .join-section button {
      width: 100%;
      padding: 14px;
      background: #3498db;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
    }

    .join-section button:disabled {
      background: #bdc3c7;
      cursor: not-allowed;
    }

    .room-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .room-header h1 {
      color: #2c3e50;
      margin: 0;
    }

    .room-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .room-actions button {
      padding: 10px 20px;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }

    .copy-link-btn {
      background: #9b59b6;
      color: white;
    }

    .copy-link-btn:hover {
      background: #8e44ad;
    }

    .reset-btn {
      background: #f39c12;
      color: white;
    }

    .reset-btn:hover:not(:disabled) {
      background: #d68910;
    }

    .delete-btn {
      background: #e74c3c;
      color: white;
    }

    .delete-btn:hover:not(:disabled) {
      background: #c0392b;
    }

    .room-actions button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .voting-section {
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      margin-bottom: 24px;
    }

    .voting-section h2 {
      color: #34495e;
      margin-bottom: 20px;
    }

    .voting-cards {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      justify-content: center;
    }

    .participants-section {
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .participants-section h2 {
      color: #34495e;
      margin-bottom: 20px;
    }

    .participants-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
    }

    .participant-card {
      padding: 16px;
      border: 2px solid #ecf0f1;
      border-radius: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: all 0.2s;
    }

    .participant-card.voted {
      border-color: #27ae60;
      background: #f0fff4;
    }

    .participant-name {
      font-weight: 500;
      color: #2c3e50;
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .admin-badge {
      background: #27ae60;
      color: white;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
    }

    .you-badge {
      background: #3498db;
      color: white;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
    }

    .participant-vote {
      font-size: 24px;
      font-weight: bold;
    }

    .vote-value {
      color: #27ae60;
    }

    .not-voted {
      color: #bdc3c7;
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
export class RoomComponent implements OnInit, OnDestroy {
  room: Room | null = null;
  roomStatus: RoomStatus | null = null;
  isLoading = true;
  needsToJoin = false;
  participantName = '';
  isJoining = false;
  isResetting = false;
  isDeleting = false;
  selectedVote: string | null = null;
  linkCopied = false;
  error = '';

  votingValues = ['0.5', '1', '3', '5', '8', '15', '∞', '?'];

  private destroy$ = new Subject<void>();
  private roomId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private signalRService: SignalRService,
    private storageService: StorageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.roomId = this.route.snapshot.paramMap.get('id') || '';
    if (!this.roomId) {
      this.router.navigate(['/']);
      return;
    }

    this.loadRoom();
    this.setupSignalR();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.signalRService.leaveRoom(this.roomId);
  }

  get isAdmin(): boolean {
    return this.roomStatus?.isAdmin || false;
  }

  get currentParticipantId(): string | null {
    return this.roomStatus?.participantId || null;
  }

  private loadRoom(): void {
    this.isLoading = true;

    this.roomService.getRoomStatus(this.roomId).subscribe({
      next: (status) => {
        this.roomStatus = status;

        this.roomService.getRoom(this.roomId).subscribe({
          next: (room) => {
            this.room = room;
            this.isLoading = false;

            if (!status.isParticipant) {
              this.needsToJoin = true;
            } else {
              const participant = room.participants.find(p => p.id === status.participantId);
              if (participant?.vote) {
                this.selectedVote = participant.vote;
              }
              this.signalRService.joinRoom(this.roomId);
            }
            this.cdr.detectChanges();
          },
          error: (err) => {
            this.error = err.error?.error || 'Room not found';
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
      },
      error: () => {
        this.roomService.getRoom(this.roomId).subscribe({
          next: (room) => {
            this.room = room;
            this.needsToJoin = true;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (err) => {
            this.error = err.error?.error || 'Room not found';
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
      }
    });
  }

  private setupSignalR(): void {
    this.signalRService.participantJoined$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.refreshRoom();
      });

    this.signalRService.voteUpdated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.refreshRoom();
      });

    this.signalRService.votesReset$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.selectedVote = null;
        this.refreshRoom();
      });

    this.signalRService.roomDeleted$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.storageService.removeRoom(this.roomId);
        this.router.navigate(['/']);
      });
  }

  private refreshRoom(): void {
    this.roomService.getRoom(this.roomId).subscribe({
      next: (room) => {
        this.room = room;
        this.cdr.detectChanges();
      }
    });
  }

  joinRoom(): void {
    if (!this.participantName) return;

    this.isJoining = true;
    this.error = '';
    this.cdr.detectChanges();

    this.roomService.joinRoom(this.roomId, { participantName: this.participantName }).subscribe({
      next: (response) => {
        this.room = response.room;
        this.roomStatus = {
          isParticipant: true,
          isAdmin: false,
          participantId: response.participantId,
          adminId: null
        };
        this.needsToJoin = false;
        this.isJoining = false;

        this.storageService.saveRoom({
          id: response.room.id,
          name: response.room.name,
          participantId: response.participantId,
          isAdmin: false,
          joinedAt: new Date().toISOString()
        });

        this.signalRService.joinRoom(this.roomId);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.error?.error || 'Failed to join room';
        this.isJoining = false;
        this.cdr.detectChanges();
      }
    });
  }

  vote(value: string): void {
    this.selectedVote = value;
    this.error = '';

    this.roomService.vote(this.roomId, { vote: value }).subscribe({
      next: (room) => {
        this.room = room;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.error?.error || 'Failed to vote';
        this.cdr.detectChanges();
      }
    });
  }

  resetVotes(): void {
    this.isResetting = true;
    this.error = '';

    this.roomService.resetVotes(this.roomId).subscribe({
      next: (room) => {
        this.room = room;
        this.selectedVote = null;
        this.isResetting = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.error?.error || 'Failed to reset votes';
        this.isResetting = false;
        this.cdr.detectChanges();
      }
    });
  }

  deleteRoom(): void {
    if (!confirm('Are you sure you want to delete this room?')) return;

    this.isDeleting = true;
    this.error = '';

    this.roomService.deleteRoom(this.roomId).subscribe({
      next: () => {
        this.storageService.removeRoom(this.roomId);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.error = err.error?.error || 'Failed to delete room';
        this.isDeleting = false;
        this.cdr.detectChanges();
      }
    });
  }

  copyLink(): void {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      this.linkCopied = true;
      this.cdr.detectChanges();
      setTimeout(() => {
        this.linkCopied = false;
        this.cdr.detectChanges();
      }, 2000);
    });
  }
}
