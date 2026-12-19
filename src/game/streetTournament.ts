import { GAME_ASSETS } from './assets';
import {
  StreetBaller,
  StreetCupGroup,
  StreetCupMatch,
  StreetCupState,
  StreetGroupStandingRow,
  TeamKitConfig,
  TournamentRound,
} from './types';

export const STREET_BALLERS_ROSTER: StreetBaller[] = [
  {
    id: 'ahmed',
    name: 'Ahmed Hany',
    nameAr: 'أحمد هاني',
    number: 10,
    skin: '#d9a679',
    hair: '#18181b',
    jerseyColor: '#dc2626',
    accentColor: '#fbbf24',
    photoUrl: GAME_ASSETS.players.ahmed,
    rating: 92,
    isUser: true,
  },
  {
    id: 'zaki',
    name: 'Zaki Mohamed',
    nameAr: 'ذكي محمد',
    number: 9,
    skin: '#be8257',
    hair: '#09090b',
    jerseyColor: '#0284c7',
    accentColor: '#f8fafc',
    rating: 89,
  },
  {
    id: 'ibrahim',
    name: 'Ibrahim Rabi',
    nameAr: 'إبراهيم ربيع',
    number: 8,
    skin: '#cf976b',
    hair: '#1f2937',
    jerseyColor: '#7c3aed',
    accentColor: '#fde047',
    rating: 88,
  },
  {
    id: 'elsayed',
    name: 'El-Sayed',
    nameAr: 'السيد',
    number: 7,
    skin: '#c88c60',
    hair: '#09090b',
    jerseyColor: '#ea580c',
    accentColor: '#fff7ed',
    rating: 86,
  },
  {
    id: 'mano',
    name: 'Mano',
    nameAr: 'مانو',
    number: 1,
    skin: '#cf9467',
    hair: '#09090b',
    jerseyColor: '#059669',
    accentColor: '#ecfdf5',
    rating: 86,
  },
  {
    id: 'youssef',
    name: 'Youssef',
    nameAr: 'يوسف',
    number: 11,
    skin: '#dba97d',
    hair: '#1f2937',
    jerseyColor: '#2563eb',
    accentColor: '#e0f2fe',
    rating: 85,
  },
  {
    id: 'mazen',
    name: 'Mazen',
    nameAr: 'مازن',
    number: 6,
    skin: '#c48a5c',
    hair: '#18181b',
    jerseyColor: '#db2777',
    accentColor: '#fce7f3',
    rating: 85,
  },
  {
    id: 'abdelrahman',
    name: 'Abdelrahman',
    nameAr: 'عبدالرحمن',
    number: 14,
    skin: '#d49a6f',
    hair: '#09090b',
    jerseyColor: '#0d9488',
    accentColor: '#fef08a',
    rating: 86,
  },
  {
    id: 'fares',
    name: 'Fares',
    nameAr: 'فارس',
    number: 17,
    skin: '#be8257',
    hair: '#111827',
    jerseyColor: '#4f46e5',
    accentColor: '#e0e7ff',
    rating: 83,
  },
  {
    id: 'karim',
    name: 'Karim',
    nameAr: 'كريم',
    number: 5,
    skin: '#d9a679',
    hair: '#09090b',
    jerseyColor: '#b45309',
    accentColor: '#fef3c7',
    rating: 83,
  },
  {
    id: 'tariq',
    name: 'Tariq',
    nameAr: 'طارق',
    number: 20,
    skin: '#c88c60',
    hair: '#18181b',
    jerseyColor: '#0369a1',
    accentColor: '#bae6fd',
    rating: 82,
  },
  {
    id: 'omar',
    name: 'Omar',
    nameAr: 'عمر',
    number: 4,
    skin: '#b87e54',
    hair: '#09090b',
    jerseyColor: '#15803d',
    accentColor: '#dcfce7',
    rating: 82,
  },
  {
    id: 'mahmoud',
    name: 'Mahmoud',
    nameAr: 'محمود',
    number: 12,
    skin: '#e0b088',
    hair: '#18181b',
    jerseyColor: '#9333ea',
    accentColor: '#f3e8ff',
    rating: 81,
  },
  {
    id: 'seif',
    name: 'Seif',
    nameAr: 'سيف',
    number: 15,
    skin: '#d9a679',
    hair: '#111827',
    jerseyColor: '#be123c',
    accentColor: '#ffe4e6',
    rating: 81,
  },
  {
    id: 'hossam',
    name: 'Hossam',
    nameAr: 'حسام',
    number: 18,
    skin: '#b87e54',
    hair: '#1f2937',
    jerseyColor: '#334155',
    accentColor: '#f8fafc',
    rating: 80,
  },
  {
    id: 'yassin',
    name: 'Yassin',
    nameAr: 'ياسين',
    number: 21,
    skin: '#e0b088',
    hair: '#18181b',
    jerseyColor: '#ca8a04',
    accentColor: '#0f172a',
    rating: 82,
  },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildUserStreetBaller(kit: TeamKitConfig): StreetBaller {
  return {
    ...STREET_BALLERS_ROSTER[0],
    jerseyColor: kit.primaryColor,
    accentColor: kit.secondaryColor,
    isUser: true,
  };
}

function simulateAiStreetMatch(
  home: StreetBaller,
  away: StreetBaller,
  allowDraw: boolean,
): { homeScore: number; awayScore: number; winnerId: string | null; isDraw: boolean; decidedByGoldenGoal?: boolean } {
  const diff = (home.rating - away.rating) * 0.05;
  const hGoals = Math.max(0, Math.min(6, Math.round(1.6 + diff + (Math.random() - 0.35) * 2.4)));
  const aGoals = Math.max(0, Math.min(6, Math.round(1.5 - diff + (Math.random() - 0.35) * 2.4)));
  if (hGoals === aGoals) {
    if (allowDraw) {
      return { homeScore: hGoals, awayScore: aGoals, winnerId: null, isDraw: true };
    }
    const homeWonGg = Math.random() < 0.5 + diff * 0.12;
    return {
      homeScore: homeWonGg ? hGoals + 1 : hGoals,
      awayScore: homeWonGg ? aGoals : aGoals + 1,
      winnerId: homeWonGg ? home.id : away.id,
      isDraw: false,
      decidedByGoldenGoal: true,
    };
  }
  return {
    homeScore: hGoals,
    awayScore: aGoals,
    winnerId: hGoals > aGoals ? home.id : away.id,
    isDraw: false,
  };
}

function makeGroupFixtures(
  groupId: 'A' | 'B' | 'C' | 'D',
  ballers: StreetBaller[],
): StreetCupMatch[] {
  const [b0, b1, b2, b3] = ballers;
  const pairings: [number, StreetBaller, StreetBaller][] = [
    [1, b0, b1],
    [1, b2, b3],
    [2, b0, b2],
    [2, b1, b3],
    [3, b0, b3],
    [3, b1, b2],
  ];
  return pairings.map(([matchday, homeBaller, awayBaller], idx) => ({
    id: `sg-${groupId}-m${idx}`,
    round: 'group',
    groupId,
    matchday,
    slotIndex: idx,
    homeBaller,
    awayBaller,
    homeScore: null,
    awayScore: null,
    winnerId: null,
    isDraw: false,
  }));
}

export function createNewStreetCup(teamKit: TeamKitConfig): StreetCupState {
  const userBaller = buildUserStreetBaller(teamKit);
  // Put Ahmed Hany in Group A with notable street rivals distributed across groups
  const others = shuffleArray(STREET_BALLERS_ROSTER.slice(1));
  const allBallers = [userBaller, ...others];

  const groupDefs: StreetCupGroup[] = [
    {
      id: 'A',
      name: 'Street Group A',
      nameAr: 'مجموعة الشارع أ',
      ballerIds: [userBaller.id, others[0].id, others[1].id, others[2].id],
    },
    {
      id: 'B',
      name: 'Street Group B',
      nameAr: 'مجموعة الشارع ب',
      ballerIds: [others[3].id, others[4].id, others[5].id, others[6].id],
    },
    {
      id: 'C',
      name: 'Street Group C',
      nameAr: 'مجموعة الشارع ج',
      ballerIds: [others[7].id, others[8].id, others[9].id, others[10].id],
    },
    {
      id: 'D',
      name: 'Street Group D',
      nameAr: 'مجموعة الشارع د',
      ballerIds: [others[11].id, others[12].id, others[13].id, others[14].id],
    },
  ];

  const lookup = new Map(allBallers.map((b) => [b.id, b]));
  const groupMatches = groupDefs.flatMap((g) =>
    makeGroupFixtures(
      g.id,
      g.ballerIds.map((id) => lookup.get(id)!),
    ),
  );

  const qfMatches: StreetCupMatch[] = Array.from({ length: 4 }, (_, i) => ({
    id: `sg-qf-${i}`,
    round: 'qf',
    slotIndex: i,
    homeBaller: null,
    awayBaller: null,
    homeScore: null,
    awayScore: null,
    winnerId: null,
  }));
  const sfMatches: StreetCupMatch[] = Array.from({ length: 2 }, (_, i) => ({
    id: `sg-sf-${i}`,
    round: 'sf',
    slotIndex: i,
    homeBaller: null,
    awayBaller: null,
    homeScore: null,
    awayScore: null,
    winnerId: null,
  }));
  const finalMatch: StreetCupMatch = {
    id: 'sg-final-0',
    round: 'final',
    slotIndex: 0,
    homeBaller: null,
    awayBaller: null,
    homeScore: null,
    awayScore: null,
    winnerId: null,
  };

  return {
    id: `street-cup-${Date.now()}`,
    currentRound: 'group',
    status: 'in_progress',
    groups: groupDefs,
    ballers: allBallers,
    matches: [...groupMatches, ...qfMatches, ...sfMatches, finalMatch],
    championBaller: null,
    userGoalsTotal: 0,
    createdAt: Date.now(),
  };
}

export function getStreetGroupStandings(
  state: StreetCupState,
  groupId: 'A' | 'B' | 'C' | 'D',
): StreetGroupStandingRow[] {
  const grp = state.groups.find((g) => g.id === groupId);
  if (!grp) return [];
  const rows = new Map<string, StreetGroupStandingRow>();
  for (const id of grp.ballerIds) {
    const baller = state.ballers.find((b) => b.id === id);
    if (baller) {
      rows.set(id, {
        baller,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        gf: 0,
        ga: 0,
        gd: 0,
        pts: 0,
      });
    }
  }
  for (const m of state.matches) {
    if (
      m.round !== 'group' ||
      m.groupId !== groupId ||
      m.homeScore === null ||
      m.awayScore === null ||
      !m.homeBaller ||
      !m.awayBaller
    ) {
      continue;
    }
    const hr = rows.get(m.homeBaller.id);
    const ar = rows.get(m.awayBaller.id);
    if (!hr || !ar) continue;
    hr.played += 1;
    ar.played += 1;
    hr.gf += m.homeScore;
    hr.ga += m.awayScore;
    ar.gf += m.awayScore;
    ar.ga += m.homeScore;
    hr.gd = hr.gf - hr.ga;
    ar.gd = ar.gf - ar.ga;
    if (m.homeScore > m.awayScore) {
      hr.won += 1;
      hr.pts += 3;
      ar.lost += 1;
    } else if (m.awayScore > m.homeScore) {
      ar.won += 1;
      ar.pts += 3;
      hr.lost += 1;
    } else {
      hr.drawn += 1;
      ar.drawn += 1;
      hr.pts += 1;
      ar.pts += 1;
    }
  }

  return Array.from(rows.values()).sort(
    (a, b) =>
      b.pts - a.pts ||
      b.gd - a.gd ||
      b.gf - a.gf ||
      b.baller.rating - a.baller.rating,
  );
}

export function getActiveUserStreetMatch(
  state: StreetCupState,
): StreetCupMatch | null {
  if (state.status !== 'in_progress') return null;
  const candidates = state.matches
    .filter(
      (m) =>
        m.round === state.currentRound &&
        m.winnerId === null &&
        !m.isDraw &&
        (m.homeBaller?.isUser || m.awayBaller?.isUser),
    )
    .sort((a, b) => (a.matchday ?? 0) - (b.matchday ?? 0) || a.slotIndex - b.slotIndex);
  return candidates[0] ?? null;
}

export function getStreetOpponentForMatch(
  match: StreetCupMatch | null,
): StreetBaller | null {
  if (!match) return null;
  if (match.homeBaller?.isUser) return match.awayBaller;
  if (match.awayBaller?.isUser) return match.homeBaller;
  return match.awayBaller ?? match.homeBaller;
}

function advanceStreetRound(state: StreetCupState): StreetCupState {
  const matches = state.matches.map((m) => ({ ...m }));
  const byId = new Map(state.ballers.map((b) => [b.id, b]));
  const pickWinner = (m: StreetCupMatch | undefined): StreetBaller | null => {
    if (!m?.winnerId) return null;
    return byId.get(m.winnerId) ?? null;
  };

  if (state.currentRound === 'group') {
    const groupDone = matches
      .filter((m) => m.round === 'group')
      .every((m) => m.homeScore !== null && m.awayScore !== null);
    if (!groupDone) return { ...state, matches };

    const stA = getStreetGroupStandings({ ...state, matches }, 'A');
    const stB = getStreetGroupStandings({ ...state, matches }, 'B');
    const stC = getStreetGroupStandings({ ...state, matches }, 'C');
    const stD = getStreetGroupStandings({ ...state, matches }, 'D');

    const userQualified =
      stA[0]?.baller.isUser ||
      stA[1]?.baller.isUser ||
      stB[0]?.baller.isUser ||
      stB[1]?.baller.isUser ||
      stC[0]?.baller.isUser ||
      stC[1]?.baller.isUser ||
      stD[0]?.baller.isUser ||
      stD[1]?.baller.isUser;

    const qfPairs: [StreetBaller | null, StreetBaller | null][] = [
      [stA[0]?.baller ?? null, stB[1]?.baller ?? null],
      [stC[0]?.baller ?? null, stD[1]?.baller ?? null],
      [stB[0]?.baller ?? null, stA[1]?.baller ?? null],
      [stD[0]?.baller ?? null, stC[1]?.baller ?? null],
    ];
    for (let i = 0; i < 4; i++) {
      const qf = matches.find((m) => m.round === 'qf' && m.slotIndex === i);
      if (qf) {
        qf.homeBaller = qfPairs[i][0];
        qf.awayBaller = qfPairs[i][1];
      }
    }

    if (!userQualified) {
      return {
        ...state,
        matches,
        currentRound: 'qf',
        status: 'eliminated',
      };
    }
    return {
      ...state,
      matches,
      currentRound: 'qf',
    };
  }

  if (state.currentRound === 'qf') {
    const qfs = matches.filter((m) => m.round === 'qf');
    for (const qf of qfs) {
      if (qf.winnerId === null && qf.homeBaller && qf.awayBaller) {
        const sim = simulateAiStreetMatch(qf.homeBaller, qf.awayBaller, false);
        qf.homeScore = sim.homeScore;
        qf.awayScore = sim.awayScore;
        qf.winnerId = sim.winnerId;
        qf.isDraw = false;
        qf.decidedByGoldenGoal = sim.decidedByGoldenGoal;
      }
    }
    const sf0 = matches.find((m) => m.round === 'sf' && m.slotIndex === 0);
    const sf1 = matches.find((m) => m.round === 'sf' && m.slotIndex === 1);
    if (sf0) {
      sf0.homeBaller = pickWinner(qfs.find((m) => m.slotIndex === 0));
      sf0.awayBaller = pickWinner(qfs.find((m) => m.slotIndex === 1));
    }
    if (sf1) {
      sf1.homeBaller = pickWinner(qfs.find((m) => m.slotIndex === 2));
      sf1.awayBaller = pickWinner(qfs.find((m) => m.slotIndex === 3));
    }
    return {
      ...state,
      matches,
      currentRound: 'sf',
    };
  }

  if (state.currentRound === 'sf') {
    const sfs = matches.filter((m) => m.round === 'sf');
    for (const sf of sfs) {
      if (sf.winnerId === null && sf.homeBaller && sf.awayBaller) {
        const sim = simulateAiStreetMatch(sf.homeBaller, sf.awayBaller, false);
        sf.homeScore = sim.homeScore;
        sf.awayScore = sim.awayScore;
        sf.winnerId = sim.winnerId;
        sf.isDraw = false;
        sf.decidedByGoldenGoal = sim.decidedByGoldenGoal;
      }
    }
    const fin = matches.find((m) => m.round === 'final');
    if (fin) {
      fin.homeBaller = pickWinner(sfs.find((m) => m.slotIndex === 0));
      fin.awayBaller = pickWinner(sfs.find((m) => m.slotIndex === 1));
    }
    return {
      ...state,
      matches,
      currentRound: 'final',
    };
  }

  return { ...state, matches };
}

export function recordUserStreetMatchResult(
  state: StreetCupState,
  matchId: string,
  userGoals: number,
  oppGoals: number,
  options?: { decidedByGoldenGoal?: boolean },
): StreetCupState {
  const matches = state.matches.map((m) => ({ ...m }));
  const target = matches.find((m) => m.id === matchId);
  if (!target || !target.homeBaller || !target.awayBaller) return state;

  const userIsHome = Boolean(target.homeBaller.isUser);
  target.homeScore = userIsHome ? userGoals : oppGoals;
  target.awayScore = userIsHome ? oppGoals : userGoals;

  if (userGoals === oppGoals) {
    if (target.round === 'group') {
      target.isDraw = true;
      target.winnerId = null;
    } else {
      target.isDraw = false;
      target.winnerId = target.homeBaller.id;
      target.decidedByGoldenGoal = true;
    }
  } else {
    target.isDraw = false;
    target.winnerId =
      target.homeScore > target.awayScore
        ? target.homeBaller.id
        : target.awayBaller.id;
    target.decidedByGoldenGoal = options?.decidedByGoldenGoal;
  }

  // Simulate all other matches in same matchday (if group)
  if (target.round === 'group') {
    for (const m of matches) {
      if (
        m.round === 'group' &&
        m.matchday === target.matchday &&
        m.id !== target.id &&
        m.homeScore === null &&
        m.homeBaller &&
        m.awayBaller
      ) {
        const sim = simulateAiStreetMatch(m.homeBaller, m.awayBaller, true);
        m.homeScore = sim.homeScore;
        m.awayScore = sim.awayScore;
        m.winnerId = sim.winnerId;
        m.isDraw = sim.isDraw;
      }
    }
  }

  const nextGoals = state.userGoalsTotal + userGoals;
  const userId = state.ballers.find((b) => b.isUser)?.id ?? 'ahmed';

  if (target.round !== 'group' && target.winnerId !== userId) {
    return {
      ...state,
      matches,
      status: 'eliminated',
      userGoalsTotal: nextGoals,
    };
  }

  if (target.round === 'final' && target.winnerId === userId) {
    const champ = state.ballers.find((b) => b.id === userId) ?? null;
    return {
      ...state,
      matches,
      status: 'champion',
      championBaller: champ,
      userGoalsTotal: nextGoals,
    };
  }

  const intermediate: StreetCupState = {
    ...state,
    matches,
    userGoalsTotal: nextGoals,
  };

  if (target.round === 'group') {
    const mdDone = matches
      .filter((m) => m.round === 'group' && m.matchday === target.matchday)
      .every((m) => m.homeScore !== null);
    if (!mdDone) return intermediate;
    const allGroupDone = matches
      .filter((m) => m.round === 'group')
      .every((m) => m.homeScore !== null);
    if (!allGroupDone) return intermediate;
    return advanceStreetRound(intermediate);
  }

  return advanceStreetRound(intermediate);
}

export function getStreetRoundLabel(
  round: TournamentRound,
  lang: 'ar' | 'en',
): string {
  if (lang === 'ar') {
    if (round === 'group') return 'دور المجموعات';
    if (round === 'qf') return 'ربع النهائي';
    if (round === 'sf') return 'نصف النهائي';
    return 'نهائي الشارع';
  }
  if (round === 'group') return 'Group Stage';
  if (round === 'qf') return 'Quarter-Finals';
  if (round === 'sf') return 'Semi-Finals';
  return 'Street Final';
}
