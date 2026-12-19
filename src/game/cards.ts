import { GAME_ASSETS } from './assets';
import type { OnlinePlayerPayload } from './onlineProtocol';
import {
  CardLevelsMap,
  Difficulty,
  GemRewardBreakdown,
  OnlineSquadSlot,
  PackTierId,
  PlayerCard,
  SquadLineupConfig,
  TopupOrderKind,
} from './types';

export const STARTING_GEMS = 40;
export const STARTING_UPGRADE_COINS = 120;
export const OWNER_GEMS = 9_999_999;
export const OWNER_UPGRADE_COINS = 9_999_999;
export const MAX_CARD_LEVEL = 6;
export const OWNER_ACCOUNT_EMAIL = 'ah0093503@gmail.com';
export const STORE_TRANSFER_NUMBER = '01019724713';

export interface StorePackage {
  id: string;
  kind: TopupOrderKind;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  amount: number;
  priceEgp: number;
  cardId?: string;
  featured?: boolean;
  deal10?: boolean;
  rare?: boolean;
}

export const STORE_PACKAGES: StorePackage[] = [
  // Gems Packages (including tempting 10 EGP deal)
  {
    id: 'gems_600_10',
    kind: 'gems',
    titleAr: '600 جوهرة (عرض 10 جنيه 🔥)',
    titleEn: '600 Gems (10 EGP Deal 🔥)',
    subtitleAr: 'عرض خاطف مغري — افتح باقات الآن بسعر خيالي!',
    subtitleEn: 'Hot flash deal — open packs right away for 10 EGP!',
    amount: 600,
    priceEgp: 10,
    featured: true,
    deal10: true,
  },
  {
    id: 'gems_1000',
    kind: 'gems',
    titleAr: '1,000 جوهرة',
    titleEn: '1,000 Gems',
    subtitleAr: 'مناسبة لفتح باقات الأساطير والذهب',
    subtitleEn: 'Open multiple Gold & Legend packs',
    amount: 1000,
    priceEgp: 15,
  },
  {
    id: 'gems_5000',
    kind: 'gems',
    titleAr: '5,000 جوهرة',
    titleEn: '5,000 Gems',
    subtitleAr: 'أفضل عرض — افتح باقات أسطورية بلا حدود',
    subtitleEn: 'Best Value — huge pack opening haul',
    amount: 5000,
    priceEgp: 50,
    featured: true,
  },
  {
    id: 'gems_12000',
    kind: 'gems',
    titleAr: '12,000 جوهرة',
    titleEn: '12,000 Gems',
    subtitleAr: 'حزمة الأبطال لجمع كل نجوم العالم',
    subtitleEn: 'Champion bundle for collecting every star',
    amount: 12000,
    priceEgp: 100,
  },
  {
    id: 'gems_30000',
    kind: 'gems',
    titleAr: '30,000 جوهرة',
    titleEn: '30,000 Gems',
    subtitleAr: 'حزمة الأساطير الضخمة لتقفيل اللعبة',
    subtitleEn: 'Mega bundle for completing all leagues',
    amount: 30000,
    priceEgp: 200,
    rare: true,
  },
  // Upgrade Coins Packages (عملات التطوير + عرض 10 جنيه)
  {
    id: 'coins_1200_10',
    kind: 'coins',
    titleAr: '1,200 عملة تطوير (عرض 10 جنيه 🔥)',
    titleEn: '1,200 Coins (10 EGP Deal 🔥)',
    subtitleAr: 'طوّر نجمك حتى المستوى +3 بسعر 10 جنيه فقط!',
    subtitleEn: 'Boost a star up to +3 for just 10 EGP!',
    amount: 1200,
    priceEgp: 10,
    featured: true,
    deal10: true,
  },
  {
    id: 'coins_1500',
    kind: 'coins',
    titleAr: '1,500 عملة تطوير',
    titleEn: '1,500 Upgrade Coins',
    subtitleAr: 'طوّر نجمك حتى المستوى +3',
    subtitleEn: 'Upgrade a star up to level +3',
    amount: 1500,
    priceEgp: 20,
  },
  {
    id: 'coins_5000',
    kind: 'coins',
    titleAr: '5,000 عملة تطوير',
    titleEn: '5,000 Upgrade Coins',
    subtitleAr: 'العرض الرسمي — 5,000 عملة بـ 50 جنيه',
    subtitleEn: 'Official Pack — 5,000 Coins for 50 EGP',
    amount: 5000,
    priceEgp: 50,
    featured: true,
  },
  {
    id: 'coins_12000',
    kind: 'coins',
    titleAr: '12,000 عملة تطوير',
    titleEn: '12,000 Upgrade Coins',
    subtitleAr: 'لتطوير تشكيلتك الأساسية بالكامل لأعلى لفل',
    subtitleEn: 'Max out your entire starting 5 lineup',
    amount: 12000,
    priceEgp: 100,
    rare: true,
  },
  // Tempting 10 EGP Player Deals
  {
    id: 'card_zizo_10',
    kind: 'card',
    titleAr: 'زيزو (عرض 10 جنيه 🔥)',
    titleEn: 'Zizo (10 EGP Deal 🔥)',
    subtitleAr: 'نجم الدوري المصري بصورته الرسمية',
    subtitleEn: 'Egyptian League star instant unlock',
    amount: 1,
    cardId: 'zizo_bronze',
    priceEgp: 10,
    deal10: true,
  },
  {
    id: 'card_yamal_10',
    kind: 'card',
    titleAr: 'لامين يامال (عرض 10 جنيه 🔥)',
    titleEn: 'Lamine Yamal (10 EGP Deal 🔥)',
    subtitleAr: 'جوهرة برشلونة الذهبية بسعر رمزي!',
    subtitleEn: 'Barcelona golden wonderkid for 10 EGP!',
    amount: 1,
    cardId: 'yamal_gold',
    priceEgp: 10,
    deal10: true,
    featured: true,
  },
  {
    id: 'card_palmer_10',
    kind: 'card',
    titleAr: 'كول بالمر (عرض 10 جنيه 🔥)',
    titleEn: 'Cole Palmer (10 EGP Deal 🔥)',
    subtitleAr: 'نجم تشيلسي والدوري الإنجليزي فوراً',
    subtitleEn: 'Premier League star instant unlock',
    amount: 1,
    cardId: 'palmer_gold',
    priceEgp: 10,
    deal10: true,
  },
  // Direct Star Player Cards
  {
    id: 'card_ahmed_icon',
    kind: 'card',
    titleAr: 'كارت أحمد هاني أيقونة (94)',
    titleEn: 'Ahmed Hany Icon (94)',
    subtitleAr: 'فتح مباشر لكارت الكابتن الأسطوري',
    subtitleEn: 'Instant unlock for the legendary captain',
    amount: 1,
    cardId: 'ahmed_icon',
    priceEgp: 75,
  },
  {
    id: 'card_messi_icon',
    kind: 'card',
    titleAr: 'كارت ليونيل ميسي أيقونة (95)',
    titleEn: 'Lionel Messi Icon (95)',
    subtitleAr: 'أسطورة الأرجنتين بمهارات 98 DRI',
    subtitleEn: 'Argentina icon with 98 dribbling',
    amount: 1,
    cardId: 'messi_icon',
    priceEgp: 100,
    featured: true,
  },
  {
    id: 'card_ronaldo_icon',
    kind: 'card',
    titleAr: 'كارت كريستيانو رونالدو أيقونة (95)',
    titleEn: 'Cristiano Ronaldo Icon (95)',
    subtitleAr: 'صاروخ ماديرا بتسديد 97 SHO',
    subtitleEn: 'Portuguese icon with 97 shooting',
    amount: 1,
    cardId: 'ronaldo_icon',
    priceEgp: 100,
  },
  {
    id: 'card_mbappe_icon',
    kind: 'card',
    titleAr: 'كارت كيليان مبابي أيقونة (93)',
    titleEn: 'Kylian Mbappé Icon (93)',
    subtitleAr: 'سرعة خارقة 98 PAC في الهجوم',
    subtitleEn: 'Blazing 98 pace forward',
    amount: 1,
    cardId: 'mbappe_icon',
    priceEgp: 85,
  },
  {
    id: 'card_salah_icon',
    kind: 'card',
    titleAr: 'كارت محمد صلاح أيقونة (92)',
    titleEn: 'Mohamed Salah Icon (92)',
    subtitleAr: 'الملك المصري نجم الدوري الإنجليزي',
    subtitleEn: 'Egyptian King of the Premier League',
    amount: 1,
    cardId: 'salah_icon',
    priceEgp: 80,
  },
  // ULTRA-RARE Paid Exclusive Legends (لا توجد في البكجات العادية!)
  {
    id: 'card_ronaldo_prime_99',
    kind: 'card',
    titleAr: '👑 رونالدو برايم نادر (99 OVR)',
    titleEn: '👑 Prime Ronaldo CR7 (99 OVR)',
    subtitleAr: 'نسخة نادرة حصرية بالمتجر فقط — لا تظهر بالبكجات!',
    subtitleEn: 'Store-exclusive ultra-rare legend card!',
    amount: 1,
    cardId: 'ronaldo_prime_99',
    priceEgp: 180,
    rare: true,
    featured: true,
  },
  {
    id: 'card_messi_prime_99',
    kind: 'card',
    titleAr: '👑 ميسي برايم نادر (99 OVR)',
    titleEn: '👑 Prime Messi GOAT (99 OVR)',
    subtitleAr: 'نسخة نادرة حصرية بالمتجر فقط — مراوغة 99!',
    subtitleEn: 'Store-exclusive ultra-rare GOAT card!',
    amount: 1,
    cardId: 'messi_prime_99',
    priceEgp: 180,
    rare: true,
    featured: true,
  },
  {
    id: 'card_ahmed_prime_99',
    kind: 'card',
    titleAr: '👑 أحمد هاني برايم أسطوري (99 OVR)',
    titleEn: '👑 Prime Ahmed Hany (99 OVR)',
    subtitleAr: 'أقوى كارت نادر حصري للكابتن في اللعبة كاملة!',
    subtitleEn: 'Ultimate store-exclusive captain card!',
    amount: 1,
    cardId: 'ahmed_prime_99',
    priceEgp: 150,
    rare: true,
  },
  {
    id: 'card_mbappe_prime_98',
    kind: 'card',
    titleAr: '👑 مبابي برايم نادر (98 OVR)',
    titleEn: '👑 Prime Mbappé (98 OVR)',
    subtitleAr: 'نسخة نادرة حصرية بسرعة 99 خارقة!',
    subtitleEn: 'Store-exclusive 99 pace legend!',
    amount: 1,
    cardId: 'mbappe_prime_98',
    priceEgp: 140,
    rare: true,
  },
];

