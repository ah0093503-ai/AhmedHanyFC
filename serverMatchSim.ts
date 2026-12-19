import type {
  OnlineInputFrame,
  OnlineMatchSnapshot,
  OnlinePlayerPayload,
  OnlinePlayerSnapshot,
} from './src/game/onlineProtocol.ts';
import type {
  OnlineGameMode,
  OnlineSquadSlot,
  SetPieceResult,
  SetPieceState,
} from './src/game/types.ts';

interface SimPlayer extends OnlinePlayerSnapshot {
  homeX: number;
  homeZ: number;
  kickCooldown: number;
  stealCooldown: number;
  pacMult: number;
  shoMult: number;
  pasMult: number;
  driMult: number;
  defMult: number;
}

interface SimBall {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  carrierId: string | null;
  lastTouchTeam: 'home' | 'away' | null;
  lastTouchName: string;
}

interface PendingSideInput {
  moveX: number;
  moveZ: number;
  sprint: boolean;
  press: boolean;
  pendingAction: OnlineInputFrame['action'] | null;
  actionPower: number;
  finesse: boolean;
}

const PITCH_SPECS: Record<
  OnlineGameMode,
  { halfLength: number; halfWidth: number; goalHalfWidth: number; goalHeight: number; wallRebound: number }
> = {
  squad_5v5: { halfLength: 25, halfWidth: 15.5, goalHalfWidth: 3.5, goalHeight: 2.55, wallRebound: 0.68 },
  '2v2': { halfLength: 16.5, halfWidth: 11, goalHalfWidth: 1.05, goalHeight: 1.15, wallRebound: 0.78 },
  '1v1': { halfLength: 14.5, halfWidth: 9.2, goalHalfWidth: 0.95, goalHeight: 1.05, wallRebound: 0.84 },
  penalties: { halfLength: 25, halfWidth: 15.5, goalHalfWidth: 3.66, goalHeight: 2.44, wallRebound: 0.55 },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function makeDefaultSlot(team: 'home' | 'away', role: 'gk' | 'def' | 'mid' | 'fwd', idx: number): OnlineSquadSlot {
  const num = role === 'gk' ? 1 : idx === 1 ? 4 : idx === 2 ? 8 : idx === 3 ? 10 : 9;
  return {
    id: `${team}_${role}_${idx}`,
    name: team === 'home' ? `Home #${num}` : `Away #${num}`,
    nameAr: team === 'home' ? `لاعب #${num}` : `منافس #${num}`,
    number: num,
    ovr: 82,
    position: role.toUpperCase() as 'GK' | 'DEF' | 'MID' | 'FWD',
    photoUrl: null,
    skin: '#d9a679',
    hair: '#18181b',
    stats: { pac: 82, sho: 82, pas: 82, dri: 82, def: 78, phy: 80 },
  };
}

export class ServerMatchRoomSim {
  mode: OnlineGameMode;
  tick = 0;
  phase: 'countdown' | 'playing' | 'goal' | 'fulltime' = 'countdown';
  countdownTimer = 4.0;
  goalFreezeTimer = 0;
  timeRemaining = 120;
  homeScore = 0;
  awayScore = 0;
  lastScorerName = '';
  lastScorerTeam: 'home' | 'away' | null = null;

  players: SimPlayer[] = [];
  ball: SimBall = {
    x: 0,
    y: 0.22,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    carrierId: null,
    lastTouchTeam: null,
    lastTouchName: '',
  };

  homeProfile: OnlinePlayerPayload;
  awayProfile: OnlinePlayerPayload;
  homeActiveId = '';
  awayActiveId = '';
  homeSubsUsed = 0;
  awaySubsUsed = 0;
  homeUsedSubs = new Set<number>();
  awayUsedSubs = new Set<number>();

  homeInput: PendingSideInput = {
    moveX: 0,
    moveZ: 0,
    sprint: false,
    press: false,
    pendingAction: null,
    actionPower: 0.55,
    finesse: false,
  };
  awayInput: PendingSideInput = {
    moveX: 0,
    moveZ: 0,
    sprint: false,
    press: false,
    pendingAction: null,
    actionPower: 0.55,
    finesse: false,
  };

  // Online Penalty shootout state
  setPieceRound = 1;
  setPieceMaxRounds = 5;
  setPieceTurn: 'home' | 'away' = 'home';
  setPieceState: SetPieceState = 'aiming';
  homeKickResults: SetPieceResult[] = [];
  awayKickResults: SetPieceResult[] = [];
  setPieceTimer = 0;
  penaltyShotAimX = 0;
  penaltyShotAimY = 0.85;
  penaltyKeeperDive: 'left' | 'center' | 'right' = 'center';
  penaltyHasShot = false;
  penaltyHasKeeperDive = false;

  constructor(
    mode: OnlineGameMode,
    homeProfile: OnlinePlayerPayload,
    awayProfile: OnlinePlayerPayload,
  ) {
    this.mode = mode;
    this.homeProfile = homeProfile;
    this.awayProfile = awayProfile;
    this.timeRemaining =
      mode === '1v1' ? 90 : mode === '2v2' ? 105 : mode === 'squad_5v5' ? 120 : 180;
    this.setupPlayers();
    this.resetKickoff('home');
  }

  private setupPlayers(): void {
    this.players = [];
    const spec = PITCH_SPECS[this.mode];

    if (this.mode === '1v1') {
      const hSlot =
        this.homeProfile.squad.starters[0] ??
        makeDefaultSlot('home', 'fwd', 3);
      const aSlot =
        this.awayProfile.squad.starters[0] ??
        makeDefaultSlot('away', 'fwd', 3);
      this.players.push(this.createSimPlayer(hSlot, 'home', 'fwd', -4.2, 0, true));
      this.players.push(this.createSimPlayer(aSlot, 'away', 'fwd', 4.2, 0, true));
      this.homeActiveId = this.players[0].id;
      this.awayActiveId = this.players[1].id;
      return;
    }

    if (this.mode === '2v2') {
      const h0 = this.homeProfile.squad.starters[0] ?? makeDefaultSlot('home', 'fwd', 3);
      const h1 = this.homeProfile.squad.starters[1] ?? this.homeProfile.squad.starters[0] ?? makeDefaultSlot('home', 'mid', 2);
      const a0 = this.awayProfile.squad.starters[0] ?? makeDefaultSlot('away', 'fwd', 3);
      const a1 = this.awayProfile.squad.starters[1] ?? this.awayProfile.squad.starters[0] ?? makeDefaultSlot('away', 'mid', 2);
      const ph0 = this.createSimPlayer(h0, 'home', 'fwd', -3.8, -1.6, true);
      const ph1 = this.createSimPlayer(h1, 'home', 'def', -8.8, 1.8, false);
      const pa0 = this.createSimPlayer(a0, 'away', 'fwd', 3.8, 1.6, true);
      const pa1 = this.createSimPlayer(a1, 'away', 'def', 8.8, -1.8, false);
      ph0.id = 'h_0';
      ph1.id = 'h_1';
      pa0.id = 'a_0';
      pa1.id = 'a_1';
      this.players.push(ph0, ph1, pa0, pa1);
      this.homeActiveId = ph0.id;
      this.awayActiveId = pa0.id;
      return;
    }

    if (this.mode === 'penalties') {
      const hKicker =
        this.homeProfile.squad.starters[3] ?? makeDefaultSlot('home', 'fwd', 3);
      const aGk =
        this.awayProfile.squad.starters[0] ?? makeDefaultSlot('away', 'gk', 0);
      this.players.push(this.createSimPlayer(hKicker, 'home', 'fwd', spec.halfLength - 11.2, 0, true));
      this.players.push(this.createSimPlayer(aGk, 'away', 'gk', spec.halfLength - 0.5, 0, true));
      this.homeActiveId = this.players[0].id;
      this.awayActiveId = this.players[1].id;
      this.setPieceState = 'aiming';
      this.setPieceTimer = 10;
      return;
    }

    // squad_5v5 (5v5)
    const homeCoords: Array<{ role: 'gk' | 'def' | 'mid' | 'fwd'; x: number; z: number }> = [
      { role: 'gk', x: -spec.halfLength + 1.4, z: 0 },
      { role: 'def', x: -13.5, z: -2.2 },
      { role: 'mid', x: -6.5, z: 3.4 },
      { role: 'fwd', x: -2.8, z: -3.2 },
      { role: 'fwd', x: -2.4, z: 1.8 },
    ];
    const awayCoords: Array<{ role: 'gk' | 'def' | 'mid' | 'fwd'; x: number; z: number }> = [
      { role: 'gk', x: spec.halfLength - 1.4, z: 0 },
      { role: 'def', x: 13.5, z: 2.2 },
      { role: 'mid', x: 6.5, z: -3.4 },
      { role: 'fwd', x: 2.8, z: 3.2 },
      { role: 'fwd', x: 2.4, z: -1.8 },
    ];

    for (let i = 0; i < 5; i++) {
      const hc = homeCoords[i];
      const hSlot = this.homeProfile.squad.starters[i] ?? makeDefaultSlot('home', hc.role, i);
      const isAct = i === 3;
      const p = this.createSimPlayer(hSlot, 'home', hc.role, hc.x, hc.z, isAct);
      p.id = `h_${i}`;
      this.players.push(p);
      if (isAct) this.homeActiveId = p.id;
    }
    for (let i = 0; i < 5; i++) {
      const ac = awayCoords[i];
      const aSlot = this.awayProfile.squad.starters[i] ?? makeDefaultSlot('away', ac.role, i);
      const isAct = i === 3;
      const p = this.createSimPlayer(aSlot, 'away', ac.role, ac.x, ac.z, isAct);
      p.id = `a_${i}`;
      this.players.push(p);
      if (isAct) this.awayActiveId = p.id;
    }
  }

  private createSimPlayer(
    slot: OnlineSquadSlot,
    team: 'home' | 'away',
    role: 'gk' | 'def' | 'mid' | 'fwd',
    x: number,
    z: number,
    isActive: boolean,
  ): SimPlayer {
    const pac = clamp(slot.stats?.pac ?? 80, 50, 99);
    const sho = clamp(slot.stats?.sho ?? 80, 50, 99);
    const pas = clamp(slot.stats?.pas ?? 80, 50, 99);
    const dri = clamp(slot.stats?.dri ?? 80, 50, 99);
    const def = clamp(slot.stats?.def ?? 78, 40, 99);
    return {
      id: `${team}_${slot.id}_${Math.random().toString(36).slice(2, 6)}`,
      name: slot.name,
      number: slot.number,
      team,
      role,
      photoUrl: slot.photoUrl,
      skin: slot.skin,
      hair: slot.hair,
      x,
      y: 0,
      z,
      vx: 0,
      vz: 0,
      homeX: x,
      homeZ: z,
      facing: team === 'home' ? Math.PI / 2 : -Math.PI / 2,
      stamina: 1,
      kickCooldown: 0,
      stealCooldown: 0,
      slideTimer: 0,
      skillTimer: 0,
      diveTilt: 0,
      isActive,
      pacMult: 0.88 + (pac - 70) * 0.0085,
      shoMult: 0.88 + (sho - 70) * 0.008,
      pasMult: 0.88 + (pas - 70) * 0.008,
      driMult: 0.88 + (dri - 70) * 0.008,
      defMult: 0.88 + (def - 70) * 0.0075,
    };
  }

  applyInput(side: 'home' | 'away', frame: OnlineInputFrame): void {
    const target = side === 'home' ? this.homeInput : this.awayInput;
    const len = Math.hypot(frame.moveX, frame.moveZ);
    target.moveX = len > 1 ? frame.moveX / len : frame.moveX;
    target.moveZ = len > 1 ? frame.moveZ / len : frame.moveZ;
    target.sprint = Boolean(frame.sprint);
    target.press = Boolean(frame.press);
    if (frame.action) {
      target.pendingAction = frame.action;
      target.actionPower = clamp(frame.power ?? 0.6, 0.15, 1);
      target.finesse = Boolean(frame.finesse);
    }
  }

  applySubstitution(side: 'home' | 'away', starterIndex: number, subIndex: number): boolean {
    if (this.mode !== 'squad_5v5') return false;
    if (starterIndex < 0 || starterIndex > 4 || subIndex < 0 || subIndex > 2) return false;
    const usedSet = side === 'home' ? this.homeUsedSubs : this.awayUsedSubs;
    if (usedSet.has(subIndex)) return false;

    const profile = side === 'home' ? this.homeProfile : this.awayProfile;
    const subSlot = profile.squad.subs[subIndex];
    if (!subSlot) return false;

    const prefix = side === 'home' ? 'h_' : 'a_';
    const playerIdx = this.players.findIndex((p) => p.id === `${prefix}${starterIndex}`);
    if (playerIdx < 0) return false;
    const existing = this.players[playerIdx];
    const replacement = this.createSimPlayer(
      subSlot,
      side,
      existing.role,
      existing.x,
      existing.z,
      existing.isActive,
    );
    replacement.id = existing.id;
    replacement.homeX = existing.homeX;
    replacement.homeZ = existing.homeZ;
    replacement.facing = existing.facing;
    replacement.stamina = 1;
    this.players[playerIdx] = replacement;
    usedSet.add(subIndex);
    if (side === 'home') this.homeSubsUsed += 1;
    else this.awaySubsUsed += 1;
    return true;
  }

  private resetKickoff(kickTeam: 'home' | 'away'): void {
    this.ball.x = 0;
    this.ball.y = 0.22;
    this.ball.z = 0;
    this.ball.vx = 0;
    this.ball.vy = 0;
    this.ball.vz = 0;
    this.ball.carrierId = null;

    for (const p of this.players) {
      p.x = p.homeX;
      p.y = 0;
      p.z = p.homeZ;
      p.vx = 0;
      p.vz = 0;
      p.facing = p.team === 'home' ? Math.PI / 2 : -Math.PI / 2;
      p.slideTimer = 0;
      p.skillTimer = 0;
      p.diveTilt = 0;
    }

    if (this.mode === 'squad_5v5') {
      const kickerId = kickTeam === 'home' ? 'h_4' : 'a_4';
      const kp = this.players.find((p) => p.id === kickerId);
      if (kp) {
        kp.x = kickTeam === 'home' ? -0.6 : 0.6;
        kp.z = 0;
      }
    }
  }

  private resetPenaltyTurn(): void {
    const spec = PITCH_SPECS.penalties;
    const isHomeTurn = this.setPieceTurn === 'home';
    const kickerSlot = isHomeTurn
      ? (this.homeProfile.squad.starters[3] ?? makeDefaultSlot('home', 'fwd', 3))
      : (this.awayProfile.squad.starters[3] ?? makeDefaultSlot('away', 'fwd', 3));
    const gkSlot = isHomeTurn
      ? (this.awayProfile.squad.starters[0] ?? makeDefaultSlot('away', 'gk', 0))
      : (this.homeProfile.squad.starters[0] ?? makeDefaultSlot('home', 'gk', 0));

    this.players = [
      this.createSimPlayer(
        kickerSlot,
        this.setPieceTurn,
        'fwd',
        spec.halfLength - 11.4,
        0,
        true,
      ),
      this.createSimPlayer(
        gkSlot,
        isHomeTurn ? 'away' : 'home',
        'gk',
        spec.halfLength - 0.55,
        0,
        true,
      ),
    ];
    this.players[0].facing = Math.PI / 2;
    this.players[1].facing = -Math.PI / 2;
    this.homeActiveId = isHomeTurn ? this.players[0].id : this.players[1].id;
    this.awayActiveId = isHomeTurn ? this.players[1].id : this.players[0].id;

    this.ball = {
      x: spec.halfLength - 8.6,
      y: 0.22,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      carrierId: null,
      lastTouchTeam: null,
      lastTouchName: '',
    };
    this.setPieceState = 'aiming';
    this.setPieceTimer = 10;
    this.penaltyHasShot = false;
    this.penaltyHasKeeperDive = false;
    this.penaltyKeeperDive = 'center';
    this.penaltyShotAimX = 0;
    this.penaltyShotAimY = 0.9;
  }

  step(dt: number): void {
    this.tick += 1;

    if (this.phase === 'fulltime') return;

    if (this.phase === 'countdown') {
      this.countdownTimer -= dt;
      if (this.countdownTimer <= 0) {
        this.phase = 'playing';
        if (this.mode === 'penalties') {
          this.resetPenaltyTurn();
        }
      }
      return;
    }

    if (this.phase === 'goal') {
      this.goalFreezeTimer -= dt;
      this.stepBallPhysics(dt, false);
      if (this.goalFreezeTimer <= 0) {
        this.phase = 'playing';
        this.resetKickoff(this.lastScorerTeam === 'home' ? 'away' : 'home');
      }
      return;
    }

    if (this.mode === 'penalties') {
      this.stepOnlinePenalties(dt);
      return;
    }

    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.phase = 'fulltime';
      return;
    }

    // Regular open-play simulation (squad_5v5 and 1v1)
    this.handleSideSwitch('home');
    this.handleSideSwitch('away');
    this.stepPlayers(dt);
    this.handleSideActions('home');
    this.handleSideActions('away');
    this.stepBallPhysics(dt, true);
  }

  private stepOnlinePenalties(dt: number): void {
    const spec = PITCH_SPECS.penalties;
    const kicker = this.players[0];
    const gk = this.players[1];
    if (!kicker || !gk) return;

    const kickerInput = this.setPieceTurn === 'home' ? this.homeInput : this.awayInput;
    const gkInput = this.setPieceTurn === 'home' ? this.awayInput : this.homeInput;

    if (this.setPieceState === 'aiming') {
      this.setPieceTimer -= dt;

      // Keeper positioning & explicit dive direction capture
      if (gkInput.pendingAction === 'dive_left') {
        this.penaltyKeeperDive = 'left';
        this.penaltyHasKeeperDive = true;
        gkInput.pendingAction = null;
      } else if (gkInput.pendingAction === 'dive_center') {
        this.penaltyKeeperDive = 'center';
        this.penaltyHasKeeperDive = true;
        gkInput.pendingAction = null;
      } else if (gkInput.pendingAction === 'dive_right') {
        this.penaltyKeeperDive = 'right';
        this.penaltyHasKeeperDive = true;
        gkInput.pendingAction = null;
      } else if (Math.abs(gkInput.moveZ) > 0.25) {
        this.penaltyKeeperDive = gkInput.moveZ < 0 ? 'left' : 'right';
        this.penaltyHasKeeperDive = true;
      }
      gk.z = clamp(gk.z + gkInput.moveZ * 3.8 * dt, -2.9, 2.9);

      // Kicker aim & shoot trigger
      if (Math.abs(kickerInput.moveZ) > 0.1 || Math.abs(kickerInput.moveX) > 0.1) {
        this.penaltyShotAimX = clamp(kickerInput.moveZ * 3.15, -3.25, 3.25);
        this.penaltyShotAimY = clamp(0.95 - kickerInput.moveX * 0.75, 0.3, 2.05);
      }

      if (kickerInput.pendingAction === 'shoot' || this.setPieceTimer <= 0) {
        kickerInput.pendingAction = null;
        this.penaltyHasShot = true;
        this.setPieceState = 'runup';
        this.setPieceTimer = 0.55;
      }
      return;
    }

    if (this.setPieceState === 'runup') {
      this.setPieceTimer -= dt;
      kicker.x += 4.2 * dt;
      if (this.setPieceTimer <= 0) {
        this.setPieceState = 'flight';
        this.setPieceTimer = 1.65;
        const dx = spec.halfLength - this.ball.x;
        const dz = this.penaltyShotAimX - this.ball.z;
        const flightTime = 0.42;
        this.ball.vx = dx / flightTime;
        this.ball.vz = dz / flightTime;
        this.ball.vy = (this.penaltyShotAimY - this.ball.y) / flightTime + 0.5 * 14 * flightTime;

        if (this.penaltyKeeperDive === 'left') {
          gk.vz = -6.2;
          gk.diveTilt = -0.85;
        } else if (this.penaltyKeeperDive === 'right') {
          gk.vz = 6.2;
          gk.diveTilt = 0.85;
        } else {
          gk.vz = 0;
          gk.diveTilt = 0;
        }
      }
      return;
    }

    if (this.setPieceState === 'flight') {
      this.setPieceTimer -= dt;
      this.ball.x += this.ball.vx * dt;
      this.ball.y += this.ball.vy * dt;
      this.ball.z += this.ball.vz * dt;
      this.ball.vy -= 14 * dt;
      if (this.ball.y < 0.22) {
        this.ball.y = 0.22;
        this.ball.vy *= -0.4;
      }
      gk.z = clamp(gk.z + gk.vz * dt, -spec.goalHalfWidth + 0.4, spec.goalHalfWidth - 0.4);
      gk.vz *= 0.92;

      // Check keeper save
      const dGk = Math.hypot(this.ball.x - gk.x, this.ball.z - gk.z);
      if (dGk < 1.15 && this.ball.y < 2.25) {
        this.ball.vx = -6.5;
        this.ball.vz *= -0.45;
        this.finishPenaltyKick('miss');
        return;
      }

      if (this.ball.x >= spec.halfLength) {
        const insideGoal =
          Math.abs(this.ball.z) <= spec.goalHalfWidth &&
          this.ball.y <= spec.goalHeight;
        this.finishPenaltyKick(insideGoal ? 'goal' : 'miss');
        return;
      }

      if (this.setPieceTimer <= 0) {
        this.finishPenaltyKick('miss');
      }
      return;
    }

    if (this.setPieceState === 'result') {
      this.setPieceTimer -= dt;
      this.ball.x += this.ball.vx * dt;
      this.ball.z += this.ball.vz * dt;
      this.ball.vx *= 0.9;
      this.ball.vz *= 0.9;
      if (this.setPieceTimer <= 0) {
        this.advancePenaltyRound();
      }
    }
  }

  private finishPenaltyKick(outcome: SetPieceResult): void {
    this.setPieceState = 'result';
    this.setPieceTimer = 1.3;
    if (this.setPieceTurn === 'home') {
      this.homeKickResults.push(outcome);
      if (outcome === 'goal') {
        this.homeScore += 1;
        this.lastScorerName = this.players[0]?.name ?? 'Home';
        this.lastScorerTeam = 'home';
      }
    } else {
      this.awayKickResults.push(outcome);
      if (outcome === 'goal') {
        this.awayScore += 1;
        this.lastScorerName = this.players[0]?.name ?? 'Away';
        this.lastScorerTeam = 'away';
      }
    }
  }

  private advancePenaltyRound(): void {
    // Check early clinch or round completion
    const hTaken = this.homeKickResults.length;
    const aTaken = this.awayKickResults.length;
    if (hTaken === aTaken && hTaken >= this.setPieceMaxRounds) {
      if (this.homeScore !== this.awayScore) {
        this.phase = 'fulltime';
        return;
      }
      // Sudden death
      this.setPieceMaxRounds += 1;
    } else if (hTaken <= 5 && aTaken <= 5) {
      const hRem = 5 - hTaken;
      const aRem = 5 - aTaken;
      if (this.homeScore > this.awayScore + aRem || this.awayScore > this.homeScore + hRem) {
        this.phase = 'fulltime';
        return;
      }
    }

    if (this.setPieceTurn === 'home') {
      this.setPieceTurn = 'away';
    } else {
      this.setPieceTurn = 'home';
      this.setPieceRound += 1;
    }
    this.resetPenaltyTurn();
  }

  private handleSideSwitch(side: 'home' | 'away'): void {
    if (this.mode !== 'squad_5v5' && this.mode !== '2v2') return;
    const input = side === 'home' ? this.homeInput : this.awayInput;
    const teamPlayers = this.players.filter((p) => p.team === side && p.role !== 'gk');
    if (teamPlayers.length === 0) return;

    const currentActiveId = side === 'home' ? this.homeActiveId : this.awayActiveId;
    const ballCarrier = this.players.find((p) => p.id === this.ball.carrierId);
    if (ballCarrier && ballCarrier.team === side && ballCarrier.id !== currentActiveId) {
      this.setSideActive(side, ballCarrier.id);
    }

    if (input.pendingAction === 'switch') {
      input.pendingAction = null;
      const sorted = [...teamPlayers].sort(
        (a, b) =>
          Math.hypot(a.x - this.ball.x, a.z - this.ball.z) -
          Math.hypot(b.x - this.ball.x, b.z - this.ball.z),
      );
      const next = sorted.find((p) => p.id !== currentActiveId) ?? sorted[0];
      if (next) this.setSideActive(side, next.id);
    }
  }

  private setSideActive(side: 'home' | 'away', id: string): void {
    if (side === 'home') this.homeActiveId = id;
    else this.awayActiveId = id;
    for (const p of this.players) {
      if (p.team === side) p.isActive = p.id === id;
    }
  }

  private stepPlayers(dt: number): void {
    const spec = PITCH_SPECS[this.mode];
    for (const p of this.players) {
      p.kickCooldown = Math.max(0, p.kickCooldown - dt);
      p.stealCooldown = Math.max(0, p.stealCooldown - dt);
      p.slideTimer = Math.max(0, p.slideTimer - dt);
      p.skillTimer = Math.max(0, p.skillTimer - dt);

      const isControlled =
        p.id === (p.team === 'home' ? this.homeActiveId : this.awayActiveId);

      if (p.slideTimer > 0) {
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.vx *= 0.92;
        p.vz *= 0.92;
      } else if (isControlled) {
        const input = p.team === 'home' ? this.homeInput : this.awayInput;
        const speedBase = 8.4 * p.pacMult;
        const sprinting = input.sprint && p.stamina > 0.08;
        const maxSpeed = sprinting ? speedBase * 1.32 : speedBase;
        if (sprinting && Math.hypot(input.moveX, input.moveZ) > 0.15) {
          p.stamina = Math.max(0, p.stamina - 0.14 * dt);
        } else {
          p.stamina = Math.min(1, p.stamina + 0.12 * dt);
        }
        const tvx = input.moveX * maxSpeed;
        const tvz = input.moveZ * maxSpeed;
        const blend = Math.min(1, 14 * dt);
        p.vx += (tvx - p.vx) * blend;
        p.vz += (tvz - p.vz) * blend;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        if (Math.hypot(p.vx, p.vz) > 0.4) {
          p.facing = Math.atan2(p.vx, p.vz);
        }
      } else if (p.role === 'gk') {
        // Goalkeeper tracks ball Z cleanly inside box
        const goalX = p.team === 'home' ? -spec.halfLength + 1.15 : spec.halfLength - 1.15;
        const targetZ = clamp(this.ball.z * 0.65, -spec.goalHalfWidth + 0.45, spec.goalHalfWidth - 0.45);
        const dx = goalX - p.x;
        const dz = targetZ - p.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.08) {
          const sp = Math.min(6.4 * p.pacMult, dist / dt);
          p.vx = (dx / dist) * sp;
          p.vz = (dz / dist) * sp;
          p.x += p.vx * dt;
          p.z += p.vz * dt;
        }
        p.facing = p.team === 'home' ? Math.PI / 2 : -Math.PI / 2;
      } else {
        // Smart AI teammate positioning
        const input = p.team === 'home' ? this.homeInput : this.awayInput;
        const dirSign = p.team === 'home' ? 1 : -1;
        const hasTeamBall =
          this.players.find((pl) => pl.id === this.ball.carrierId)?.team === p.team;
        let tx = p.homeX;
        let tz = p.homeZ;
        if (input.press && !hasTeamBall) {
          tx = this.ball.x * 0.75 + p.homeX * 0.25;
          tz = this.ball.z * 0.7 + p.homeZ * 0.3;
        } else if (hasTeamBall) {
          tx = clamp(p.homeX + dirSign * 9.5, -spec.halfLength + 3, spec.halfLength - 3);
          tz = clamp(p.homeZ + (this.ball.z > 0 ? -1.8 : 1.8), -spec.halfWidth + 2, spec.halfWidth - 2);
        } else {
          tx = clamp(p.homeX + this.ball.x * 0.35, -spec.halfLength + 3, spec.halfLength - 3);
        }
        const dx = tx - p.x;
        const dz = tz - p.z;
        const dist = Math.hypot(dx, dz);
        const sp = Math.min(6.4 * p.pacMult, dist > 0.2 ? 6.4 * p.pacMult : 0);
        if (dist > 0.2) {
          p.vx = (dx / dist) * sp;
          p.vz = (dz / dist) * sp;
          p.x += p.vx * dt;
          p.z += p.vz * dt;
          p.facing = Math.atan2(p.vx, p.vz);
        } else {
          p.vx *= 0.85;
          p.vz *= 0.85;
        }
        p.stamina = Math.min(1, p.stamina + 0.08 * dt);
      }

      p.x = clamp(p.x, -spec.halfLength + 0.45, spec.halfLength - 0.45);
      p.z = clamp(p.z, -spec.halfWidth + 0.45, spec.halfWidth - 0.45);
    }
  }

  private handleSideActions(side: 'home' | 'away'): void {
    const input = side === 'home' ? this.homeInput : this.awayInput;
    const action = input.pendingAction;
    if (!action) return;
    input.pendingAction = null;

    const activeId = side === 'home' ? this.homeActiveId : this.awayActiveId;
    const actor = this.players.find((p) => p.id === activeId);
    if (!actor) return;

    const hasBall = this.ball.carrierId === actor.id;
    const spec = PITCH_SPECS[this.mode];
    const dirSign = side === 'home' ? 1 : -1;

    if (action === 'skill') {
      if (hasBall) {
        actor.skillTimer = 0.42;
        actor.kickCooldown = 0.1;
      } else if (actor.slideTimer <= 0) {
        actor.slideTimer = 0.38;
        const fx = Math.sin(actor.facing);
        const fz = Math.cos(actor.facing);
        actor.vx = fx * 12.5;
        actor.vz = fz * 12.5;
      }
      return;
    }

    if (!hasBall) return;

    if (action === 'pass' || action === 'through' || action === 'cross') {
      const aimX = Math.abs(input.moveX) > 0.15 ? input.moveX : Math.sin(actor.facing);
      const aimZ = Math.abs(input.moveZ) > 0.15 ? input.moveZ : Math.cos(actor.facing);
      const teammates = this.players.filter((p) => p.team === side && p.id !== actor.id);
      let bestMate: SimPlayer | null = null;
      let bestScore = -Infinity;
      for (const mate of teammates) {
        const dx = mate.x - actor.x;
        const dz = mate.z - actor.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 1) continue;
        const dot = (dx * aimX + dz * aimZ) / (dist * Math.max(0.01, Math.hypot(aimX, aimZ)));
        const score = dot * 2.2 - dist * 0.035;
        if (score > bestScore) {
          bestScore = score;
          bestMate = mate;
        }
      }
      this.ball.carrierId = null;
      actor.kickCooldown = 0.25;
      if (bestMate) {
        const lead = action === 'through' ? 2.6 : 0.7;
        const tx = bestMate.x + dirSign * lead;
        const tz = bestMate.z;
        const dx = tx - this.ball.x;
        const dz = tz - this.ball.z;
        const d = Math.max(0.5, Math.hypot(dx, dz));
        const spd = (action === 'through' ? 19 : action === 'cross' ? 17.5 : 16.5) * actor.pasMult;
        this.ball.vx = (dx / d) * spd;
        this.ball.vz = (dz / d) * spd;
        this.ball.vy = action === 'cross' ? 6.5 : 0.4;
        this.setSideActive(side, bestMate.id);
      } else {
        const spd = 16 * actor.pasMult;
        this.ball.vx = Math.sin(actor.facing) * spd;
        this.ball.vz = Math.cos(actor.facing) * spd;
      }
      return;
    }

    if (action === 'shoot') {
      this.ball.carrierId = null;
      actor.kickCooldown = 0.35;
      const targetGoalX = side === 'home' ? spec.halfLength : -spec.halfLength;
      const aimZ = clamp(input.moveZ * (spec.goalHalfWidth * 0.85), -spec.goalHalfWidth * 0.9, spec.goalHalfWidth * 0.9);
      const dx = targetGoalX - this.ball.x;
      const dz = aimZ - this.ball.z;
      const d = Math.max(1, Math.hypot(dx, dz));
      const pwr = clamp(input.actionPower, 0.3, 1);
      const shotSpd = (18 + pwr * 11) * actor.shoMult;
      this.ball.vx = (dx / d) * shotSpd;
      this.ball.vz = (dz / d) * shotSpd;
      this.ball.vy = 2.1 + pwr * 3.8;
    }
  }

  private stepBallPhysics(dt: number, checkCaptureAndGoals: boolean): void {
    const spec = PITCH_SPECS[this.mode];

    if (this.ball.carrierId) {
      const carrier = this.players.find((p) => p.id === this.ball.carrierId);
      if (carrier) {
        this.ball.x = carrier.x + Math.sin(carrier.facing) * 0.65;
        this.ball.z = carrier.z + Math.cos(carrier.facing) * 0.65;
        this.ball.y = 0.22;
        this.ball.vx = carrier.vx;
        this.ball.vz = carrier.vz;
        this.ball.vy = 0;

        // Check opponent tackle / steal
        if (checkCaptureAndGoals) {
          for (const opp of this.players) {
            if (opp.team === carrier.team || opp.stealCooldown > 0) continue;
            const d = Math.hypot(opp.x - this.ball.x, opp.z - this.ball.z);
            const tackleRange = opp.slideTimer > 0 ? 1.25 : 0.78;
            if (d < tackleRange && carrier.skillTimer <= 0) {
              this.ball.carrierId = opp.id;
              carrier.stealCooldown = 0.65;
              this.ball.lastTouchTeam = opp.team;
              this.ball.lastTouchName = opp.name;
              if ((this.mode === 'squad_5v5' || this.mode === '2v2') && opp.role !== 'gk') {
                this.setSideActive(opp.team, opp.id);
              }
              break;
            }
          }
        }
      } else {
        this.ball.carrierId = null;
      }
    } else {
      this.ball.x += this.ball.vx * dt;
      this.ball.y += this.ball.vy * dt;
      this.ball.z += this.ball.vz * dt;
      if (this.ball.y > 0.22 || this.ball.vy > 0) {
        this.ball.vy -= 14.5 * dt;
        if (this.ball.y <= 0.22) {
          this.ball.y = 0.22;
          if (Math.abs(this.ball.vy) > 1.2) {
            this.ball.vy = -this.ball.vy * 0.52;
          } else {
            this.ball.vy = 0;
          }
        }
      }
      const friction = this.ball.y <= 0.24 ? Math.pow(0.28, dt) : Math.pow(0.85, dt);
      this.ball.vx *= friction;
      this.ball.vz *= friction;

      // Capture by nearest player
      if (checkCaptureAndGoals && this.ball.y < 1.35) {
        for (const p of this.players) {
          if (p.kickCooldown > 0) continue;
          const d = Math.hypot(p.x - this.ball.x, p.z - this.ball.z);
          const capR = p.role === 'gk' ? 1.05 : 0.85;
          if (d < capR) {
            if (p.role === 'gk') {
              // GK immediately clears/passes to forward teammate
              const clearDir = p.team === 'home' ? 1 : -1;
              this.ball.vx = clearDir * 15;
              this.ball.vz = clamp(-p.z * 0.6, -4, 4);
              this.ball.vy = 2.6;
              p.kickCooldown = 0.45;
              this.ball.lastTouchTeam = p.team;
              this.ball.lastTouchName = p.name;
            } else {
              this.ball.carrierId = p.id;
              this.ball.lastTouchTeam = p.team;
              this.ball.lastTouchName = p.name;
              if (this.mode === 'squad_5v5' || this.mode === '2v2') {
                this.setSideActive(p.team, p.id);
              }
            }
            break;
          }
        }
      }
    }

    // Side boundaries rebound
    if (Math.abs(this.ball.z) > spec.halfWidth - 0.22) {
      this.ball.z = Math.sign(this.ball.z) * (spec.halfWidth - 0.22);
      this.ball.vz *= -spec.wallRebound;
      this.ball.carrierId = null;
    }

    // End lines & Goal detection
    if (checkCaptureAndGoals && Math.abs(this.ball.x) >= spec.halfLength) {
      const inGoal =
        Math.abs(this.ball.z) <= spec.goalHalfWidth && this.ball.y <= spec.goalHeight;
      if (inGoal) {
        const scoringTeam: 'home' | 'away' = this.ball.x > 0 ? 'home' : 'away';
        if (scoringTeam === 'home') this.homeScore += 1;
        else this.awayScore += 1;
        this.lastScorerTeam = scoringTeam;
        this.lastScorerName =
          this.ball.lastTouchTeam === scoringTeam && this.ball.lastTouchName
            ? this.ball.lastTouchName
            : scoringTeam === 'home'
              ? this.homeProfile.displayName
              : this.awayProfile.displayName;
        this.ball.carrierId = null;
        this.ball.vx *= 0.25;
        this.ball.vz *= 0.25;
        this.phase = 'goal';
        this.goalFreezeTimer = 2.2;
        return;
      }
      this.ball.x = Math.sign(this.ball.x) * (spec.halfLength - 0.22);
      this.ball.vx *= -spec.wallRebound;
      this.ball.carrierId = null;
    }
  }

  getSnapshot(): OnlineMatchSnapshot {
    return {
      tick: this.tick,
      phase: this.phase,
      mode: this.mode,
      timeRemaining: this.timeRemaining,
      countdownValue: Math.ceil(this.countdownTimer),
      homeScore: this.homeScore,
      awayScore: this.awayScore,
      lastScorerName: this.lastScorerName,
      lastScorerTeam: this.lastScorerTeam,
      ball: {
        x: Number(this.ball.x.toFixed(3)),
        y: Number(this.ball.y.toFixed(3)),
        z: Number(this.ball.z.toFixed(3)),
        vx: Number(this.ball.vx.toFixed(2)),
        vy: Number(this.ball.vy.toFixed(2)),
        vz: Number(this.ball.vz.toFixed(2)),
        carrierId: this.ball.carrierId,
      },
      players: this.players.map((p) => ({
        id: p.id,
        name: p.name,
        number: p.number,
        team: p.team,
        role: p.role,
        photoUrl: p.photoUrl,
        skin: p.skin,
        hair: p.hair,
        x: Number(p.x.toFixed(3)),
        y: Number(p.y.toFixed(3)),
        z: Number(p.z.toFixed(3)),
        vx: Number(p.vx.toFixed(2)),
        vz: Number(p.vz.toFixed(2)),
        facing: Number(p.facing.toFixed(3)),
        stamina: Number(p.stamina.toFixed(2)),
        slideTimer: Number(p.slideTimer.toFixed(2)),
        skillTimer: Number(p.skillTimer.toFixed(2)),
        diveTilt: Number(p.diveTilt.toFixed(2)),
        isActive: p.isActive,
      })),
      setPieceRound: this.setPieceRound,
      setPieceMaxRounds: this.setPieceMaxRounds,
      setPieceTurn: this.setPieceTurn,
      setPieceState: this.setPieceState,
      homeKickResults: [...this.homeKickResults],
      awayKickResults: [...this.awayKickResults],
      homeSubsUsed: this.homeSubsUsed,
      awaySubsUsed: this.awaySubsUsed,
    };
  }
}
