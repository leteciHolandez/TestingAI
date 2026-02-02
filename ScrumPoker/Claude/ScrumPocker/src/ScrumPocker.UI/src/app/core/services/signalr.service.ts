import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import * as signalR from '@microsoft/signalr';
import { environment } from '../../../environments/environment';

export interface ParticipantJoinedMessage {
  participantId: string;
  participantName: string;
}

export interface VoteUpdatedMessage {
  participantId: string;
  hasVoted: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class SignalRService implements OnDestroy {
  private hubConnection: signalR.HubConnection | null = null;
  private currentRoomId: string | null = null;

  public participantJoined$ = new Subject<ParticipantJoinedMessage>();
  public voteUpdated$ = new Subject<VoteUpdatedMessage>();
  public votesReset$ = new Subject<void>();
  public roomDeleted$ = new Subject<void>();

  async connect(): Promise<void> {
    if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(environment.hubUrl, {
        withCredentials: true
      })
      .withAutomaticReconnect()
      .build();

    this.registerHandlers();

    await this.hubConnection.start();
  }

  private registerHandlers(): void {
    if (!this.hubConnection) return;

    this.hubConnection.on('ParticipantJoined', (message: ParticipantJoinedMessage) => {
      this.participantJoined$.next(message);
    });

    this.hubConnection.on('VoteUpdated', (message: VoteUpdatedMessage) => {
      this.voteUpdated$.next(message);
    });

    this.hubConnection.on('VotesReset', () => {
      this.votesReset$.next();
    });

    this.hubConnection.on('RoomDeleted', () => {
      this.roomDeleted$.next();
    });
  }

  async joinRoom(roomId: string): Promise<void> {
    await this.connect();

    if (this.currentRoomId && this.currentRoomId !== roomId) {
      await this.leaveRoom(this.currentRoomId);
    }

    await this.hubConnection?.invoke('JoinRoom', roomId);
    this.currentRoomId = roomId;
  }

  async leaveRoom(roomId: string): Promise<void> {
    if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
      await this.hubConnection.invoke('LeaveRoom', roomId);
    }
    if (this.currentRoomId === roomId) {
      this.currentRoomId = null;
    }
  }

  async disconnect(): Promise<void> {
    if (this.currentRoomId) {
      await this.leaveRoom(this.currentRoomId);
    }
    await this.hubConnection?.stop();
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
