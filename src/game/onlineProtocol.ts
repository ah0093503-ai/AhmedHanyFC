import type {
  OnlineGameMode,
  OnlineSquadSlot,
  SetPieceResult,
  SetPieceState,
  TeamKitConfig,
} from './types';

export interface OnlinePlayerPayload {
  displayName: string;
  teamKit: TeamKitConfig;
  squad: {
    starters: OnlineSquadSlot[];
    subs: OnlineSquadSlot[];
  };
}

export interface OnlineInputFrame {
  seq: number;
  moveX: number;
  moveZ: number;
  sprint: boolean;
  action?: 'pass' | 'through' | 'cross' | 'shoot' | 'skill' | 'switch' | 'dive_left' | 'dive_center' | 'dive_right';
  power?: number;
  finesse?: boolean;
  press?: boolean;
}

export interface OnlinePlayerSnapshot {
  id: string;
  name: string;
  number: number;
  team: 'home' | 'away';
  role: 'gk' | 'def' | 'mid' | 'fwd';
  photoUrl: string | null;
  skin: string;
  hair: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  facing: number;
  stamina: number;
  slideTimer: number;
  skillTimer: number;
  diveTilt: number;
  isActive: boolean;
}

export interface OnlineMatchSnapshot {
  tick: number;
  phase: 'countdown' | 'playing' | 'goal' | 'fulltime';
  mode: OnlineGameMode;
  timeRemaining: number;
  countdownValue: number;
  homeScore: number;
  awayScore: number;
  lastScorerName: string;
  lastScorerTeam: 'home' | 'away' | null;
  ball: {
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    carrierId: string | null;
  };
  players: OnlinePlayerSnapshot[];
  setPieceRound: number;
  setPieceMaxRounds: number;
  setPieceTurn: 'home' | 'away';
  setPieceState: SetPieceState;
  homeKickResults: SetPieceResult[];
  awayKickResults: SetPieceResult[];
  homeSubsUsed: number;
  awaySubsUsed: number;
}

export type ClientWsMessage =
  | {
      type: 'match:quick_join';
      mode: OnlineGameMode;
      playerToken: string;
      profile: OnlinePlayerPayload;
    }
  | {
      type: 'match:quick_cancel';
    }
  | {
      type: 'room:create';
      mode: OnlineGameMode;
      playerToken: string;
      profile: OnlinePlayerPayload;
    }
  | {
      type: 'room:join';
      roomCode: string;
      playerToken: string;
      profile: OnlinePlayerPayload;
    }
  | {
      type: 'room:leave';
    }
  | {
      type: 'room:ready';
    }
  | {
      type: 'input:frame';
      frame: OnlineInputFrame;
    }
  | {
      type: 'sub:swap';
      starterIndex: number;
      subIndex: number;
    }
  | {
      type: 'emote:send';
      emoji: string;
    }
  | {
      type: 'ping';
      t: number;
    };

export type ServerWsMessage =
  | {
      type: 'queue:waiting';
      mode: OnlineGameMode;
      queueSize: number;
    }
  | {
      type: 'room:created';
      roomCode: string;
      mode: OnlineGameMode;
    }
  | {
      type: 'room:matched';
      roomCode: string;
      mode: OnlineGameMode;
      side: 'home' | 'away';
      homeProfile: OnlinePlayerPayload;
      awayProfile: OnlinePlayerPayload;
    }
  | {
      type: 'match:start';
      roomCode: string;
      mode: OnlineGameMode;
      side: 'home' | 'away';
      homeProfile: OnlinePlayerPayload;
      awayProfile: OnlinePlayerPayload;
    }
  | {
      type: 'match:snapshot';
      snapshot: OnlineMatchSnapshot;
    }
  | {
      type: 'room:opponent_left';
      reason: 'disconnected' | 'left';
      awardedWin: boolean;
    }
  | {
      type: 'room:error';
      message: string;
      code: 'ROOM_NOT_FOUND' | 'ROOM_FULL' | 'INVALID_PAYLOAD';
    }
  | {
      type: 'match:emote';
      side: 'home' | 'away';
      senderName: string;
      emoji: string;
    }
  | {
      type: 'pong';
      t: number;
    };