export function isOwnerAccountEmail(
  email: string | null | undefined,
  emailVerified = true,
): boolean {
  if (!email || !emailVerified) return false;
  return email.trim().toLowerCase() === OWNER_ACCOUNT_EMAIL;
}

export const PLAYER_CARDS: PlayerCard[] = [
  // FREE STARTER CAPTAIN + BASE 7 CLUBMATES (Full 5+3 playable on minute 1)
  {
    id: 'ahmed_hany_starter',
    name: 'AHMED HANY',
    nameAr: 'أحمد هاني',
    shortName: 'AHMED',
    number: 10,
    ovr: 86,
    position: 'FWD',
    rarity: 'starter',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'AHFC',
    accentColor: '#fbbf24',
    skin: '#d9a679',
    hair: '#18181b',
    photoUrl: GAME_ASSETS.players.ahmed,
    isFreeStarter: true,
    stats: { pac: 88, sho: 87, pas: 84, dri: 89, def: 54, phy: 80 },
  },
  {
    id: 'mano_starter',
    name: 'MANO',
    nameAr: 'مانو',
    shortName: 'MANO',
    number: 1,
    ovr: 76,
    position: 'GK',
    rarity: 'starter',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'AHFC',
    accentColor: '#38bdf8',
    skin: '#d8a074',
    hair: '#1f2937',
    photoUrl: null,
    stats: { pac: 68, sho: 60, pas: 72, dri: 68, def: 78, phy: 80 },
  },
  {
    id: 'zaki_starter',
    name: 'ZAKI',
    nameAr: 'ذكي محمد',
    shortName: 'ZAKI',
    number: 4,
    ovr: 77,
    position: 'DEF',
    rarity: 'starter',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'AHFC',
    accentColor: '#ef4444',
    skin: '#be8257',
    hair: '#09090b',
    photoUrl: null,
    stats: { pac: 75, sho: 68, pas: 73, dri: 72, def: 79, phy: 81 },
  },
  {
    id: 'ibrahim_starter',
    name: 'IBRAHIM',
    nameAr: 'إبراهيم ربيع',
    shortName: 'IBRAHIM',
    number: 8,
    ovr: 78,
    position: 'MID',
    rarity: 'starter',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'AHFC',
    accentColor: '#10b981',
    skin: '#cf976b',
    hair: '#1f2937',
    photoUrl: null,
    stats: { pac: 77, sho: 75, pas: 80, dri: 79, def: 68, phy: 76 },
  },
  {
    id: 'elsayed_starter',
    name: 'EL-SAYED',
    nameAr: 'السيد',
    shortName: 'ELSAYED',
    number: 9,
    ovr: 76,
    position: 'FWD',
    rarity: 'starter',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'AHFC',
    accentColor: '#f97316',
    skin: '#d7a176',
    hair: '#18181b',
    photoUrl: null,
    stats: { pac: 79, sho: 77, pas: 72, dri: 76, def: 46, phy: 74 },
  },
  {
    id: 'youssef_starter',
    name: 'YOUSSEF',
    nameAr: 'يوسف',
    shortName: 'YOUSSEF',
    number: 14,
    ovr: 75,
    position: 'MID',
    rarity: 'starter',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'AHFC',
    accentColor: '#eab308',
    skin: '#cfa07a',
    hair: '#27272a',
    photoUrl: null,
    stats: { pac: 76, sho: 71, pas: 76, dri: 75, def: 64, phy: 72 },
  },
  {
    id: 'mazen_starter',
    name: 'MAZEN',
    nameAr: 'مازن',
    shortName: 'MAZEN',
    number: 5,
    ovr: 75,
    position: 'DEF',
    rarity: 'starter',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'AHFC',
    accentColor: '#06b6d4',
    skin: '#c4895e',
    hair: '#111827',
    photoUrl: null,
    stats: { pac: 73, sho: 63, pas: 70, dri: 69, def: 77, phy: 78 },
  },
  {
    id: 'abdelrahman_starter',
    name: 'ABDELRAHMAN',
    nameAr: 'عبدالرحمن',
    shortName: 'ABDO',
    number: 17,
    ovr: 76,
    position: 'FWD',
    rarity: 'starter',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'AHFC',
    accentColor: '#a855f7',
    skin: '#d9a679',
    hair: '#18181b',
    photoUrl: null,
    stats: { pac: 78, sho: 76, pas: 70, dri: 77, def: 44, phy: 73 },
  },

  // BRONZE TIER (OVR 80–84)
  {
    id: 'mano_wall_bronze',
    name: 'MANO PRO',
    nameAr: 'مانو الحائط',
    shortName: 'MANO',
    number: 1,
    ovr: 82,
    position: 'GK',
    rarity: 'bronze',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'PRO',
    accentColor: '#cd7f32',
    skin: '#d8a074',
    hair: '#1f2937',
    photoUrl: null,
    stats: { pac: 74, sho: 66, pas: 77, dri: 72, def: 84, phy: 85 },
  },
  {
    id: 'zaki_pro_bronze',
    name: 'ZAKI PRO',
    nameAr: 'ذكي المحترف',
    shortName: 'ZAKI',
    number: 4,
    ovr: 83,
    position: 'DEF',
    rarity: 'bronze',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'PRO',
    accentColor: '#cd7f32',
    skin: '#be8257',
    hair: '#09090b',
    photoUrl: null,
    stats: { pac: 81, sho: 72, pas: 78, dri: 77, def: 85, phy: 86 },
  },
  {
    id: 'ibrahim_pro_bronze',
    name: 'IBRAHIM PRO',
    nameAr: 'إبراهيم النجم',
    shortName: 'IBRAHIM',
    number: 8,
    ovr: 84,
    position: 'MID',
    rarity: 'bronze',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'PRO',
    accentColor: '#cd7f32',
    skin: '#cf976b',
    hair: '#1f2937',
    photoUrl: null,
    stats: { pac: 83, sho: 81, pas: 86, dri: 84, def: 74, phy: 80 },
  },
  {
    id: 'elsayed_pro_bronze',
    name: 'EL-SAYED PRO',
    nameAr: 'السيد تيربو',
    shortName: 'ELSAYED',
    number: 9,
    ovr: 82,
    position: 'FWD',
    rarity: 'bronze',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'PRO',
    accentColor: '#cd7f32',
    skin: '#d7a176',
    hair: '#18181b',
    photoUrl: null,
    stats: { pac: 86, sho: 83, pas: 76, dri: 82, def: 50, phy: 78 },
  },

  // GOLD TIER (OVR 87–90) — Famous World Superstars
  {
    id: 'dembele_gold',
    name: 'DEMBÉLÉ',
    nameAr: 'عثمان ديمبيلي',
    shortName: 'DEMBELE',
    number: 10,
    ovr: 88,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'FR',
    nationName: 'France',
    clubTag: 'PAR',
    accentColor: '#f59e0b',
    skin: '#6e4730',
    hair: '#111827',
    photoUrl: GAME_ASSETS.players.dembele,
    stats: { pac: 94, sho: 83, pas: 85, dri: 92, def: 42, phy: 72 },
  },
  {
    id: 'yamal_gold',
    name: 'LAMINE YAMAL',
    nameAr: 'لامين يامال',
    shortName: 'YAMAL',
    number: 19,
    ovr: 88,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'ES',
    nationName: 'Spain',
    clubTag: 'FCB',
    accentColor: '#f59e0b',
    skin: '#c48f68',
    hair: '#18181b',
    photoUrl: GAME_ASSETS.players.yamal,
    stats: { pac: 90, sho: 84, pas: 86, dri: 92, def: 45, phy: 70 },
  },
  {
    id: 'modric_gold',
    name: 'MODRIĆ',
    nameAr: 'لوكا مودريتش',
    shortName: 'MODRIC',
    number: 10,
    ovr: 89,
    position: 'MID',
    rarity: 'gold',
    nationCode: 'HR',
    nationName: 'Croatia',
    clubTag: 'RMA',
    accentColor: '#f59e0b',
    skin: '#e0b797',
    hair: '#7c5d3a',
    photoUrl: GAME_ASSETS.players.modric,
    stats: { pac: 78, sho: 82, pas: 93, dri: 90, def: 76, phy: 74 },
  },
  {
    id: 'neymar_gold',
    name: 'NEYMAR JR',
    nameAr: 'نيمار جونيور',
    shortName: 'NEYMAR',
    number: 11,
    ovr: 90,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'BR',
    nationName: 'Brazil',
    clubTag: 'BRA',
    accentColor: '#f59e0b',
    skin: '#c88c60',
    hair: '#785a3c',
    photoUrl: GAME_ASSETS.players.neymar,
    stats: { pac: 89, sho: 87, pas: 88, dri: 95, def: 42, phy: 68 },
  },
  {
    id: 'vandijk_gold',
    name: 'VAN DIJK',
    nameAr: 'فان دايك',
    shortName: 'VANDIJK',
    number: 4,
    ovr: 90,
    position: 'DEF',
    rarity: 'gold',
    nationCode: 'NL',
    nationName: 'Netherlands',
    clubTag: 'LIV',
    accentColor: '#f59e0b',
    skin: '#a9734f',
    hair: '#1f2937',
    photoUrl: GAME_ASSETS.players.vandijk,
    stats: { pac: 83, sho: 66, pas: 79, dri: 76, def: 92, phy: 91 },
  },
  {
    id: 'courtois_gold',
    name: 'COURTOIS',
    nameAr: 'كورتوا',
    shortName: 'COURTOIS',
    number: 1,
    ovr: 90,
    position: 'GK',
    rarity: 'gold',
    nationCode: 'BE',
    nationName: 'Belgium',
    clubTag: 'RMA',
    accentColor: '#f59e0b',
    skin: '#e0b797',
    hair: '#27201c',
    photoUrl: GAME_ASSETS.players.courtois,
    stats: { pac: 76, sho: 68, pas: 81, dri: 75, def: 92, phy: 90 },
  },

  // ICON / LEGEND TIER (OVR 91–95) — World Football Icons
  {
    id: 'bellingham_icon',
    name: 'BELLINGHAM',
    nameAr: 'جود بيلينجهام',
    shortName: 'BELLINGHAM',
    number: 5,
    ovr: 91,
    position: 'MID',
    rarity: 'icon',
    nationCode: 'GB',
    nationName: 'England',
    clubTag: 'RMA',
    accentColor: '#fbbf24',
    skin: '#a67452',
    hair: '#18181b',
    photoUrl: GAME_ASSETS.players.bellingham,
    stats: { pac: 85, sho: 88, pas: 89, dri: 90, def: 82, phy: 88 },
  },
  {
    id: 'debruyne_icon',
    name: 'DE BRUYNE',
    nameAr: 'كيفن دي بروين',
    shortName: 'DE BRUYNE',
    number: 17,
    ovr: 91,
    position: 'MID',
    rarity: 'icon',
    nationCode: 'BE',
    nationName: 'Belgium',
    clubTag: 'MCI',
    accentColor: '#fbbf24',
    skin: '#e8c4a6',
    hair: '#b99352',
    photoUrl: GAME_ASSETS.players.debruyne,
    stats: { pac: 80, sho: 89, pas: 95, dri: 88, def: 71, phy: 81 },
  },
  {
    id: 'salah_icon',
    name: 'MO SALAH',
    nameAr: 'محمد صلاح',
    shortName: 'SALAH',
    number: 11,
    ovr: 92,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'EGY',
    accentColor: '#fbbf24',
    skin: '#c9936a',
    hair: '#18181b',
    photoUrl: GAME_ASSETS.players.salah,
    stats: { pac: 93, sho: 91, pas: 87, dri: 92, def: 49, phy: 81 },
  },
  {
    id: 'vinicius_icon',
    name: 'VINÍCIUS JR',
    nameAr: 'فينيسيوس جونيور',
    shortName: 'VINI JR',
    number: 7,
    ovr: 92,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'BR',
    nationName: 'Brazil',
    clubTag: 'RMA',
    accentColor: '#fbbf24',
    skin: '#6e4730',
    hair: '#111827',
    photoUrl: GAME_ASSETS.players.vinicius,
    stats: { pac: 96, sho: 87, pas: 85, dri: 95, def: 38, phy: 74 },
  },
  {
    id: 'haaland_icon',
    name: 'HAALAND',
    nameAr: 'إيرلينج هالاند',
    shortName: 'HAALAND',
    number: 9,
    ovr: 93,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'NO',
    nationName: 'Norway',
    clubTag: 'MCI',
    accentColor: '#fbbf24',
    skin: '#e8c4a6',
    hair: '#d4b46a',
    photoUrl: GAME_ASSETS.players.haaland,
    stats: { pac: 91, sho: 96, pas: 74, dri: 83, def: 48, phy: 93 },
  },
  {
    id: 'mbappe_icon',
    name: 'MBAPPÉ',
    nameAr: 'كيليان مبابي',
    shortName: 'MBAPPE',
    number: 9,
    ovr: 93,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'FR',
    nationName: 'France',
    clubTag: 'FRA',
    accentColor: '#fbbf24',
    skin: '#8a5d42',
    hair: '#111827',
    photoUrl: GAME_ASSETS.players.mbappe,
    stats: { pac: 97, sho: 92, pas: 84, dri: 94, def: 41, phy: 81 },
  },
  {
    id: 'ahmed_icon',
    name: 'AHMED HANY ICON',
    nameAr: 'أحمد هاني الأساطير',
    shortName: 'AHMED',
    number: 10,
    ovr: 94,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'EG',
    nationName: 'Egypt',
    clubTag: 'ICON',
    accentColor: '#fde047',
    skin: '#d9a679',
    hair: '#18181b',
    photoUrl: GAME_ASSETS.players.ahmed,
    stats: { pac: 94, sho: 94, pas: 91, dri: 95, def: 62, phy: 87 },
  },
  {
    id: 'messi_icon',
    name: 'MESSI',
    nameAr: 'ليونيل ميسي',
    shortName: 'MESSI',
    number: 10,
    ovr: 95,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'AR',
    nationName: 'Argentina',
    clubTag: 'ARG',
    accentColor: '#fde047',
    skin: '#e0b088',
    hair: '#27201c',
    photoUrl: GAME_ASSETS.players.messi,
    stats: { pac: 89, sho: 95, pas: 96, dri: 98, def: 42, phy: 76 },
  },
  {
    id: 'ronaldo_icon',
    name: 'RONALDO',
    nameAr: 'كريستيانو رونالدو',
    shortName: 'RONALDO',
    number: 7,
    ovr: 95,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'PT',
    nationName: 'Portugal',
    clubTag: 'POR',
    accentColor: '#fde047',
    skin: '#d49a6f',
    hair: '#18181b',
    photoUrl: GAME_ASSETS.players.ronaldo,
    stats: { pac: 92, sho: 97, pas: 86, dri: 92, def: 45, phy: 91 },
  },
  // ALL-LEAGUE EXPANSION CARDS (Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Saudi Pro, MLS, Egyptian League)
  {
    id: 'palmer_gold',
    name: 'COLE PALMER',
    nameAr: 'كول بالمر',
    shortName: 'PALMER',
    number: 20,
    ovr: 88,
    position: 'MID',
    rarity: 'gold',
    nationCode: 'GB',
    nationName: 'England',
    nationNameAr: 'إنجلترا',
    clubTag: 'CHE',
    clubName: 'Chelsea',
    clubNameAr: 'تشيلسي',
    league: 'Premier League',
    leagueAr: 'الدوري الإنجليزي',
    accentColor: '#2563eb',
    skin: '#e6c0a1',
    hair: '#927858',
    photoUrl: null,
    stats: { pac: 84, sho: 87, pas: 88, dri: 89, def: 52, phy: 72 },
  },
  {
    id: 'saka_gold',
    name: 'BUKAYO SAKA',
    nameAr: 'بوكايو ساكا',
    shortName: 'SAKA',
    number: 7,
    ovr: 89,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'GB',
    nationName: 'England',
    nationNameAr: 'إنجلترا',
    clubTag: 'ARS',
    clubName: 'Arsenal',
    clubNameAr: 'أرسنال',
    league: 'Premier League',
    leagueAr: 'الدوري الإنجليزي',
    accentColor: '#dc2626',
    skin: '#6e472b',
    hair: '#111827',
    photoUrl: null,
    stats: { pac: 90, sho: 86, pas: 86, dri: 90, def: 64, phy: 76 },
  },
  {
    id: 'son_gold',
    name: 'SON HEUNG-MIN',
    nameAr: 'سون هيونج مين',
    shortName: 'SON',
    number: 7,
    ovr: 88,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'KR',
    nationName: 'South Korea',
    nationNameAr: 'كوريا الجنوبية',
    clubTag: 'TOT',
    clubName: 'Tottenham',
    clubNameAr: 'توتنهام',
    league: 'Premier League',
    leagueAr: 'الدوري الإنجليزي',
    accentColor: '#e2e8f0',
    skin: '#e4be9e',
    hair: '#111827',
    photoUrl: null,
    stats: { pac: 90, sho: 89, pas: 84, dri: 87, def: 46, phy: 73 },
  },
  {
    id: 'bruno_gold',
    name: 'BRUNO FERNANDES',
    nameAr: 'برونو فيرنانديز',
    shortName: 'BRUNO',
    number: 8,
    ovr: 88,
    position: 'MID',
    rarity: 'gold',
    nationCode: 'PT',
    nationName: 'Portugal',
    nationNameAr: 'البرتغال',
    clubTag: 'MUN',
    clubName: 'Man United',
    clubNameAr: 'مانشستر يونايتد',
    league: 'Premier League',
    leagueAr: 'الدوري الإنجليزي',
    accentColor: '#dc2626',
    skin: '#dcb08d',
    hair: '#27201c',
    photoUrl: null,
    stats: { pac: 75, sho: 86, pas: 91, dri: 85, def: 68, phy: 77 },
  },
  {
    id: 'alisson_gold',
    name: 'ALISSON',
    nameAr: 'أليسون بيكر',
    shortName: 'ALISSON',
    number: 1,
    ovr: 89,
    position: 'GK',
    rarity: 'gold',
    nationCode: 'BR',
    nationName: 'Brazil',
    nationNameAr: 'البرازيل',
    clubTag: 'LIV',
    clubName: 'Liverpool',
    clubNameAr: 'ليفربول',
    league: 'Premier League',
    leagueAr: 'الدوري الإنجليزي',
    accentColor: '#ef4444',
    skin: '#d9ac85',
    hair: '#3f2e21',
    photoUrl: null,
    stats: { pac: 70, sho: 64, pas: 84, dri: 72, def: 90, phy: 88 },
  },
  {
    id: 'lewandowski_gold',
    name: 'LEWANDOWSKI',
    nameAr: 'روبرت ليفاندوفسكي',
    shortName: 'LEWA',
    number: 9,
    ovr: 89,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'PL',
    nationName: 'Poland',
    nationNameAr: 'بولندا',
    clubTag: 'FCB',
    clubName: 'Barcelona',
    clubNameAr: 'برشلونة',
    league: 'La Liga',
    leagueAr: 'الدوري الإسباني',
    accentColor: '#1d4ed8',
    skin: '#e5bea0',
    hair: '#27201c',
    photoUrl: null,
    stats: { pac: 79, sho: 92, pas: 81, dri: 86, def: 44, phy: 85 },
  },
  {
    id: 'pedri_gold',
    name: 'PEDRI',
    nameAr: 'بيدري',
    shortName: 'PEDRI',
    number: 8,
    ovr: 87,
    position: 'MID',
    rarity: 'gold',
    nationCode: 'ES',
    nationName: 'Spain',
    nationNameAr: 'إسبانيا',
    clubTag: 'FCB',
    clubName: 'Barcelona',
    clubNameAr: 'برشلونة',
    league: 'La Liga',
    leagueAr: 'الدوري الإسباني',
    accentColor: '#2563eb',
    skin: '#e2b695',
    hair: '#1f2937',
    photoUrl: null,
    stats: { pac: 82, sho: 76, pas: 89, dri: 90, def: 71, phy: 72 },
  },
  {
    id: 'valverde_gold',
    name: 'VALVERDE',
    nameAr: 'فيديريكو فالفيردي',
    shortName: 'VALVERDE',
    number: 8,
    ovr: 89,
    position: 'MID',
    rarity: 'gold',
    nationCode: 'UY',
    nationName: 'Uruguay',
    nationNameAr: 'أوروجواي',
    clubTag: 'RMA',
    clubName: 'Real Madrid',
    clubNameAr: 'ريال مدريد',
    league: 'La Liga',
    leagueAr: 'الدوري الإسباني',
    accentColor: '#f8fafc',
    skin: '#e2b898',
    hair: '#27201c',
    photoUrl: null,
    stats: { pac: 89, sho: 85, pas: 86, dri: 85, def: 83, phy: 86 },
  },
  {
    id: 'oblak_gold',
    name: 'JAN OBLAK',
    nameAr: 'يان أوبلاك',
    shortName: 'OBLAK',
    number: 13,
    ovr: 88,
    position: 'GK',
    rarity: 'gold',
    nationCode: 'SI',
    nationName: 'Slovenia',
    nationNameAr: 'سلوفينيا',
    clubTag: 'ATM',
    clubName: 'Atletico Madrid',
    clubNameAr: 'أتلتيكو مدريد',
    league: 'La Liga',
    leagueAr: 'الدوري الإسباني',
    accentColor: '#dc2626',
    skin: '#e6c1a2',
    hair: '#27201c',
    photoUrl: null,
    stats: { pac: 66, sho: 58, pas: 76, dri: 68, def: 89, phy: 87 },
  },
  {
    id: 'lautaro_icon',
    name: 'LAUTARO',
    nameAr: 'لاوتارو مارتينيز',
    shortName: 'LAUTARO',
    number: 10,
    ovr: 90,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'AR',
    nationName: 'Argentina',
    nationNameAr: 'الأرجنتين',
    clubTag: 'INT',
    clubName: 'Inter Milan',
    clubNameAr: 'إنتر ميلان',
    league: 'Serie A',
    leagueAr: 'الدوري الإيطالي',
    accentColor: '#2563eb',
    skin: '#d9aa82',
    hair: '#111827',
    photoUrl: null,
    stats: { pac: 87, sho: 91, pas: 80, dri: 88, def: 52, phy: 86 },
  },
  {
    id: 'barella_gold',
    name: 'BARELLA',
    nameAr: 'نيكولو باريلا',
    shortName: 'BARELLA',
    number: 23,
    ovr: 87,
    position: 'MID',
    rarity: 'gold',
    nationCode: 'IT',
    nationName: 'Italy',
    nationNameAr: 'إيطاليا',
    clubTag: 'INT',
    clubName: 'Inter Milan',
    clubNameAr: 'إنتر ميلان',
    league: 'Serie A',
    leagueAr: 'الدوري الإيطالي',
    accentColor: '#1d4ed8',
    skin: '#e5bf9e',
    hair: '#3b2b1e',
    photoUrl: null,
    stats: { pac: 84, sho: 79, pas: 87, dri: 87, def: 82, phy: 80 },
  },
  {
    id: 'leao_gold',
    name: 'RAFAEL LEÃO',
    nameAr: 'رافائيل لياو',
    shortName: 'LEÃO',
    number: 10,
    ovr: 88,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'PT',
    nationName: 'Portugal',
    nationNameAr: 'البرتغال',
    clubTag: 'ACM',
    clubName: 'AC Milan',
    clubNameAr: 'ميلان',
    league: 'Serie A',
    leagueAr: 'الدوري الإيطالي',
    accentColor: '#ef4444',
    skin: '#7c4d2e',
    hair: '#111827',
    photoUrl: null,
    stats: { pac: 95, sho: 83, pas: 82, dri: 91, def: 38, phy: 82 },
  },
  {
    id: 'theo_gold',
    name: 'THEO HERNÁNDEZ',
    nameAr: 'ثيو هيرنانديز',
    shortName: 'THEO',
    number: 19,
    ovr: 88,
    position: 'DEF',
    rarity: 'gold',
    nationCode: 'FR',
    nationName: 'France',
    nationNameAr: 'فرنسا',
    clubTag: 'ACM',
    clubName: 'AC Milan',
    clubNameAr: 'ميلان',
    league: 'Serie A',
    leagueAr: 'الدوري الإيطالي',
    accentColor: '#dc2626',
    skin: '#e2b794',
    hair: '#a18661',
    photoUrl: null,
    stats: { pac: 95, sho: 78, pas: 81, dri: 85, def: 83, phy: 87 },
  },
  {
    id: 'kane_icon',
    name: 'HARRY KANE',
    nameAr: 'هاري كين',
    shortName: 'KANE',
    number: 9,
    ovr: 91,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'GB',
    nationName: 'England',
    nationNameAr: 'إنجلترا',
    clubTag: 'FCB',
    clubName: 'Bayern Munich',
    clubNameAr: 'بايرن ميونخ',
    league: 'Bundesliga',
    leagueAr: 'الدوري الألماني',
    accentColor: '#dc2626',
    skin: '#ecc6a8',
    hair: '#8f6d45',
    photoUrl: null,
    stats: { pac: 76, sho: 95, pas: 88, dri: 86, def: 50, phy: 86 },
  },
  {
    id: 'musiala_gold',
    name: 'MUSIALA',
    nameAr: 'جمال موسيالا',
    shortName: 'MUSIALA',
    number: 42,
    ovr: 89,
    position: 'MID',
    rarity: 'gold',
    nationCode: 'DE',
    nationName: 'Germany',
    nationNameAr: 'ألمانيا',
    clubTag: 'FCB',
    clubName: 'Bayern Munich',
    clubNameAr: 'بايرن ميونخ',
    league: 'Bundesliga',
    leagueAr: 'الدوري الألماني',
    accentColor: '#dc2626',
    skin: '#cf9e76',
    hair: '#18181b',
    photoUrl: null,
    stats: { pac: 87, sho: 83, pas: 86, dri: 94, def: 62, phy: 72 },
  },
  {
    id: 'wirtz_gold',
    name: 'FLORIAN WIRTZ',
    nameAr: 'فلوريان فيرتز',
    shortName: 'WIRTZ',
    number: 10,
    ovr: 89,
    position: 'MID',
    rarity: 'gold',
    nationCode: 'DE',
    nationName: 'Germany',
    nationNameAr: 'ألمانيا',
    clubTag: 'B04',
    clubName: 'Leverkusen',
    clubNameAr: 'باير ليفركوزن',
    league: 'Bundesliga',
    leagueAr: 'الدوري الألماني',
    accentColor: '#ef4444',
    skin: '#e8c4a7',
    hair: '#6e5235',
    photoUrl: null,
    stats: { pac: 84, sho: 84, pas: 90, dri: 92, def: 58, phy: 71 },
  },
  {
    id: 'neuer_gold',
    name: 'MANUEL NEUER',
    nameAr: 'مانويل نوير',
    shortName: 'NEUER',
    number: 1,
    ovr: 87,
    position: 'GK',
    rarity: 'gold',
    nationCode: 'DE',
    nationName: 'Germany',
    nationNameAr: 'ألمانيا',
    clubTag: 'FCB',
    clubName: 'Bayern Munich',
    clubNameAr: 'بايرن ميونخ',
    league: 'Bundesliga',
    leagueAr: 'الدوري الألماني',
    accentColor: '#ef4444',
    skin: '#ecc7a8',
    hair: '#785c3a',
    photoUrl: null,
    stats: { pac: 68, sho: 64, pas: 88, dri: 72, def: 88, phy: 85 },
  },
  {
    id: 'hakimi_gold',
    name: 'ACHRAF HAKIMI',
    nameAr: 'أشرف حكيمي',
    shortName: 'HAKIMI',
    number: 2,
    ovr: 87,
    position: 'DEF',
    rarity: 'gold',
    nationCode: 'MA',
    nationName: 'Morocco',
    nationNameAr: 'المغرب',
    clubTag: 'PSG',
    clubName: 'PSG',
    clubNameAr: 'باريس سان جيرمان',
    league: 'Ligue 1',
    leagueAr: 'الدوري الفرنسي',
    accentColor: '#1d4ed8',
    skin: '#d9ab84',
    hair: '#18181b',
    photoUrl: null,
    stats: { pac: 94, sho: 76, pas: 82, dri: 84, def: 82, phy: 81 },
  },
  {
    id: 'donnarumma_gold',
    name: 'DONNARUMMA',
    nameAr: 'دوناروما',
    shortName: 'GIGIO',
    number: 99,
    ovr: 88,
    position: 'GK',
    rarity: 'gold',
    nationCode: 'IT',
    nationName: 'Italy',
    nationNameAr: 'إيطاليا',
    clubTag: 'PSG',
    clubName: 'PSG',
    clubNameAr: 'باريس سان جيرمان',
    league: 'Ligue 1',
    leagueAr: 'الدوري الفرنسي',
    accentColor: '#1e40af',
    skin: '#e4be9c',
    hair: '#27201c',
    photoUrl: null,
    stats: { pac: 68, sho: 55, pas: 74, dri: 68, def: 89, phy: 89 },
  },
  {
    id: 'benzema_gold',
    name: 'KARIM BENZEMA',
    nameAr: 'كريم بنزيما',
    shortName: 'BENZEMA',
    number: 9,
    ovr: 89,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'FR',
    nationName: 'France',
    nationNameAr: 'فرنسا',
    clubTag: 'ITT',
    clubName: 'Al-Ittihad',
    clubNameAr: 'الاتحاد',
    league: 'Saudi Pro',
    leagueAr: 'الدوري السعودي',
    accentColor: '#facc15',
    skin: '#d8ab82',
    hair: '#18181b',
    photoUrl: null,
    stats: { pac: 80, sho: 90, pas: 86, dri: 88, def: 42, phy: 82 },
  },
  {
    id: 'mahrez_gold',
    name: 'RIYAD MAHREZ',
    nameAr: 'رياض محرز',
    shortName: 'MAHREZ',
    number: 7,
    ovr: 87,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'DZ',
    nationName: 'Algeria',
    nationNameAr: 'الجزائر',
    clubTag: 'AHL',
    clubName: 'Al-Ahli',
    clubNameAr: 'الأهلي السعودي',
    league: 'Saudi Pro',
    leagueAr: 'الدوري السعودي',
    accentColor: '#16a34a',
    skin: '#cfa178',
    hair: '#18181b',
    photoUrl: null,
    stats: { pac: 85, sho: 84, pas: 87, dri: 91, def: 40, phy: 68 },
  },
  {
    id: 'koulibaly_gold',
    name: 'KOULIBALY',
    nameAr: 'كاليدو كوليبالي',
    shortName: 'KOULIBALY',
    number: 3,
    ovr: 86,
    position: 'DEF',
    rarity: 'gold',
    nationCode: 'SN',
    nationName: 'Senegal',
    nationNameAr: 'السنغال',
    clubTag: 'HIL',
    clubName: 'Al-Hilal',
    clubNameAr: 'الهلال',
    league: 'Saudi Pro',
    leagueAr: 'الدوري السعودي',
    accentColor: '#2563eb',
    skin: '#5b3921',
    hair: '#111827',
    photoUrl: null,
    stats: { pac: 80, sho: 42, pas: 68, dri: 68, def: 88, phy: 90 },
  },
  {
    id: 'suarez_gold',
    name: 'LUIS SUÁREZ',
    nameAr: 'لويس سواريز',
    shortName: 'SUÁREZ',
    number: 9,
    ovr: 85,
    position: 'FWD',
    rarity: 'gold',
    nationCode: 'UY',
    nationName: 'Uruguay',
    nationNameAr: 'أوروجواي',
    clubTag: 'MIA',
    clubName: 'Inter Miami',
    clubNameAr: 'إنتر ميامي',
    league: 'MLS',
    leagueAr: 'الدوري الأمريكي',
    accentColor: '#f472b6',
    skin: '#e0b38d',
    hair: '#1f2937',
    photoUrl: null,
    stats: { pac: 72, sho: 89, pas: 82, dri: 83, def: 48, phy: 84 },
  },
  {
    id: 'zizo_bronze',
    name: 'ZIZO',
    nameAr: 'أحمد سيد زيزو',
    shortName: 'ZIZO',
    number: 25,
    ovr: 84,
    position: 'FWD',
    rarity: 'bronze',
    nationCode: 'EG',
    nationName: 'Egypt',
    nationNameAr: 'مصر',
    clubTag: 'ZMK',
    clubName: 'Zamalek',
    clubNameAr: 'الزمالك',
    league: 'Egyptian League',
    leagueAr: 'الدوري المصري',
    accentColor: '#f8fafc',
    skin: '#cfa177',
    hair: '#18181b',
    photoUrl: null,
    stats: { pac: 86, sho: 83, pas: 84, dri: 84, def: 58, phy: 76 },
  },
  {
    id: 'emam_bronze',
    name: 'EMAM ASHOUR',
    nameAr: 'إمام عاشور',
    shortName: 'EMAM',
    number: 22,
    ovr: 83,
    position: 'MID',
    rarity: 'bronze',
    nationCode: 'EG',
    nationName: 'Egypt',
    nationNameAr: 'مصر',
    clubTag: 'AHY',
    clubName: 'Al Ahly',
    clubNameAr: 'الأهلي',
    league: 'Egyptian League',
    leagueAr: 'الدوري المصري',
    accentColor: '#dc2626',
    skin: '#c79369',
    hair: '#111827',
    photoUrl: null,
    stats: { pac: 82, sho: 83, pas: 82, dri: 83, def: 74, phy: 84 },
  },
  {
    id: 'elshenawy_bronze',
    name: 'EL-SHENAWY',
    nameAr: 'محمد الشناوي',
    shortName: 'SHENAWY',
    number: 1,
    ovr: 83,
    position: 'GK',
    rarity: 'bronze',
    nationCode: 'EG',
    nationName: 'Egypt',
    nationNameAr: 'مصر',
    clubTag: 'AHY',
    clubName: 'Al Ahly',
    clubNameAr: 'الأهلي',
    league: 'Egyptian League',
    leagueAr: 'الدوري المصري',
    accentColor: '#ef4444',
    skin: '#cfa078',
    hair: '#18181b',
    photoUrl: null,
    stats: { pac: 66, sho: 54, pas: 72, dri: 64, def: 85, phy: 86 },
  },
  // Ultra-Rare Store-Exclusive Prime Legends
  {
    id: 'ronaldo_prime_99',
    name: 'CRISTIANO PRIME',
    nameAr: 'كريستيانو رونالدو برايم',
    shortName: 'CR7 PRIME',
    number: 7,
    ovr: 99,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'PT',
    nationName: 'Portugal',
    nationNameAr: 'البرتغال',
    clubTag: 'CR7',
    clubName: 'Prime Legends',
    clubNameAr: 'الأساطير النادرة',
    league: 'Saudi Pro',
    leagueAr: 'الدوري السعودي',
    accentColor: '#facc15',
    skin: '#d9a679',
    hair: '#141414',
    photoUrl: GAME_ASSETS.players.ronaldo,
    stats: { pac: 98, sho: 99, pas: 93, dri: 97, def: 62, phy: 96 },
  },
  {
    id: 'messi_prime_99',
    name: 'LIONEL MESSI PRIME',
    nameAr: 'ليونيل ميسي برايم',
    shortName: 'MESSI PRIME',
    number: 10,
    ovr: 99,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'AR',
    nationName: 'Argentina',
    nationNameAr: 'الأرجنتين',
    clubTag: 'GOAT',
    clubName: 'Prime Legends',
    clubNameAr: 'الأساطير النادرة',
    league: 'MLS',
    leagueAr: 'الدوري الأمريكي',
    accentColor: '#38bdf8',
    skin: '#e7c19e',
    hair: '#27201c',
    photoUrl: GAME_ASSETS.players.messi,
    stats: { pac: 97, sho: 99, pas: 99, dri: 99, def: 58, phy: 88 },
  },
  {
    id: 'ahmed_prime_99',
    name: 'AHMED HANY PRIME',
    nameAr: 'أحمد هاني برايم',
    shortName: 'AHMED PRIME',
    number: 10,
    ovr: 99,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'EG',
    nationName: 'Egypt',
    nationNameAr: 'مصر',
    clubTag: 'AHFC',
    clubName: 'AhmedHanyFC',
    clubNameAr: 'أحمد هاني FC',
    league: 'Egyptian League',
    leagueAr: 'الدوري المصري',
    accentColor: '#f59e0b',
    skin: '#d9a679',
    hair: '#18181b',
    photoUrl: GAME_ASSETS.players.ahmed,
    stats: { pac: 99, sho: 99, pas: 97, dri: 99, def: 75, phy: 94 },
  },
  {
    id: 'mbappe_prime_98',
    name: 'MBAPPÉ PRIME',
    nameAr: 'كيليان مبابي برايم',
    shortName: 'KM9 PRIME',
    number: 9,
    ovr: 98,
    position: 'FWD',
    rarity: 'icon',
    nationCode: 'FR',
    nationName: 'France',
    nationNameAr: 'فرنسا',
    clubTag: 'RMA',
    clubName: 'Real Madrid',
    clubNameAr: 'ريال مدريد',
    league: 'La Liga',
    leagueAr: 'الدوري الإسباني',
    accentColor: '#e2e8f0',
    skin: '#8d5b3e',
    hair: '#0c0c0e',
    photoUrl: GAME_ASSETS.players.mbappe,
    stats: { pac: 99, sho: 98, pas: 92, dri: 98, def: 52, phy: 91 },
  },
];

