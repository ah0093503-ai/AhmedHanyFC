import { GAME_ASSETS } from './assets';
import {
  GroupStandingRow,
  TeamKitConfig,
  TournamentClub,
  TournamentClubPlayer,
  TournamentFormat,
  TournamentGroup,
  TournamentMatch,
  TournamentRound,
  TournamentState,
  TournamentTiebreaker,
} from './types';

function makeRoster(
  captain: Omit<TournamentClubPlayer, 'role'>,
  mid: Omit<TournamentClubPlayer, 'role'>,
  def1: Omit<TournamentClubPlayer, 'role'>,
  def2: Omit<TournamentClubPlayer, 'role'>,
  gk: Omit<TournamentClubPlayer, 'role'>,
): TournamentClubPlayer[] {
  return [
    { ...captain, role: 'fwd' },
    { ...mid, role: 'mid' },
    { ...def1, role: 'def' },
    { ...def2, role: 'def' },
    { ...gk, role: 'gk' },
  ];
}

export const TOURNAMENT_RIVAL_CLUBS: TournamentClub[] = [
  {
    id: 'zaki_strikers',
    name: 'Zaki Strikers',
    nameAr: 'نجوم ذكي',
    shortCode: 'ZAK',
    primaryColor: '#0284c7',
    secondaryColor: '#f8fafc',
    starLeader: 'zaki',
    rating: 84,
    roster: makeRoster(
      { name: 'Zaki Mohamed', nameAr: 'ذكي محمد', number: 9, skin: '#be8257', hair: '#09090b' },
      { name: 'Mazen Adel', nameAr: 'مازن عادل', number: 7, skin: '#c48a5c', hair: '#18181b' },
      { name: 'Karim Tarek', nameAr: 'كريم طارق', number: 4, skin: '#d9a679', hair: '#09090b' },
      { name: 'Fares Nabil', nameAr: 'فارس نبيل', number: 3, skin: '#be8257', hair: '#111827' },
      { name: 'Mano', nameAr: 'مانو', number: 1, skin: '#cf9467', hair: '#09090b' },
    ),
  },
  {
    id: 'rabia_united',
    name: 'Ibrahim Rabi SC',
    nameAr: 'نادي إبراهيم ربيع',
    shortCode: 'IBR',
    primaryColor: '#7c3aed',
    secondaryColor: '#fef08a',
    starLeader: 'ibrahim',
    rating: 85,
    roster: makeRoster(
      { name: 'Ibrahim Rabi', nameAr: 'إبراهيم ربيع', number: 8, skin: '#d49a6f', hair: '#1f2937' },
      { name: 'Yassin Amr', nameAr: 'ياسين عمرو', number: 10, skin: '#e0b088', hair: '#18181b' },
      { name: 'Omar Sherif', nameAr: 'عمر شريف', number: 5, skin: '#b87e54', hair: '#09090b' },
      { name: 'Mostafa Hisham', nameAr: 'مصطفى هشام', number: 2, skin: '#cfa077', hair: '#111827' },
      { name: 'Sherif El-Sayed', nameAr: 'شريف السيد', number: 1, skin: '#d49a6f', hair: '#1f2937' },
    ),
  },
  {
    id: 'cairo_falcons',
    name: 'Cairo Falcons',
    nameAr: 'صقور القاهرة',
    shortCode: 'CAI',
    primaryColor: '#ea580c',
    secondaryColor: '#fff7ed',
    starLeader: 'zaki',
    rating: 83,
    roster: makeRoster(
      { name: 'Tarek Hassan', nameAr: 'طارق حسن', number: 11, skin: '#c88c60', hair: '#09090b' },
      { name: 'Mahmoud Saad', nameAr: 'محمود سعد', number: 14, skin: '#e0b088', hair: '#18181b' },
      { name: 'Hossam Reda', nameAr: 'حسام رضا', number: 6, skin: '#b87e54', hair: '#111827' },
      { name: 'Ali Gabr', nameAr: 'علي جبر', number: 3, skin: '#d49a6f', hair: '#09090b' },
      { name: 'Hassan Samir', nameAr: 'حسن سمير', number: 1, skin: '#c48a5c', hair: '#1f2937' },
    ),
  },
  {
    id: 'atlas_united',
    name: 'Atlas United',
    nameAr: 'أطلس يونايتد',
    shortCode: 'ATL',
    primaryColor: '#059669',
    secondaryColor: '#ecfdf5',
    starLeader: 'ibrahim',
    rating: 85,
    roster: makeRoster(
      { name: 'Hakim Ziyad', nameAr: 'حكيم زياد', number: 7, skin: '#d49a6f', hair: '#09090b' },
      { name: 'Sofyan Amrabat', nameAr: 'سفيان أمرابط', number: 4, skin: '#c88c60', hair: '#111827' },
      { name: 'Nayef Aguerd', nameAr: 'نايف أكرد', number: 5, skin: '#be8257', hair: '#09090b' },
      { name: 'Achraf Mansour', nameAr: 'أشرف منصور', number: 2, skin: '#d9a679', hair: '#18181b' },
      { name: 'Yassine Bono', nameAr: 'ياسين بونو', number: 1, skin: '#e0b088', hair: '#1f2937' },
    ),
  },
  {
    id: 'alex_waves',
    name: 'Alexandria Waves',
    nameAr: 'أمواج الإسكندرية',
    shortCode: 'ALX',
    primaryColor: '#0ea5e9',
    secondaryColor: '#0f172a',
    starLeader: 'zaki',
    rating: 82,
    roster: makeRoster(
      { name: 'Seif El-Din', nameAr: 'سيف الدين', number: 9, skin: '#d9a679', hair: '#09090b' },
      { name: 'Marwan Ashraf', nameAr: 'مروان أشرف', number: 8, skin: '#c48a5c', hair: '#18181b' },
      { name: 'Khaled Essam', nameAr: 'خالد عصام', number: 6, skin: '#be8257', hair: '#111827' },
      { name: 'Rami Gamal', nameAr: 'رامي جمال', number: 2, skin: '#d49a6f', hair: '#09090b' },
      { name: 'Mahmoud Gad', nameAr: 'محمود جاد', number: 1, skin: '#cfa077', hair: '#1f2937' },
    ),
  },
  {
    id: 'riyadh_crescent',
    name: 'Riyadh Crescent',
    nameAr: 'هلال الرياض',
    shortCode: 'RIY',
    primaryColor: '#1d4ed8',
    secondaryColor: '#f8fafc',
    starLeader: 'neymar',
    rating: 88,
    roster: makeRoster(
      { name: 'Salem Al-Dawsari', nameAr: 'سالم الدوسري', number: 29, skin: '#c88c60', hair: '#09090b' },
      { name: 'Ruben Neves', nameAr: 'روبن نيفيز', number: 8, skin: '#e0b088', hair: '#27201c' },
      { name: 'Kalidou Koulibaly', nameAr: 'كاليدو كوليبالي', number: 3, skin: '#6e4730', hair: '#09090b' },
      { name: 'Hassan Tambakti', nameAr: 'حسان تمبكتي', number: 5, skin: '#be8257', hair: '#111827' },
      { name: 'Mohamed Al-Owais', nameAr: 'محمد العويس', number: 1, skin: '#c48a5c', hair: '#09090b' },
    ),
  },
  {
    id: 'casablanca_lions',
    name: 'Casablanca Lions',
    nameAr: 'أسود الدار البيضاء',
    shortCode: 'CAS',
    primaryColor: '#b91c1c',
    secondaryColor: '#10b981',
    starLeader: 'dembele',
    rating: 84,
    roster: makeRoster(
      { name: 'Soufiane Rahimi', nameAr: 'سفيان رحيمي', number: 21, skin: '#c88c60', hair: '#09090b' },
      { name: 'Azzedine Ounahi', nameAr: 'عز الدين أوناحي', number: 8, skin: '#be8257', hair: '#111827' },
      { name: 'Badr Benoun', nameAr: 'بدر بانون', number: 13, skin: '#d49a6f', hair: '#18181b' },
      { name: 'Yahya Attiyat', nameAr: 'يحيى عطية الله', number: 25, skin: '#cfa077', hair: '#09090b' },
      { name: 'Anas Zniti', nameAr: 'أنس الزنيتي', number: 1, skin: '#d49a6f', hair: '#1f2937' },
    ),
  },
  {
    id: 'dubai_titans',
    name: 'Dubai Titans',
    nameAr: 'عمالقة دبي',
    shortCode: 'DXB',
    primaryColor: '#0f172a',
    secondaryColor: '#fbbf24',
    starLeader: 'ronaldo',
    rating: 86,
    roster: makeRoster(
      { name: 'Ali Mabkhout', nameAr: 'علي مبخوت', number: 7, skin: '#c88c60', hair: '#09090b' },
      { name: 'Omar Abdulrahman', nameAr: 'عمر عبد الرحمن', number: 10, skin: '#d49a6f', hair: '#111827' },
      { name: 'Khalifa Al-Hammadi', nameAr: 'خليفة الحمادي', number: 4, skin: '#be8257', hair: '#09090b' },
      { name: 'Walid Abbas', nameAr: 'وليد عباس', number: 3, skin: '#c48a5c', hair: '#18181b' },
      { name: 'Khalid Eisa', nameAr: 'خالد عيسى', number: 1, skin: '#d49a6f', hair: '#09090b' },
    ),
  },
  {
    id: 'doha_stars',
    name: 'Doha Stars',
    nameAr: 'نجوم الدوحة',
    shortCode: 'DOH',
    primaryColor: '#7f1d1d',
    secondaryColor: '#fde68a',
    starLeader: 'dembele',
    rating: 85,
    roster: makeRoster(
      { name: 'Akram Afif', nameAr: 'أكرم عفيف', number: 11, skin: '#c88c60', hair: '#09090b' },
      { name: 'Almoez Ali', nameAr: 'المعز علي', number: 19, skin: '#8d5a3b', hair: '#111827' },
      { name: 'Boualem Khoukhi', nameAr: 'بوعلام خوخي', number: 16, skin: '#cfa077', hair: '#18181b' },
      { name: 'Bassam Al-Rawi', nameAr: 'بسام الراوي', number: 15, skin: '#d49a6f', hair: '#09090b' },
      { name: 'Meshaal Barsham', nameAr: 'مشعل برشم', number: 1, skin: '#be8257', hair: '#09090b' },
    ),
  },
  {
    id: 'paris_etoile',
    name: 'Paris Étoile',
    nameAr: 'نجم باريس',
    shortCode: 'PAR',
    primaryColor: '#1e1b4b',
    secondaryColor: '#f43f5e',
    starLeader: 'dembele',
    rating: 89,
    roster: makeRoster(
      { name: 'Dembélé', nameAr: 'عثمان ديمبيلي', number: 10, skin: '#6e4730', hair: '#111827', photoUrl: GAME_ASSETS.players.dembele },
      { name: 'Vitinha', nameAr: 'فيتينيا', number: 17, skin: '#e0b088', hair: '#27201c' },
      { name: 'Marquinhos', nameAr: 'ماركينيوس', number: 5, skin: '#c88c60', hair: '#09090b' },
      { name: 'Achraf Hakimi', nameAr: 'أشرف حكيمي', number: 2, skin: '#d49a6f', hair: '#111827' },
      { name: 'Donnarumma', nameAr: 'دوناروما', number: 1, skin: '#e2b58b', hair: '#18181b' },
    ),
  },
  {
    id: 'rio_selecao',
    name: 'Rio Seleção',
    nameAr: 'سامبا ريو',
    shortCode: 'RIO',
    primaryColor: '#eab308',
    secondaryColor: '#15803d',
    starLeader: 'neymar',
    rating: 90,
    roster: makeRoster(
      { name: 'Neymar Jr', nameAr: 'نيمار جونيور', number: 11, skin: '#c88c60', hair: '#785a3c', photoUrl: GAME_ASSETS.players.neymar },
      { name: 'Bruno Guimarães', nameAr: 'برونو غيمارايش', number: 8, skin: '#d49a6f', hair: '#18181b' },
      { name: 'Gabriel Magalhães', nameAr: 'غابرييل ماجاليس', number: 4, skin: '#8d5a3b', hair: '#09090b' },
      { name: 'Danilo Silva', nameAr: 'دانيلو سيلفا', number: 2, skin: '#be8257', hair: '#111827' },
      { name: 'Alisson Becker', nameAr: 'أليسون بيكر', number: 1, skin: '#e0b088', hair: '#3b2618' },
    ),
  },
  {
    id: 'london_royals',
    name: 'London Royals',
    nameAr: 'ملوك لندن',
    shortCode: 'LON',
    primaryColor: '#0369a1',
    secondaryColor: '#f8fafc',
    starLeader: 'dembele',
    rating: 88,
    roster: makeRoster(
      { name: 'Bukayo Saka', nameAr: 'بوكايو ساكا', number: 7, skin: '#6e4730', hair: '#09090b' },
      { name: 'Declan Rice', nameAr: 'ديكلان رايس', number: 41, skin: '#f1c8a5', hair: '#3b2618' },
      { name: 'William Saliba', nameAr: 'ويليام ساليبا', number: 2, skin: '#785038', hair: '#111827' },
      { name: 'Reece James', nameAr: 'ريس جيمس', number: 24, skin: '#8d5a3b', hair: '#09090b' },
      { name: 'Jordan Pickford', nameAr: 'جوردان بيكفورد', number: 1, skin: '#f1c8a5', hair: '#57402a' },
    ),
  },
  {
    id: 'milan_devils',
    name: 'Milan Devils',
    nameAr: 'شياطين ميلانو',
    shortCode: 'MIL',
    primaryColor: '#991b1b',
    secondaryColor: '#09090b',
    starLeader: 'ronaldo',
    rating: 89,
    roster: makeRoster(
      { name: 'Rafael Leão', nameAr: 'رفائيل لياو', number: 10, skin: '#6e4730', hair: '#09090b' },
      { name: 'Nicolò Barella', nameAr: 'نيكولو باريلا', number: 23, skin: '#e0b088', hair: '#27201c' },
      { name: 'Alessandro Bastoni', nameAr: 'أليساندرو باستوني', number: 95, skin: '#e2b58b', hair: '#3b2618' },
      { name: 'Theo Hernández', nameAr: 'ثيو هيرنانديز', number: 19, skin: '#d9a679', hair: '#785a3c' },
      { name: 'Mike Maignan', nameAr: 'مايك ماينان', number: 16, skin: '#6e4730', hair: '#09090b' },
    ),
  },
  {
    id: 'madrid_royals',
    name: 'Madrid Royals',
    nameAr: 'ملكي مدريد',
    shortCode: 'MAD',
    primaryColor: '#f8fafc',
    secondaryColor: '#d97706',
    starLeader: 'ronaldo',
    rating: 92,
    roster: makeRoster(
      { name: 'Ronaldo', nameAr: 'كريستيانو رونالدو', number: 7, skin: '#d49a6f', hair: '#18181b', photoUrl: GAME_ASSETS.players.ronaldo },
      { name: 'Jude Bellingham', nameAr: 'جود بيلينجهام', number: 5, skin: '#b87e54', hair: '#09090b' },
      { name: 'Antonio Rüdiger', nameAr: 'أنطونيو روديغر', number: 22, skin: '#6e4730', hair: '#09090b' },
      { name: 'Dani Carvajal', nameAr: 'داني كارفاخال', number: 2, skin: '#e0b088', hair: '#27201c' },
      { name: 'Thibaut Courtois', nameAr: 'تيبو كورتوا', number: 1, skin: '#f1c8a5', hair: '#3b2618' },
    ),
  },
  {
    id: 'barca_legends',
    name: 'Barça Legends',
    nameAr: 'أساطير برشلونة',
    shortCode: 'BAR',
    primaryColor: '#7f1d1d',
    secondaryColor: '#1d4ed8',
    starLeader: 'messi',
    rating: 92,
    roster: makeRoster(
      { name: 'Messi', nameAr: 'ليونيل ميسي', number: 19, skin: '#e0b088', hair: '#27201c', photoUrl: GAME_ASSETS.players.messi },
      { name: 'Pedri González', nameAr: 'بيدري', number: 8, skin: '#e2b58b', hair: '#18181b' },
      { name: 'Ronald Araújo', nameAr: 'رونالد أراوخو', number: 4, skin: '#c88c60', hair: '#09090b' },
      { name: 'Jules Koundé', nameAr: 'جول كوندي', number: 23, skin: '#6e4730', hair: '#09090b' },
      { name: 'Ter Stegen', nameAr: 'تير شتيغن', number: 1, skin: '#f1c8a5', hair: '#57402a' },
    ),
  },
];

