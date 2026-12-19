import type {
  ClientWsMessage,
  OnlineInputFrame,
  OnlineMatchSnapshot,
  OnlinePlayerPayload,
  ServerWsMessage,
} from './onlineProtocol';
import type { OnlineGameMode } from './types';

export type OnlineLobbyStatus =
  | 'idle'
  | 'connecting'
  | 'searching'
  | 'waiting_friend'
  | 'matched'
  | 'playing'
  | 'opponent_left'
  | 'error';

export interface OnlineClientHandlers {
  onStatusChange: (status: OnlineLobbyStatus, detail?: string) => void;
  onRoomCreated: (roomCode: string, mode: OnlineGameMode) => void;
  onMatchStart: (payload: {
    roomCode: string;
    mode: OnlineGameMode;
    side: 'home' | 'away';
    homeProfile: OnlinePlayerPayload;
    awayProfile: OnlinePlayerPayload;
  }) => void;
  onSnapshot: (snapshot: OnlineMatchSnapshot) => void;
  onOpponentLeft: (awardedWin: boolean) => void;
  onPingMs: (ms: number) => void;
  onEmote?: (payload: { side: 'home' | 'away'; senderName: string; emoji: string }) => void;
}

const TOKEN_STORAGE_KEY = 'ahmedhanyfc_player_token_v1';

function getOrCreatePlayerToken(): string {
  try {
    const existing = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (existing) return existing;
    const token = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    return token;
  } catch {
    return `p_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export class OnlineMatchClient {
  private ws: WebSocket | null = null;
  private handlers: OnlineClientHandlers;
  private playerToken = getOrCreatePlayerToken();
  private pingTimer: number | null = null;
  private inputSeq = 0;
  private activeRoomCode: string | null = null;
  private lastProfile: OnlinePlayerPayload | null = null;
  private intentionalClose = false;

  constructor(handlers: OnlineClientHandlers) {
    this.handlers = handlers;
  }

  private getWsUrl(): string {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  private ensureConnected(onOpenAction: () => void): void {
    this.intentionalClose = false;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      onOpenAction();
      return;
    }

    if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
      this.ws.addEventListener('open', onOpenAction, { once: true });
      return;
    }

    this.handlers.onStatusChange('connecting');
    const ws = new WebSocket(this.getWsUrl());
    this.ws = ws;

    ws.onopen = () => {
      this.startPingLoop();
      onOpenAction();
    };

    ws.onmessage = (ev) => {
      let msg: ServerWsMessage;
      try {
        msg = JSON.parse(String(ev.data)) as ServerWsMessage;
      } catch {
        return;
      }
      this.handleServerMessage(msg);
    };

    ws.onerror = () => {
      this.handlers.onStatusChange('error', 'WebSocket connection error');
    };

    ws.onclose = () => {
      this.stopPingLoop();
      if (!this.intentionalClose && this.activeRoomCode && this.lastProfile) {
        // Auto-reconnect into active room
        setTimeout(() => {
          if (!this.intentionalClose && this.activeRoomCode && this.lastProfile) {
            this.joinRoom(this.activeRoomCode, this.lastProfile);
          }
        }, 1200);
      }
    };
  }

  private handleServerMessage(msg: ServerWsMessage): void {
    switch (msg.type) {
      case 'queue:waiting':
        this.handlers.onStatusChange('searching');
        break;
      case 'room:created':
        this.activeRoomCode = msg.roomCode;
        this.handlers.onStatusChange('waiting_friend', msg.roomCode);
        this.handlers.onRoomCreated(msg.roomCode, msg.mode);
        break;
      case 'room:matched':
        this.activeRoomCode = msg.roomCode;
        this.handlers.onStatusChange('matched', msg.roomCode);
        break;
      case 'match:start':
        this.activeRoomCode = msg.roomCode;
        this.handlers.onStatusChange('playing', msg.roomCode);
        this.handlers.onMatchStart(msg);
        break;
      case 'match:snapshot':
        this.handlers.onSnapshot(msg.snapshot);
        if (msg.snapshot.phase === 'fulltime') {
          this.activeRoomCode = null;
        }
        break;
      case 'room:opponent_left':
        this.activeRoomCode = null;
        this.handlers.onStatusChange('opponent_left');
        this.handlers.onOpponentLeft(msg.awardedWin);
        break;
      case 'room:error':
        this.handlers.onStatusChange('error', msg.message);
        break;
      case 'match:emote':
        this.handlers.onEmote?.({
          side: msg.side,
          senderName: msg.senderName,
          emoji: msg.emoji,
        });
        break;
      case 'pong':
        this.handlers.onPingMs(Math.max(1, Math.round(performance.now() - msg.t)));
        break;
    }
  }

  private send(msg: ClientWsMessage): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify(msg));
  }

  private startPingLoop(): void {
    this.stopPingLoop();
    this.pingTimer = window.setInterval(() => {
      this.send({ type: 'ping', t: performance.now() });
    }, 3000);
  }

  private stopPingLoop(): void {
    if (this.pingTimer !== null) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  quickJoin(mode: OnlineGameMode, profile: OnlinePlayerPayload): void {
    this.lastProfile = profile;
    this.activeRoomCode = null;
    this.ensureConnected(() => {
      this.send({
        type: 'match:quick_join',
        mode,
        playerToken: this.playerToken,
        profile,
      });
    });
  }

  cancelQuickJoin(): void {
    this.send({ type: 'match:quick_cancel' });
    this.handlers.onStatusChange('idle');
  }

  createRoom(mode: OnlineGameMode, profile: OnlinePlayerPayload): void {
    this.lastProfile = profile;
    this.ensureConnected(() => {
      this.send({
        type: 'room:create',
        mode,
        playerToken: this.playerToken,
        profile,
      });
    });
  }

  joinRoom(roomCode: string, profile: OnlinePlayerPayload): void {
    this.lastProfile = profile;
    this.ensureConnected(() => {
      this.send({
        type: 'room:join',
        roomCode: roomCode.trim().toUpperCase(),
        playerToken: this.playerToken,
        profile,
      });
    });
  }

  sendInput(input: Omit<OnlineInputFrame, 'seq'>): void {
    this.inputSeq += 1;
    this.send({
      type: 'input:frame',
      frame: { ...input, seq: this.inputSeq },
    });
  }

  sendSubstitution(starterIndex: number, subIndex: number): void {
    this.send({ type: 'sub:swap', starterIndex, subIndex });
  }

  sendEmote(emoji: string): void {
    this.send({ type: 'emote:send', emoji });
  }

  leaveRoom(): void {
    this.activeRoomCode = null;
    this.send({ type: 'room:leave' });
    this.handlers.onStatusChange('idle');
  }

  dispose(): void {
    this.intentionalClose = true;
    this.activeRoomCode = null;
    this.stopPingLoop();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