// Enrich legacy/original cards with Nation Arabic, Club Name, and League metadata for walkout reveals
const CARD_META_OVERRIDES: Record<
  string,
  Pick<PlayerCard, 'nationNameAr' | 'clubName' | 'clubNameAr' | 'league' | 'leagueAr'>
> = {
  ahmed_hany_starter: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  mano_starter: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  zaki_starter: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  ibrahim_starter: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  elsayed_starter: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  youssef_starter: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  mazen_starter: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  abdelrahman_starter: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  mano_wall_bronze: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  zaki_pro_bronze: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  ibrahim_pro_bronze: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  elsayed_pro_bronze: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  dembele_gold: { nationNameAr: 'فرنسا', clubName: 'PSG', clubNameAr: 'باريس سان جيرمان', league: 'Ligue 1', leagueAr: 'الدوري الفرنسي' },
  yamal_gold: { nationNameAr: 'إسبانيا', clubName: 'Barcelona', clubNameAr: 'برشلونة', league: 'La Liga', leagueAr: 'الدوري الإسباني' },
  modric_gold: { nationNameAr: 'كرواتيا', clubName: 'Real Madrid', clubNameAr: 'ريال مدريد', league: 'La Liga', leagueAr: 'الدوري الإسباني' },
  neymar_gold: { nationNameAr: 'البرازيل', clubName: 'Al-Hilal', clubNameAr: 'الهلال', league: 'Saudi Pro', leagueAr: 'الدوري السعودي' },
  vandijk_gold: { nationNameAr: 'هولندا', clubName: 'Liverpool', clubNameAr: 'ليفربول', league: 'Premier League', leagueAr: 'الدوري الإنجليزي' },
  courtois_gold: { nationNameAr: 'بلجيكا', clubName: 'Real Madrid', clubNameAr: 'ريال مدريد', league: 'La Liga', leagueAr: 'الدوري الإسباني' },
  bellingham_icon: { nationNameAr: 'إنجلترا', clubName: 'Real Madrid', clubNameAr: 'ريال مدريد', league: 'La Liga', leagueAr: 'الدوري الإسباني' },
  debruyne_icon: { nationNameAr: 'بلجيكا', clubName: 'Man City', clubNameAr: 'مانشستر سيتي', league: 'Premier League', leagueAr: 'الدوري الإنجليزي' },
  salah_icon: { nationNameAr: 'مصر', clubName: 'Liverpool', clubNameAr: 'ليفربول', league: 'Premier League', leagueAr: 'الدوري الإنجليزي' },
  vinicius_icon: { nationNameAr: 'البرازيل', clubName: 'Real Madrid', clubNameAr: 'ريال مدريد', league: 'La Liga', leagueAr: 'الدوري الإسباني' },
  haaland_icon: { nationNameAr: 'النرويج', clubName: 'Man City', clubNameAr: 'مانشستر سيتي', league: 'Premier League', leagueAr: 'الدوري الإنجليزي' },
  mbappe_icon: { nationNameAr: 'فرنسا', clubName: 'Real Madrid', clubNameAr: 'ريال مدريد', league: 'La Liga', leagueAr: 'الدوري الإسباني' },
  ahmed_icon: { nationNameAr: 'مصر', clubName: 'AhmedHanyFC', clubNameAr: 'أحمد هاني FC', league: 'Egyptian League', leagueAr: 'الدوري المصري' },
  messi_icon: { nationNameAr: 'الأرجنتين', clubName: 'Inter Miami', clubNameAr: 'إنتر ميامي', league: 'MLS', leagueAr: 'الدوري الأمريكي' },
  ronaldo_icon: { nationNameAr: 'البرتغال', clubName: 'Al-Nassr', clubNameAr: 'النصر السعودي', league: 'Saudi Pro', leagueAr: 'الدوري السعودي' },
};