export function buildUserClub(kit: TeamKitConfig): TournamentClub {
  return {
    id: 'user_club',
    name: kit.teamName.trim() || 'AHMED FC',
    nameAr: kit.teamName.trim() || 'AhmedHanyFC',
    shortCode: (kit.badgeText.trim() || 'AH').toUpperCase().slice(0, 3),
    primaryColor: kit.primaryColor,
    secondaryColor: kit.secondaryColor,
    isUser: true,
    rating: 90,
    roster: makeRoster(
      { name: 'Ahmed Hany', nameAr: 'أحمد هاني', number: 10, skin: '#d9a679', hair: '#18181b', photoUrl: GAME_ASSETS.players.ahmed },
      { name: 'Messi', nameAr: 'ليونيل ميسي', number: 19, skin: '#e0b088', hair: '#27201c', photoUrl: GAME_ASSETS.players.messi },
      { name: 'Ronaldo', nameAr: 'كريستيانو رونالدو', number: 7, skin: '#d49a6f', hair: '#18181b', photoUrl: GAME_ASSETS.players.ronaldo },
      { name: 'Neymar Jr', nameAr: 'نيمار جونيور', number: 11, skin: '#c88c60', hair: '#785a3c', photoUrl: GAME_ASSETS.players.neymar },
      { name: 'Youssef (GK)', nameAr: 'يوسف (حارس)', number: 1, skin: '#dba97d', hair: '#1f2937' },
    ),
  };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createTournamentBracket(
  kit: TeamKitConfig,
  format: TournamentFormat = '5v5',
  tiebreaker: TournamentTiebreaker = 'penalties',
  twoVTwoWithGk: boolean = false,
): TournamentState {
  const userClub = buildUserClub(kit);
  const rivals = shuffle(TOURNAMENT_RIVAL_CLUBS);

  const groupIds: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const groups: TournamentGroup[] = [
    {
      id: 'A',
      name: 'Group A',
      nameAr: 'المجموعة A',
      clubIds: [userClub.id, rivals[0].id, rivals[1].id, rivals[2].id],
    },
    {
      id: 'B',
      name: 'Group B',
      nameAr: 'المجموعة B',
      clubIds: [rivals[3].id, rivals[4].id, rivals[5].id, rivals[6].id],
    },
    {
      id: 'C',
      name: 'Group C',
      nameAr: 'المجموعة C',
      clubIds: [rivals[7].id, rivals[8].id, rivals[9].id, rivals[10].id],
    },
    {
      id: 'D',
      name: 'Group D',
      nameAr: 'المجموعة D',
      clubIds: [rivals[11].id, rivals[12].id, rivals[13].id, rivals[14].id],
    },
  ];

  const allClubs = [userClub, ...rivals.slice(0, 15)];
  const clubMap = new Map(allClubs.map((c) => [c.id, c]));

  const matches: TournamentMatch[] = [];
  // 3 Round-Robin Matchdays per Group (4 teams -> 6 matches per group)
  const pairings: [number, number, number][] = [
    [0, 1, 1],
    [2, 3, 1],
    [0, 2, 2],
    [1, 3, 2],
    [0, 3, 3],
    [1, 2, 3],
  ];

  let slot = 0;
  for (const grp of groups) {
    for (const [iA, iB, md] of pairings) {
      matches.push({
        id: `g_${grp.id}_md${md}_${iA}_${iB}`,
        round: 'group',
        groupId: grp.id,
        matchday: md,
        slotIndex: slot++,
        homeClub: clubMap.get(grp.clubIds[iA]) ?? null,
        awayClub: clubMap.get(grp.clubIds[iB]) ?? null,
        homeScore: null,
        awayScore: null,
        winnerId: null,
      });
    }
  }

  // Knockout Stage Placeholders (populated when Group Stage completes)
  for (let i = 0; i < 4; i++) {
    matches.push({
      id: `qf${i + 1}`,
      round: 'qf',
      slotIndex: i,
      homeClub: null,
      awayClub: null,
      homeScore: null,
      awayScore: null,
      winnerId: null,
    });
  }
  for (let i = 0; i < 2; i++) {
    matches.push({
      id: `sf${i + 1}`,
      round: 'sf',
      slotIndex: i,
      homeClub: null,
      awayClub: null,
      homeScore: null,
      awayScore: null,
      winnerId: null,
    });
  }
  matches.push({
    id: 'final',
    round: 'final',
    slotIndex: 0,
    homeClub: null,
    awayClub: null,
    homeScore: null,
    awayScore: null,
    winnerId: null,
  });

  void groupIds;
  return {
    id: `cup_${Date.now()}`,
    format,
    tiebreaker,
    twoVTwoWithGk,
    currentRound: 'group',
    status: 'in_progress',
    groups,
    clubs: allClubs,
    matches,
    championClub: null,
    userGoalsTotal: 0,
    createdAt: Date.now(),
  };
}

export function syncUserClubInTournament(
  state: TournamentState,
  kit: TeamKitConfig,
): TournamentState {
  const updatedUser = buildUserClub(kit);
  const patchClub = (c: TournamentClub | null) =>
    c?.isUser ? updatedUser : c;
  return {
    ...state,
    clubs: state.clubs.map((c) => (c.isUser ? updatedUser : c)),
    championClub: patchClub(state.championClub),
    matches: state.matches.map((m) => ({
      ...m,
      homeClub: patchClub(m.homeClub),
      awayClub: patchClub(m.awayClub),
    })),
  };
}

export function computeGroupStandings(
  state: TournamentState,
  groupId: 'A' | 'B' | 'C' | 'D',
): GroupStandingRow[] {
  const group = state.groups.find((g) => g.id === groupId);
  if (!group) return [];
  const clubMap = new Map(state.clubs.map((c) => [c.id, c]));
  const rows = new Map<string, GroupStandingRow>();

  for (const cid of group.clubIds) {
    const club = clubMap.get(cid);
    if (!club) continue;
    rows.set(cid, {
      club,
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

  for (const m of state.matches) {
    if (m.round !== 'group' || m.groupId !== groupId) continue;
    if (m.homeScore === null || m.awayScore === null || !m.homeClub || !m.awayClub) {
      continue;
    }
    const hRow = rows.get(m.homeClub.id);
    const aRow = rows.get(m.awayClub.id);
    if (!hRow || !aRow) continue;

    hRow.played += 1;
    aRow.played += 1;
    hRow.gf += m.homeScore;
    hRow.ga += m.awayScore;
    aRow.gf += m.awayScore;
    aRow.ga += m.homeScore;
    hRow.gd = hRow.gf - hRow.ga;
    aRow.gd = aRow.gf - aRow.ga;

    if (m.homeScore > m.awayScore) {
      hRow.won += 1;
      hRow.pts += 3;
      aRow.lost += 1;
    } else if (m.awayScore > m.homeScore) {
      aRow.won += 1;
      aRow.pts += 3;
      hRow.lost += 1;
    } else {
      hRow.drawn += 1;
      aRow.drawn += 1;
      hRow.pts += 1;
      aRow.pts += 1;
    }
  }

  return Array.from(rows.values()).sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    if (a.club.isUser !== b.club.isUser) return a.club.isUser ? -1 : 1;
    return b.club.rating - a.club.rating;
  });
}

function simulateAiMatchScore(
  home: TournamentClub,
  away: TournamentClub,
  allowDraw: boolean,
  tiebreaker: TournamentTiebreaker,
): {
  homeScore: number;
  awayScore: number;
  winnerId: string | null;
  isDraw?: boolean;
  decidedByGoldenGoal?: boolean;
  decidedByPenalties?: boolean;
  penaltyHomeScore?: number;
  penaltyAwayScore?: number;
} {
  const diff = (home.rating - away.rating) * 0.045;
  let hs = Math.max(0, Math.round(0.8 + Math.random() * 2.3 + Math.max(0, diff)));
  let as = Math.max(0, Math.round(0.8 + Math.random() * 2.3 + Math.max(0, -diff)));
  if (hs === as) {
    if (allowDraw) {
      return {
        homeScore: hs,
        awayScore: as,
        winnerId: null,
        isDraw: true,
      };
    }
    if (tiebreaker === 'penalties') {
      const homePenWin = Math.random() + diff * 0.3 >= 0.5;
      return {
        homeScore: hs,
        awayScore: as,
        winnerId: homePenWin ? home.id : away.id,
        decidedByPenalties: true,
        penaltyHomeScore: homePenWin ? 5 : 4,
        penaltyAwayScore: homePenWin ? 4 : 5,
      };
    }
    if (Math.random() + diff * 0.35 >= 0.5) hs += 1;
    else as += 1;
    return {
      homeScore: hs,
      awayScore: as,
      winnerId: hs > as ? home.id : away.id,
      decidedByGoldenGoal: true,
    };
  }
  return {
    homeScore: hs,
    awayScore: as,
    winnerId: hs > as ? home.id : away.id,
  };
}

function getWinnerClub(m: TournamentMatch): TournamentClub | null {
  if (!m.winnerId) return null;
  if (m.homeClub?.id === m.winnerId) return m.homeClub;
  if (m.awayClub?.id === m.winnerId) return m.awayClub;
  return null;
}

function isMatchFinished(m: TournamentMatch): boolean {
  return m.homeScore !== null && m.awayScore !== null && (Boolean(m.winnerId) || Boolean(m.isDraw));
}

export function getActiveUserMatch(
  state: TournamentState,
): TournamentMatch | null {
  if (state.status !== 'in_progress') return null;
  return (
    state.matches.find(
      (m) =>
        m.round === state.currentRound &&
        !isMatchFinished(m) &&
        (m.homeClub?.isUser || m.awayClub?.isUser),
    ) ?? null
  );
}

export function getOpponentForMatch(
  match: TournamentMatch,
): TournamentClub | null {
  if (match.homeClub?.isUser) return match.awayClub;
  if (match.awayClub?.isUser) return match.homeClub;
  return match.awayClub ?? match.homeClub;
}

export function recordUserTournamentMatchResult(
  state: TournamentState,
  matchId: string,
  userScore: number,
  oppScore: number,
  options: {
    decidedByGoldenGoal?: boolean;
    decidedByPenalties?: boolean;
    penaltyUserScore?: number;
    penaltyOppScore?: number;
  } = {},
): TournamentState {
  const nextMatches = state.matches.map((m) => ({ ...m }));
  const target = nextMatches.find((m) => m.id === matchId);
  if (!target || !target.homeClub || !target.awayClub) return state;

  const userIsHome = Boolean(target.homeClub.isUser);
  const hs = userIsHome ? userScore : oppScore;
  const as = userIsHome ? oppScore : userScore;

  const penUser = options.penaltyUserScore ?? 0;
  const penOpp = options.penaltyOppScore ?? 0;
  const isTieInReg = userScore === oppScore;

  if (target.round === 'group' && isTieInReg) {
    target.homeScore = hs;
    target.awayScore = as;
    target.isDraw = true;
    target.winnerId = null;
  } else {
    const userWon =
      options.decidedByPenalties && isTieInReg
        ? penUser > penOpp
        : userScore > oppScore;
    target.homeScore = hs;
    target.awayScore = as;
    target.isDraw = false;
    target.winnerId = userWon
      ? userIsHome
        ? target.homeClub.id
        : target.awayClub.id
      : userIsHome
        ? target.awayClub.id
        : target.homeClub.id;
    target.decidedByGoldenGoal = Boolean(options.decidedByGoldenGoal);
    target.decidedByPenalties = Boolean(options.decidedByPenalties);
    if (options.decidedByPenalties) {
      target.penaltyHomeScore = userIsHome ? penUser : penOpp;
      target.penaltyAwayScore = userIsHome ? penOpp : penUser;
    }
  }

  // Simulate any peer AI matches in the same matchday (if group) or same knockout round
  for (const rm of nextMatches) {
    if (rm.id === target.id || isMatchFinished(rm)) continue;
    if (target.round === 'group') {
      if (rm.round === 'group' && rm.matchday === target.matchday && rm.homeClub && rm.awayClub) {
        const sim = simulateAiMatchScore(rm.homeClub, rm.awayClub, true, state.tiebreaker);
        Object.assign(rm, sim);
      }
    } else if (rm.round === target.round && rm.homeClub && rm.awayClub) {
      const sim = simulateAiMatchScore(rm.homeClub, rm.awayClub, false, state.tiebreaker);
      Object.assign(rm, sim);
    }
  }

  const draftState: TournamentState = {
    ...state,
    matches: nextMatches,
    userGoalsTotal: state.userGoalsTotal + userScore,
  };

  // Group stage progression logic
  if (target.round === 'group') {
    const remainingUserGroupMatches = nextMatches.filter(
      (m) =>
        m.round === 'group' &&
        !isMatchFinished(m) &&
        (m.homeClub?.isUser || m.awayClub?.isUser),
    );
    if (remainingUserGroupMatches.length > 0) {
      return draftState;
    }

    // All 3 group matches done: finish any unplayed AI group fixtures
    for (const gm of nextMatches) {
      if (gm.round === 'group' && !isMatchFinished(gm) && gm.homeClub && gm.awayClub) {
        Object.assign(
          gm,
          simulateAiMatchScore(gm.homeClub, gm.awayClub, true, state.tiebreaker),
        );
      }
    }

    const standA = computeGroupStandings(draftState, 'A');
    const standB = computeGroupStandings(draftState, 'B');
    const standC = computeGroupStandings(draftState, 'C');
    const standD = computeGroupStandings(draftState, 'D');

    const byId = new Map(nextMatches.map((m) => [m.id, m]));
    const qf1 = byId.get('qf1')!;
    const qf2 = byId.get('qf2')!;
    const qf3 = byId.get('qf3')!;
    const qf4 = byId.get('qf4')!;

    qf1.homeClub = standA[0]?.club ?? null;
    qf1.awayClub = standB[1]?.club ?? null;
    qf2.homeClub = standC[0]?.club ?? null;
    qf2.awayClub = standD[1]?.club ?? null;
    qf3.homeClub = standB[0]?.club ?? null;
    qf3.awayClub = standA[1]?.club ?? null;
    qf4.homeClub = standD[0]?.club ?? null;
    qf4.awayClub = standC[1]?.club ?? null;

    const userQualified =
      standA[0]?.club.isUser || standA[1]?.club.isUser;

    if (userQualified) {
      return {
        ...draftState,
        currentRound: 'qf',
        status: 'in_progress',
      };
    }

    // Eliminated in Group Stage -> simulate full knockout bracket to show champion
    const simKnockout = (m: TournamentMatch) => {
      if (m.homeClub && m.awayClub && !isMatchFinished(m)) {
        Object.assign(
          m,
          simulateAiMatchScore(m.homeClub, m.awayClub, false, state.tiebreaker),
        );
      }
    };
    simKnockout(qf1);
    simKnockout(qf2);
    simKnockout(qf3);
    simKnockout(qf4);
    const sf1 = byId.get('sf1')!;
    const sf2 = byId.get('sf2')!;
    sf1.homeClub = getWinnerClub(qf1);
    sf1.awayClub = getWinnerClub(qf2);
    sf2.homeClub = getWinnerClub(qf3);
    sf2.awayClub = getWinnerClub(qf4);
    simKnockout(sf1);
    simKnockout(sf2);
    const fin = byId.get('final')!;
    fin.homeClub = getWinnerClub(sf1);
    fin.awayClub = getWinnerClub(sf2);
    simKnockout(fin);

    return {
      ...draftState,
      currentRound: 'group',
      status: 'eliminated',
      championClub: getWinnerClub(fin),
    };
  }

  // Knockout stage progression
  const byId = new Map(nextMatches.map((m) => [m.id, m]));
  const userWonKnockout =
    target.winnerId === (userIsHome ? target.homeClub.id : target.awayClub.id);

  if (target.round === 'qf') {
    const sf1 = byId.get('sf1')!;
    const sf2 = byId.get('sf2')!;
    sf1.homeClub = getWinnerClub(byId.get('qf1')!);
    sf1.awayClub = getWinnerClub(byId.get('qf2')!);
    sf2.homeClub = getWinnerClub(byId.get('qf3')!);
    sf2.awayClub = getWinnerClub(byId.get('qf4')!);
  } else if (target.round === 'sf') {
    const fin = byId.get('final')!;
    fin.homeClub = getWinnerClub(byId.get('sf1')!);
    fin.awayClub = getWinnerClub(byId.get('sf2')!);
  }

  let nextRound: TournamentRound = target.round;
  let nextStatus = state.status;
  let championClub: TournamentClub | null = state.championClub;

  if (!userWonKnockout) {
    nextStatus = 'eliminated';
    if (target.round === 'qf') {
      const sf1 = byId.get('sf1')!;
      const sf2 = byId.get('sf2')!;
      if (sf1.homeClub && sf1.awayClub && !isMatchFinished(sf1)) {
        Object.assign(sf1, simulateAiMatchScore(sf1.homeClub, sf1.awayClub, false, state.tiebreaker));
      }
      if (sf2.homeClub && sf2.awayClub && !isMatchFinished(sf2)) {
        Object.assign(sf2, simulateAiMatchScore(sf2.homeClub, sf2.awayClub, false, state.tiebreaker));
      }
      const fin = byId.get('final')!;
      fin.homeClub = getWinnerClub(sf1);
      fin.awayClub = getWinnerClub(sf2);
    }
    const fin = byId.get('final')!;
    if (fin.homeClub && fin.awayClub && !isMatchFinished(fin)) {
      Object.assign(fin, simulateAiMatchScore(fin.homeClub, fin.awayClub, false, state.tiebreaker));
    }
    championClub = getWinnerClub(fin);
  } else if (target.round === 'qf') {
    nextRound = 'sf';
  } else if (target.round === 'sf') {
    nextRound = 'final';
  } else {
    nextStatus = 'champion';
    championClub = getWinnerClub(target);
  }

  return {
    ...draftState,
    currentRound: nextRound,
    status: nextStatus,
    championClub,
  };
}
