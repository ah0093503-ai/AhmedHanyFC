import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  ALL_CARD_IDS,
  DEFAULT_OWNED_CARD_IDS,
  DEFAULT_SQUAD_LINEUP,
  isOwnerAccountEmail,
  MAX_CARD_LEVEL,
  OWNER_BEST_SQUAD,
  OWNER_GEMS,
  OWNER_UPGRADE_COINS,
  sanitizeSquadLineup,
  STARTING_GEMS,
  STARTING_UPGRADE_COINS,
  type StorePackage,
} from './cards';
import type {
  CardLevelsMap,
  SquadLineupConfig,
  TopupOrder,
  TopupOrderStatus,
} from './types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface ClubCloudData {
  displayName: string;
  accountCode?: string;
  gems: number;
  upgradeCoins?: number;
  cardLevels?: CardLevelsMap;
  ownedCardIds: string[];
  squad: SquadLineupConfig;
  careerWins: number;
  careerMatches: number;
  onlineWins: number;
}

export interface AdminClubLookupResult {
  uid: string;
  displayName: string;
  accountCode: string;
  gems: number;
  upgradeCoins: number;
}

/**
 * Generates a deterministic, stable 7-digit numeric Account ID from a Firebase UID.
 */
export function deriveAccountCode(uid: string): string {
  let h1 = 5381;
  let h2 = 2166136261;
  for (let i = 0; i < uid.length; i += 1) {
    const ch = uid.charCodeAt(i);
    h1 = ((h1 << 5) + h1 + ch) >>> 0;
    h2 = Math.imul(h2 ^ ch, 16777619) >>> 0;
  }
  const combined = ((h1 ^ h2) >>> 0) % 9000000;
  return String(1000000 + combined);
}

function sanitizeCardLevels(raw: unknown): CardLevelsMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: CardLevelsMap = {};
  const entries = Object.entries(raw as Record<string, unknown>).slice(0, 80);
  for (const [k, v] of entries) {
    if (typeof k === 'string' && k.length > 0 && k.length <= 64) {
      const n = Math.floor(Number(v));
      if (Number.isFinite(n) && n > 0) {
        out[k] = Math.min(MAX_CARD_LEVEL, n);
      }
    }
  }
  return out;
}