const CARD_PHOTO_OVERRIDES: Record<string, string> = {
  palmer_gold: GAME_ASSETS.players.palmer,
  saka_gold: GAME_ASSETS.players.saka,
  son_gold: GAME_ASSETS.players.son,
  bruno_gold: GAME_ASSETS.players.bruno,
  alisson_gold: GAME_ASSETS.players.alisson,
  lewandowski_gold: GAME_ASSETS.players.lewandowski,
  pedri_gold: GAME_ASSETS.players.pedri,
  valverde_gold: GAME_ASSETS.players.valverde,
  oblak_gold: GAME_ASSETS.players.oblak,
  lautaro_icon: GAME_ASSETS.players.lautaro,
  barella_gold: GAME_ASSETS.players.barella,
  leao_gold: GAME_ASSETS.players.leao,
  theo_gold: GAME_ASSETS.players.theo,
  kane_icon: GAME_ASSETS.players.kane,
  musiala_gold: GAME_ASSETS.players.musiala,
  wirtz_gold: GAME_ASSETS.players.wirtz,
  neuer_gold: GAME_ASSETS.players.neuer,
  hakimi_gold: GAME_ASSETS.players.hakimi,
  donnarumma_gold: GAME_ASSETS.players.donnarumma,
  benzema_gold: GAME_ASSETS.players.benzema,
  mahrez_gold: GAME_ASSETS.players.mahrez,
  koulibaly_gold: GAME_ASSETS.players.koulibaly,
  suarez_gold: GAME_ASSETS.players.suarez,
  zizo_bronze: GAME_ASSETS.players.zizo,
  emam_bronze: GAME_ASSETS.players.emam,
  elshenawy_bronze: GAME_ASSETS.players.elshenawy,
};

for (const card of PLAYER_CARDS) {
  const meta = CARD_META_OVERRIDES[card.id];
  if (meta) {
    card.nationNameAr = card.nationNameAr ?? meta.nationNameAr;
    card.clubName = card.clubName ?? meta.clubName;
    card.clubNameAr = card.clubNameAr ?? meta.clubNameAr;
    card.league = card.league ?? meta.league;
    card.leagueAr = card.leagueAr ?? meta.leagueAr;
  }
  const photo = CARD_PHOTO_OVERRIDES[card.id];
  if (photo && !card.photoUrl) {
    card.photoUrl = photo;
  }
}

export const CARD_LEAGUES: Array<{ id: string; labelAr: string; labelEn: string }> = [
  { id: 'all', labelAr: 'الكل', labelEn: 'All' },
  { id: 'Premier League', labelAr: 'إنجليزي', labelEn: 'Premier' },
  { id: 'La Liga', labelAr: 'إسباني', labelEn: 'La Liga' },
  { id: 'Serie A', labelAr: 'إيطالي', labelEn: 'Serie A' },
  { id: 'Bundesliga', labelAr: 'ألماني', labelEn: 'Bundesliga' },
  { id: 'Ligue 1', labelAr: 'فرنسي', labelEn: 'Ligue 1' },
  { id: 'Saudi Pro', labelAr: 'سعودي', labelEn: 'Saudi Pro' },
  { id: 'MLS', labelAr: 'أمريكي', labelEn: 'MLS' },
  { id: 'Egyptian League', labelAr: 'مصري', labelEn: 'Egypt' },
];