function mergeCardLevels(a?: CardLevelsMap, b?: CardLevelsMap): CardLevelsMap {
  const out: CardLevelsMap = {};
  const cleanA = sanitizeCardLevels(a);
  const cleanB = sanitizeCardLevels(b);
  const keys = Array.from(new Set([...Object.keys(cleanA), ...Object.keys(cleanB)])).slice(
    0,
    80,
  );
  for (const k of keys) {
    const val = Math.max(cleanA[k] || 0, cleanB[k] || 0);
    if (val > 0) out[k] = Math.min(MAX_CARD_LEVEL, val);
  }
  return out;
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

setPersistence(auth, browserLocalPersistence).catch(() => {
  // Fallback safely if persistence API unavailable in private browsing
});

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function subscribeFirebaseAuth(
  cb: (user: User | null, ready: boolean) => void,
): () => void {
  return onAuthStateChanged(auth, (user) => {
    cb(user, true);
  });
}

export async function signInWithGoogleClub(): Promise<User | null> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutClub(): Promise<void> {
  await signOut(auth);
}

export async function loadCloudClubProfile(
  uid: string,
  fallbackLocal: ClubCloudData,
): Promise<ClubCloudData> {
  const clubPath = `clubs/${uid}`;
  const ref = doc(db, 'clubs', uid);
  const ownerVip = isOwnerAccountEmail(
    auth.currentUser?.email,
    Boolean(auth.currentUser?.emailVerified),
  );
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const safeName = (
        auth.currentUser?.displayName ||
        fallbackLocal.displayName ||
        'AhmedHanyFC'
      ).slice(0, 40);
      const owned = Array.from(
        new Set([
          ...fallbackLocal.ownedCardIds,
          ...DEFAULT_OWNED_CARD_IDS,
          ...(ownerVip ? ALL_CARD_IDS : []),
        ]),
      ).slice(0, 80);
      const baseSquad = ownerVip ? OWNER_BEST_SQUAD : fallbackLocal.squad;
      const squad = sanitizeSquadLineup(baseSquad, owned);
      const initialGems = ownerVip
        ? OWNER_GEMS
        : Math.max(STARTING_GEMS, Math.round(fallbackLocal.gems));
      const initialUpgradeCoins = ownerVip
        ? OWNER_UPGRADE_COINS
        : Math.max(
            STARTING_UPGRADE_COINS,
            Math.round(fallbackLocal.upgradeCoins ?? STARTING_UPGRADE_COINS),
          );
      const initialCardLevels = sanitizeCardLevels(fallbackLocal.cardLevels);
      const accountCode = deriveAccountCode(uid);
      await setDoc(ref, {
        ownerId: uid,
        displayName: safeName,
        accountCode,
        gems: initialGems,
        upgradeCoins: initialUpgradeCoins,
        cardLevels: initialCardLevels,
        ownedCardIds: owned,
        starterIds: squad.starters,
        subIds: squad.subs,
        careerWins: Math.max(0, Math.round(fallbackLocal.careerWins)),
        careerMatches: Math.max(0, Math.round(fallbackLocal.careerMatches)),
        onlineWins: Math.max(0, Math.round(fallbackLocal.onlineWins)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        displayName: safeName,
        accountCode,
        gems: initialGems,
        upgradeCoins: initialUpgradeCoins,
        cardLevels: initialCardLevels,
        ownedCardIds: owned,
        squad,
        careerWins: fallbackLocal.careerWins,
        careerMatches: fallbackLocal.careerMatches,
        onlineWins: fallbackLocal.onlineWins,
      };
    }

    const data = snap.data() as {
      displayName?: string;
      accountCode?: string;
      gems?: number;
      upgradeCoins?: number;
      cardLevels?: CardLevelsMap;
      ownedCardIds?: string[];
      starterIds?: string[];
      subIds?: string[];
      careerWins?: number;
      careerMatches?: number;
      onlineWins?: number;
    };

    const owned = Array.from(
      new Set([
        ...(Array.isArray(data.ownedCardIds) ? data.ownedCardIds : []),
        ...fallbackLocal.ownedCardIds,
        ...DEFAULT_OWNED_CARD_IDS,
        ...(ownerVip ? ALL_CARD_IDS : []),
      ]),
    ).slice(0, 80);

    const existingStarters = Array.isArray(data.starterIds)
      ? data.starterIds
      : fallbackLocal.squad.starters;
    const isStillDefaultStarterSquad =
      existingStarters.length === 5 &&
      existingStarters.every((id) => DEFAULT_OWNED_CARD_IDS.includes(id));

    const squad = sanitizeSquadLineup(
      ownerVip && isStillDefaultStarterSquad
        ? OWNER_BEST_SQUAD
        : {
            starters: existingStarters,
            subs: Array.isArray(data.subIds)
              ? data.subIds
              : fallbackLocal.squad.subs,
          },
      owned,
    );

    const mergedGems = ownerVip
      ? OWNER_GEMS
      : Math.max(Number(data.gems) || 0, fallbackLocal.gems);
    const mergedUpgradeCoins = ownerVip
      ? OWNER_UPGRADE_COINS
      : Math.max(
          Number(data.upgradeCoins) || 0,
          fallbackLocal.upgradeCoins ?? STARTING_UPGRADE_COINS,
        );
    const mergedCardLevels = mergeCardLevels(
      data.cardLevels,
      fallbackLocal.cardLevels,
    );

    const existingCode =
      typeof data.accountCode === 'string' && /^[0-9]{6,12}$/.test(data.accountCode)
        ? data.accountCode
        : '';
    const accountCode = existingCode || deriveAccountCode(uid);

    const merged: ClubCloudData = {
      displayName: (data.displayName || fallbackLocal.displayName || 'AhmedHanyFC').slice(0, 40),
      accountCode,
      gems: mergedGems,
      upgradeCoins: mergedUpgradeCoins,
      cardLevels: mergedCardLevels,
      ownedCardIds: owned,
      squad,
      careerWins: Math.max(Number(data.careerWins) || 0, fallbackLocal.careerWins),
      careerMatches: Math.max(
        Number(data.careerMatches) || 0,
        fallbackLocal.careerMatches,
      ),
      onlineWins: Math.max(Number(data.onlineWins) || 0, fallbackLocal.onlineWins),
    };

    const needsOwnerSync =
      ownerVip &&
      ((Number(data.gems) || 0) < OWNER_GEMS ||
        (Number(data.upgradeCoins) || 0) < OWNER_UPGRADE_COINS ||
        !Array.isArray(data.ownedCardIds) ||
        data.ownedCardIds.length < ALL_CARD_IDS.length);

    if (needsOwnerSync) {
      await updateDoc(ref, {
        ...(!existingCode ? { accountCode } : {}),
        gems: OWNER_GEMS,
        upgradeCoins: OWNER_UPGRADE_COINS,
        cardLevels: mergedCardLevels,
        ownedCardIds: owned,
        starterIds: squad.starters,
        subIds: squad.subs,
        updatedAt: serverTimestamp(),
      });
    } else if (!existingCode) {
      await updateDoc(ref, {
        accountCode,
        updatedAt: serverTimestamp(),
      });
    }

    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, clubPath);
  }
}