export const DEFAULT_OWNED_CARD_IDS: string[] = [
  'ahmed_hany_starter',
  'mano_starter',
  'zaki_starter',
  'ibrahim_starter',
  'elsayed_starter',
  'youssef_starter',
  'mazen_starter',
  'abdelrahman_starter',
];

export const DEFAULT_SQUAD_LINEUP: SquadLineupConfig = {
  starters: [
    'mano_starter',
    'zaki_starter',
    'ibrahim_starter',
    'ahmed_hany_starter',
    'elsayed_starter',
  ],
  subs: ['youssef_starter', 'mazen_starter', 'abdelrahman_starter'],
};

export const ALL_CARD_IDS: string[] = PLAYER_CARDS.map((c) => c.id);

export const OWNER_BEST_SQUAD: SquadLineupConfig = {
  starters: [
    'courtois_gold',
    'vandijk_gold',
    'debruyne_icon',
    'messi_icon',
    'ronaldo_icon',
  ],
  subs: ['ahmed_icon', 'mbappe_icon', 'salah_icon'],
};

export interface PackDefinition {
  id: PackTierId;
  costGems: number;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  minOvr: number;
  maxOvr: number;
  weights: { bronze: number; gold: number; icon: number };
}

export const PACK_DEFINITIONS: PackDefinition[] = [
  {
    id: 'bronze',
    costGems: 100,
    titleAr: 'باقة برونزية',
    titleEn: 'Bronze Pack',
    subtitleAr: 'كروت محترفين من كل الدوريات + فرصة لكرت ذهبي',
    subtitleEn: 'Pro cards across all leagues + Gold chance',
    minOvr: 82,
    maxOvr: 90,
    weights: { bronze: 78, gold: 22, icon: 0 },
  },
  {
    id: 'gold',
    costGems: 280,
    titleAr: 'باقة ذهبية',
    titleEn: 'Gold Elite Pack',
    subtitleAr: 'نجوم الدوريات الخمس الكبرى + فرصة أسطورة',
    subtitleEn: 'Top 5 league stars + Icon walkout chance',
    minOvr: 86,
    maxOvr: 95,
    weights: { bronze: 10, gold: 70, icon: 20 },
  },
  {
    id: 'legend',
    costGems: 550,
    titleAr: 'باقة الأساطير',
    titleEn: 'Icons Legend Pack',
    subtitleAr: 'مضمون نجم OVR 90+ (صلاح، مبابي، ميسي، رونالدو، كين...)',
    subtitleEn: 'Guaranteed 90+ Icon (Salah, Mbappé, Messi, Ronaldo, Kane...)',
    minOvr: 90,
    maxOvr: 95,
    weights: { bronze: 0, gold: 20, icon: 80 },
  },
];

export const DUPLICATE_GEM_REFUND: Record<PlayerCard['rarity'], number> = {
  starter: 12,
  bronze: 25,
  gold: 65,
  icon: 140,
};

/**
 * Exponential card upgrade cost: Level 0->1 = 120, 1->2 = 240, 2->3 = 480, etc.
 */
export function getCardUpgradeCost(currentLevel: number): number {
  const lvl = Math.max(0, Math.floor(currentLevel));
  if (lvl >= MAX_CARD_LEVEL) return 0;
  return 120 * Math.pow(2, lvl);
}

/**
 * Returns a card with its stats boosted by +level (capped at 99).
 */
export function getUpgradedCard(card: PlayerCard, level = 0): PlayerCard {
  const lvl = Math.min(MAX_CARD_LEVEL, Math.max(0, Math.floor(level)));
  if (lvl === 0) return card;
  const boost = (v: number) => Math.min(99, v + lvl);
  return {
    ...card,
    ovr: boost(card.ovr),
    stats: {
      pac: boost(card.stats.pac),
      sho: boost(card.stats.sho),
      pas: boost(card.stats.pas),
      dri: boost(card.stats.dri),
      def: boost(card.stats.def),
      phy: boost(card.stats.phy),
    },
  };
}

export function buildUpgradedOnlineSquadPayload(
  lineup: SquadLineupConfig,
  cardLevels: CardLevelsMap = {},
): { starters: OnlineSquadSlot[]; subs: OnlineSquadSlot[] } {
  const mapCard = (id: string): OnlineSquadSlot => {
    const raw = getCardById(id);
    const c = getUpgradedCard(raw, cardLevels[id] || 0);
    return {
      id: c.id,
      name: c.name,
      nameAr: c.nameAr,
      number: c.number,
      ovr: c.ovr,
      position: c.position,
      photoUrl: c.photoUrl,
      skin: c.skin,
      hair: c.hair,
      stats: { ...c.stats },
    };
  };
  return {
    starters: lineup.starters.map(mapCard),
    subs: lineup.subs.map(mapCard),
  };
}

export function cardIdsToOnlineSlots(
  ids: string[],
  cardLevels: CardLevelsMap = {},
): OnlineSquadSlot[] {
  return ids.map((id) => {
    const raw = getCardById(id);
    const c = getUpgradedCard(raw, cardLevels[id] || 0);
    return {
      id: c.id,
      name: c.name,
      nameAr: c.nameAr,
      number: c.number,
      ovr: c.ovr,
      position: c.position,
      photoUrl: c.photoUrl,
      skin: c.skin,
      hair: c.hair,
      stats: { ...c.stats },
    };
  });
}

export function getCardById(id: string): PlayerCard {
  return (
    PLAYER_CARDS.find((c) => c.id === id) ?? PLAYER_CARDS[0]
  );
}

export function rollPackCard(packId: PackTierId, ownedCardIds: string[]): {
  card: PlayerCard;
  isDuplicate: boolean;
  refundGems: number;
} {
  const def = PACK_DEFINITIONS.find((p) => p.id === packId) ?? PACK_DEFINITIONS[0];
  const r = Math.random() * 100;
  let targetRarity: 'bronze' | 'gold' | 'icon' = 'bronze';
  if (r < def.weights.icon) {
    targetRarity = 'icon';
  } else if (r < def.weights.icon + def.weights.gold) {
    targetRarity = 'gold';
  } else {
    targetRarity = 'bronze';
  }

  const isStoreExclusive = (id: string) => id.includes('_prime_');
  let pool = PLAYER_CARDS.filter(
    (c) => c.rarity === targetRarity && !isStoreExclusive(c.id),
  );
  if (packId === 'legend') {
    const highPool = pool.filter((c) => c.ovr >= 90);
    if (highPool.length > 0) pool = highPool;
  }
  if (pool.length === 0) {
    pool = PLAYER_CARDS.filter(
      (c) => c.rarity !== 'starter' && !isStoreExclusive(c.id),
    );
  }

  // Slight preference toward cards not yet owned to keep pack openings exciting
  const unowned = pool.filter((c) => !ownedCardIds.includes(c.id));
  const finalPool =
    unowned.length > 0 && Math.random() < 0.72 ? unowned : pool;
  const chosen = finalPool[Math.floor(Math.random() * finalPool.length)] ?? pool[0];
  const isDuplicate = ownedCardIds.includes(chosen.id);
  return {
    card: chosen,
    isDuplicate,
    refundGems: isDuplicate ? DUPLICATE_GEM_REFUND[chosen.rarity] : 0,
  };
}