export async function saveCloudClubProfile(
  uid: string,
  club: ClubCloudData,
): Promise<void> {
  const clubPath = `clubs/${uid}`;
  const ref = doc(db, 'clubs', uid);
  const ownerVip = isOwnerAccountEmail(
    auth.currentUser?.email,
    Boolean(auth.currentUser?.emailVerified),
  );
  const owned = Array.from(
    new Set([
      ...club.ownedCardIds,
      ...DEFAULT_OWNED_CARD_IDS,
      ...(ownerVip ? ALL_CARD_IDS : []),
    ]),
  ).slice(0, 80);
  const squad = sanitizeSquadLineup(club.squad, owned);
  const payload = {
    displayName: (club.displayName || 'AhmedHanyFC').slice(0, 40),
    gems: ownerVip
      ? OWNER_GEMS
      : Math.min(10000000, Math.max(0, Math.round(club.gems))),
    upgradeCoins: ownerVip
      ? OWNER_UPGRADE_COINS
      : Math.min(
          10000000,
          Math.max(0, Math.round(club.upgradeCoins ?? STARTING_UPGRADE_COINS)),
        ),
    cardLevels: sanitizeCardLevels(club.cardLevels),
    ownedCardIds: owned,
    starterIds: squad.starters,
    subIds: squad.subs,
    careerWins: Math.min(1000000, Math.max(0, Math.round(club.careerWins))),
    careerMatches: Math.min(1000000, Math.max(0, Math.round(club.careerMatches))),
    onlineWins: Math.min(1000000, Math.max(0, Math.round(club.onlineWins))),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        accountCode: deriveAccountCode(uid),
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      const existingData = snap.data() as { accountCode?: string };
      const hasCode =
        typeof existingData.accountCode === 'string' &&
        /^[0-9]{6,12}$/.test(existingData.accountCode);
      await updateDoc(ref, {
        ...payload,
        ...(!hasCode ? { accountCode: deriveAccountCode(uid) } : {}),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, clubPath);
  }
}

function mapDocToTopupOrder(id: string, data: Record<string, unknown>): TopupOrder {
  const order: TopupOrder = {
    id,
    ownerId: String(data.ownerId || ''),
    displayName: String(data.displayName || 'AhmedHanyFC'),
    packageId: String(data.packageId || ''),
    packageTitle: String(data.packageTitle || ''),
    kind:
      data.kind === 'coins' || data.kind === 'card' || data.kind === 'gems'
        ? data.kind
        : 'gems',
    amount: Number(data.amount) || 1,
    priceEgp: Number(data.priceEgp) || 0,
    senderPhone: String(data.senderPhone || ''),
    referenceCode: String(data.referenceCode || ''),
    status:
      data.status === 'approved' || data.status === 'rejected' || data.status === 'pending'
        ? (data.status as TopupOrderStatus)
        : 'pending',
    claimed: Boolean(data.claimed),
    createdAtMs: Number(data.createdAtMs) || 0,
  };
  if (typeof data.cardId === 'string' && data.cardId.length > 0) {
    order.cardId = data.cardId;
  }
  if (typeof data.walletType === 'string' && data.walletType.length > 0) {
    order.walletType = data.walletType;
  }
  return order;
}

export async function submitTopupOrder(params: {
  uid: string;
  displayName: string;
  pkg: StorePackage;
  senderPhone: string;
  referenceCode: string;
  walletType?: string;
}): Promise<TopupOrder> {
  const cleanPhone = params.senderPhone.trim().slice(0, 24);
  const cleanRef = params.referenceCode.trim().slice(0, 40);
  if (cleanRef.length < 4) {
    throw new Error('Transaction reference code from SMS is required (at least 4 characters).');
  }
  const cleanWallet = (params.walletType || 'Vodafone Cash').trim().slice(0, 32);
  const randSuffix = Math.random().toString(36).slice(2, 8);
  const orderId = `ord_${Date.now()}_${randSuffix}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `topupOrders/${orderId}`;
  const createdAtMs = Date.now();
  const safeName = (params.displayName || 'AhmedHanyFC').trim().slice(0, 40) || 'AhmedHanyFC';
  const safeTitle = params.pkg.titleAr.slice(0, 80);

  const docData: Record<string, unknown> = {
    ownerId: params.uid,
    displayName: safeName,
    packageId: params.pkg.id.slice(0, 40),
    packageTitle: safeTitle,
    kind: params.pkg.kind,
    amount: Math.min(100000, Math.max(1, Math.round(params.pkg.amount))),
    priceEgp: Math.min(50000, Math.max(1, Math.round(params.pkg.priceEgp))),
    walletType: cleanWallet,
    senderPhone: cleanPhone,
    referenceCode: cleanRef,
    status: 'pending',
    claimed: false,
    createdAtMs,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (params.pkg.cardId) {
    docData.cardId = params.pkg.cardId.slice(0, 64);
  }

  try {
    await setDoc(doc(db, 'topupOrders', orderId), docData);
    return {
      id: orderId,
      ownerId: params.uid,
      displayName: safeName,
      packageId: params.pkg.id,
      packageTitle: safeTitle,
      kind: params.pkg.kind,
      amount: params.pkg.amount,
      ...(params.pkg.cardId ? { cardId: params.pkg.cardId } : {}),
      priceEgp: params.pkg.priceEgp,
      walletType: cleanWallet,
      senderPhone: cleanPhone,
      referenceCode: cleanRef,
      status: 'pending',
      claimed: false,
      createdAtMs,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitCustomTopupOrder(params: {
  uid: string;
  displayName: string;
  walletType: string;
  senderPhone: string;
  amountEgp: number;
  kind: 'gems' | 'coins';
  referenceCode: string;
}): Promise<TopupOrder> {
  const safePrice = Math.min(50000, Math.max(1, Math.round(params.amountEgp)));
  const rewardAmount = Math.min(100000, Math.max(10, safePrice * 100));
  const pkg: StorePackage = {
    id: `custom_${params.kind}_${safePrice}`,
    kind: params.kind,
    amount: rewardAmount,
    priceEgp: safePrice,
    titleAr:
      params.kind === 'gems'
        ? `${rewardAmount.toLocaleString('en-US')} جوهرة (${safePrice} ج)`
        : `${rewardAmount.toLocaleString('en-US')} عملة تطوير (${safePrice} ج)`,
    titleEn:
      params.kind === 'gems'
        ? `${rewardAmount.toLocaleString('en-US')} Gems (${safePrice} EGP)`
        : `${rewardAmount.toLocaleString('en-US')} Coins (${safePrice} EGP)`,
    subtitleAr: params.walletType,
    subtitleEn: params.walletType,
  };
  return submitTopupOrder({
    uid: params.uid,
    displayName: params.displayName,
    pkg,
    walletType: params.walletType,
    senderPhone: params.senderPhone,
    referenceCode: params.referenceCode,
  });
}

export async function fetchMyTopupOrders(uid: string): Promise<TopupOrder[]> {
  try {
    const q = query(
      collection(db, 'topupOrders'),
      where('ownerId', '==', uid),
      limit(40),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToTopupOrder(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'topupOrders');
  }
}

export async function fetchAllTopupOrdersAdmin(): Promise<TopupOrder[]> {
  try {
    const q = query(collection(db, 'topupOrders'), limit(80));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToTopupOrder(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'topupOrders');
  }
}

export async function decideTopupOrderAdmin(
  orderId: string,
  status: 'approved' | 'rejected',
): Promise<void> {
  const path = `topupOrders/${orderId}`;
  try {
    await updateDoc(doc(db, 'topupOrders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markTopupOrderClaimed(orderId: string): Promise<void> {
  const path = `topupOrders/${orderId}`;
  try {
    await updateDoc(doc(db, 'topupOrders', orderId), {
      claimed: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function findClubByAccountCodeAdmin(
  accountCode: string,
): Promise<AdminClubLookupResult | null> {
  const clean = accountCode.replace(/[^0-9]/g, '').slice(0, 12);
  if (clean.length < 6) return null;
  try {
    const q = query(
      collection(db, 'clubs'),
      where('accountCode', '==', clean),
      limit(1),
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    const data = d.data() as Record<string, unknown>;
    return {
      uid: d.id,
      displayName: String(data.displayName || 'AhmedHanyFC'),
      accountCode: String(data.accountCode || clean),
      gems: Number(data.gems) || 0,
      upgradeCoins: Number(data.upgradeCoins) || 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'clubs');
  }
}

export async function sendOwnerGiftAdmin(params: {
  targetUid: string;
  targetDisplayName: string;
  kind: 'gems' | 'coins';
  amount: number;
}): Promise<TopupOrder> {
  const safeAmount = Math.min(1000000, Math.max(1, Math.round(params.amount)));
  const randSuffix = Math.random().toString(36).slice(2, 8);
  const orderId = `gift_${Date.now()}_${randSuffix}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `topupOrders/${orderId}`;
  const createdAtMs = Date.now();
  const safeName = (params.targetDisplayName || 'AhmedHanyFC').trim().slice(0, 40) || 'AhmedHanyFC';
  const title =
    params.kind === 'gems'
      ? `هدية المالك: ${safeAmount.toLocaleString('en-US')} جوهرة`
      : `هدية المالك: ${safeAmount.toLocaleString('en-US')} عملة تطوير`;

  const docData: Record<string, unknown> = {
    ownerId: params.targetUid,
    displayName: safeName,
    packageId: 'owner_gift',
    packageTitle: title.slice(0, 80),
    kind: params.kind,
    amount: safeAmount,
    priceEgp: 0,
    walletType: 'Owner Transfer',
    senderPhone: 'OWNER_GIFT',
    referenceCode: 'ADMIN_TRANSFER',
    status: 'approved',
    claimed: false,
    createdAtMs,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'topupOrders', orderId), docData);
    return {
      id: orderId,
      ownerId: params.targetUid,
      displayName: safeName,
      packageId: 'owner_gift',
      packageTitle: title.slice(0, 80),
      kind: params.kind,
      amount: safeAmount,
      priceEgp: 0,
      walletType: 'Owner Transfer',
      senderPhone: 'OWNER_GIFT',
      referenceCode: 'ADMIN_TRANSFER',
      status: 'approved',
      claimed: false,
      createdAtMs,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export { DEFAULT_SQUAD_LINEUP };