export function sanitizeSquadLineup(
  raw: Partial<SquadLineupConfig> | null | undefined,
  ownedIds: string[],
): SquadLineupConfig {
  const validOwned = new Set(ownedIds);
  const fallbackAll = Array.from(new Set([...ownedIds, ...DEFAULT_OWNED_CARD_IDS]));
  const starters: string[] = [];
  const subs: string[] = [];
  const used = new Set<string>();

  const tryPick = (candidate: string | undefined): string | null => {
    if (candidate && validOwned.has(candidate) && !used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
    return null;
  };

  for (let i = 0; i < 5; i++) {
    const picked =
      tryPick(raw?.starters?.[i]) ?? tryPick(DEFAULT_SQUAD_LINEUP.starters[i]);
    if (picked) {
      starters.push(picked);
    } else {
      const alt = fallbackAll.find((id) => !used.has(id)) ?? PLAYER_CARDS[0].id;
      used.add(alt);
      starters.push(alt);
    }
  }

  for (let i = 0; i < 3; i++) {
    const picked =
      tryPick(raw?.subs?.[i]) ?? tryPick(DEFAULT_SQUAD_LINEUP.subs[i]);
    if (picked) {
      subs.push(picked);
    } else {
      const alt = fallbackAll.find((id) => !used.has(id)) ?? PLAYER_CARDS[0].id;
      used.add(alt);
      subs.push(alt);
    }
  }

  return { starters, subs };
}

export function buildOnlineSquadPayload(
  lineup: SquadLineupConfig,
): { starters: OnlineSquadSlot[]; subs: OnlineSquadSlot[] } {
  const mapCard = (id: string): OnlineSquadSlot => {
    const c = getCardById(id);
    return {
      id: c.id,
      name: c.name,
      nameAr: c.nameAr,
      number: c.number,
      ovr: c.ovr,
      position: c.position,
      photoUrl: c.photoUrl,
      skin: c.skin,
      hair: c.hair,
      stats: { ...c.stats },
    };
  };
  return {
    starters: lineup.starters.map(mapCard),
    subs: lineup.subs.map(mapCard),
  };
}

export function computeTeamOvr(lineup: SquadLineupConfig): number {
  const cards = lineup.starters.map(getCardById);
  if (cards.length === 0) return 75;
  const sum = cards.reduce((acc, c) => acc + c.ovr, 0);
  return Math.round(sum / cards.length);
}

/**
 * Computes Gems awarded after any completed match or tournament round/trophy.
 * Difficulty strictly scales rewards: Easy < Medium < Hard.
 */
export function calculateMatchGemsReward(params: {
  difficulty: Difficulty;
  won: boolean;
  drew: boolean;
  goalsFor: number;
  isOnline: boolean;
  isCupMatch: boolean;
  wonCupFinal: boolean;
  advancedCupRound: boolean;
}): GemRewardBreakdown {
  const {
    difficulty,
    won,
    drew,
    goalsFor,
    isOnline,
    isCupMatch,
    wonCupFinal,
    advancedCupRound,
  } = params;

  const baseByDiff: Record<Difficulty, number> = {
    easy: 2,
    medium: 5,
    hard: 10,
  };
  const winBonusByDiff: Record<Difficulty, number> = {
    easy: 5,
    medium: 12,
    hard: 25,
  };
  const drawBonusByDiff: Record<Difficulty, number> = {
    easy: 2,
    medium: 5,
    hard: 10,
  };
  const goalRateByDiff: Record<Difficulty, number> = {
    easy: 0,
    medium: 1,
    hard: 2,
  };
  const cupChampByDiff: Record<Difficulty, number> = {
    easy: 40,
    medium: 90,
    hard: 180,
  };
  const cupRoundByDiff: Record<Difficulty, number> = {
    easy: 8,
    medium: 18,
    hard: 35,
  };

  const base = baseByDiff[difficulty];
  const resultBonus = won
    ? winBonusByDiff[difficulty]
    : drew
      ? drawBonusByDiff[difficulty]
      : 0;
  const goalBonus = Math.min(5, Math.max(0, goalsFor)) * goalRateByDiff[difficulty];
  const onlineBonus = isOnline ? (won ? 12 : drew ? 5 : 2) : 0;
  let cupBonus = 0;
  if (wonCupFinal) {
    cupBonus = cupChampByDiff[difficulty];
  } else if (isCupMatch && advancedCupRound) {
    cupBonus = cupRoundByDiff[difficulty];
  }

  // Upgrade coins (عملات التطوير) earned alongside Gems every match
  const coinsBaseByDiff: Record<Difficulty, number> = {
    easy: 20,
    medium: 45,
    hard: 85,
  };
  const coinsWinByDiff: Record<Difficulty, number> = {
    easy: 25,
    medium: 55,
    hard: 95,
  };
  const coinsCupChampByDiff: Record<Difficulty, number> = {
    easy: 120,
    medium: 220,
    hard: 380,
  };
  const upgradeCoinsTotal =
    coinsBaseByDiff[difficulty] +
    (won ? coinsWinByDiff[difficulty] : drew ? Math.round(coinsWinByDiff[difficulty] * 0.45) : 0) +
    Math.min(5, Math.max(0, goalsFor)) * 8 +
    (isOnline ? (won ? 60 : 20) : 0) +
    (wonCupFinal ? coinsCupChampByDiff[difficulty] : isCupMatch && advancedCupRound ? 40 : 0);

  return {
    total: base + resultBonus + goalBonus + cupBonus + onlineBonus,
    base,
    resultBonus,
    goalBonus,
    cupBonus,
    onlineBonus,
    upgradeCoinsTotal,
    difficulty,
    labelKey: wonCupFinal ? 'cup' : won ? 'win' : drew ? 'draw' : 'loss',
  };
}

/**
 * Picks the highest-OVR card from an online player profile (starters & subs)
 * so the pre-match VS face-off always showcases each player's top star.
 */
export function getStarPlayerCardFromProfile(
  profile: OnlinePlayerPayload,
): PlayerCard {
  const starters = Array.isArray(profile.squad?.starters)
    ? profile.squad.starters
    : [];
  const subs = Array.isArray(profile.squad?.subs) ? profile.squad.subs : [];
  const candidates: Array<{ slot: OnlineSquadSlot; isStarter: boolean }> = [
    ...starters.map((slot) => ({ slot, isStarter: true })),
    ...subs.map((slot) => ({ slot, isStarter: false })),
  ];

  if (candidates.length === 0) {
    return getCardById('ahmed_hany_starter');
  }

  candidates.sort((a, b) => {
    const ovrDiff = (b.slot.ovr || 0) - (a.slot.ovr || 0);
    if (ovrDiff !== 0) return ovrDiff;
    if (a.isStarter !== b.isStarter) return a.isStarter ? -1 : 1;
    const scoreA =
      (a.slot.stats?.pac || 0) +
      (a.slot.stats?.sho || 0) +
      (a.slot.stats?.dri || 0);
    const scoreB =
      (b.slot.stats?.pac || 0) +
      (b.slot.stats?.sho || 0) +
      (b.slot.stats?.dri || 0);
    return scoreB - scoreA;
  });

  const best = candidates[0].slot;
  const known = PLAYER_CARDS.find((c) => c.id === best.id);
  if (known) return known;

  return {
    id: best.id,
    name: best.name,
    nameAr: best.nameAr || best.name,
    shortName: best.name.split(' ')[0]?.toUpperCase() || best.name,
    number: best.number || 10,
    ovr: best.ovr || 82,
    position: best.position || 'FWD',
    rarity: best.ovr >= 91 ? 'icon' : best.ovr >= 85 ? 'gold' : 'bronze',
    nationCode: 'EG',
    nationName: 'World',
    clubTag: 'PRO',
    accentColor: '#fbbf24',
    skin: best.skin || '#d9a679',
    hair: best.hair || '#18181b',
    photoUrl: best.photoUrl ?? null,
    stats: {
      pac: best.stats?.pac ?? 82,
      sho: best.stats?.sho ?? 82,
      pas: best.stats?.pas ?? 82,
      dri: best.stats?.dri ?? 82,
      def: best.stats?.def ?? 75,
      phy: best.stats?.phy ?? 80,
    },
  };
}

export function computeOnlineTeamOvr(profile: OnlinePlayerPayload): number {
  const starters = profile.squad?.starters;
  if (!Array.isArray(starters) || starters.length === 0) return 75;
  const sum = starters.reduce((acc, s) => acc + (s.ovr || 75), 0);
  return Math.round(sum / starters.length);
}
