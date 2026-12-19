import {
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  Crown,
  Flame,
  Gem,
  PhoneCall,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  getCardById,
  STORE_PACKAGES,
  STORE_TRANSFER_NUMBER,
  type StorePackage,
} from '../game/cards';
import type { AdminClubLookupResult } from '../game/firebaseClub';
import type { Language, TopupOrder, TopupOrderKind } from '../game/types';
import { PlayerCardView } from './PlayerCardView';

const WALLET_OPTIONS = [
  { id: 'Vodafone Cash', labelAr: 'فودافون كاش', labelEn: 'Vodafone Cash' },
  { id: 'Orange Cash', labelAr: 'أورنج كاش', labelEn: 'Orange Cash' },
  { id: 'Etisalat Cash', labelAr: 'اتصالات كاش', labelEn: 'Etisalat Cash' },
  { id: 'WE Pay', labelAr: 'وي باي', labelEn: 'WE Pay' },
  { id: 'InstaPay', labelAr: 'إنستاباي', labelEn: 'InstaPay' },
  { id: 'Other Wallet', labelAr: 'محفظة أخرى', labelEn: 'Other Wallet' },
] as const;

interface StoreModalProps {
  open: boolean;
  lang: Language;
  gems: number;
  upgradeCoins: number;
  accountCode: string;
  isSignedIn: boolean;
  isOwnerVip: boolean;
  myOrders: TopupOrder[];
  adminOrders: TopupOrder[];
  onClose: () => void;
  onRequireSignIn: () => void;
  onSubmitOrder: (params: {
    pkg: StorePackage;
    senderPhone: string;
    referenceCode: string;
    walletType?: string;
  }) => Promise<void>;
  onSubmitCustomTopup: (params: {
    walletType: string;
    senderPhone: string;
    amountEgp: number;
    kind: 'gems' | 'coins';
    referenceCode: string;
  }) => Promise<void>;
  onAdminLookupAccount: (
    accountCode: string,
  ) => Promise<AdminClubLookupResult | null>;
  onAdminSendGift: (params: {
    targetUid: string;
    targetDisplayName: string;
    kind: 'gems' | 'coins';
    amount: number;
  }) => Promise<void>;
  onAdminDecideOrder: (
    orderId: string,
    status: 'approved' | 'rejected',
  ) => Promise<void>;
  onRefreshOrders: () => void;
}

export function StoreModal({
  open,
  lang,
  gems,
  upgradeCoins,
  accountCode,
  isSignedIn,
  isOwnerVip,
  myOrders,
  adminOrders,
  onClose,
  onRequireSignIn,
  onSubmitOrder,
  onSubmitCustomTopup,
  onAdminLookupAccount,
  onAdminSendGift,
  onAdminDecideOrder,
  onRefreshOrders,
}: StoreModalProps) {
  const [tab, setTab] = useState<
    'quick' | 'deals' | 'gems' | 'coins' | 'card' | 'rare' | 'orders' | 'admin'
  >('quick');
  const [selectedPkg, setSelectedPkg] = useState<StorePackage | null>(null);
  const [walletType, setWalletType] = useState<string>('Vodafone Cash');
  const [senderPhone, setSenderPhone] = useState('');
  const [referenceCode, setReferenceCode] = useState('');
  const [customAmountEgp, setCustomAmountEgp] = useState<string>('50');
  const [customKind, setCustomKind] = useState<'gems' | 'coins'>('gems');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'num' | 'id' | null>(null);

  // Owner-only direct transfer state
  const [giftCodeInput, setGiftCodeInput] = useState('');
  const [giftLookupBusy, setGiftLookupBusy] = useState(false);
  const [giftLookupResult, setGiftLookupResult] =
    useState<AdminClubLookupResult | null>(null);
  const [giftLookupError, setGiftLookupError] = useState<string | null>(null);
  const [giftKind, setGiftKind] = useState<'gems' | 'coins'>('gems');
  const [giftAmount, setGiftAmount] = useState<string>('5000');
  const [giftSending, setGiftSending] = useState(false);
  const [giftSuccess, setGiftSuccess] = useState<string | null>(null);

  // Real-money verification & Paymob gateway state
  const [confirmSentMoney, setConfirmSentMoney] = useState(false);
  const [pendingApproveId, setPendingApproveId] = useState<string | null>(null);
  const [ownerConfirmedReceipt, setOwnerConfirmedReceipt] = useState(false);
  const [paymobConfigured, setPaymobConfigured] = useState(false);
  const [paymobBusy, setPaymobBusy] = useState(false);
  const [paymobLink, setPaymobLink] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch('/api/payments/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { paymobConfigured?: boolean } | null) => {
        if (active && d) setPaymobConfigured(Boolean(d.paymobConfigured));
      })
      .catch(() => {
        // Ignore status check failures safely
      });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;
  const isAr = lang === 'ar';

  const isValidWalletSender = (phone: string, wallet: string): boolean => {
    if (wallet === 'InstaPay' || wallet === 'Other Wallet') {
      return phone.length >= 5;
    }
    return /^01[0125]\d{8}$/.test(phone);
  };

  const handlePaymobWalletCharge = async () => {
    if (!isSignedIn) {
      onRequireSignIn();
      return;
    }
    const phoneClean = senderPhone.replace(/\s+/g, '');
    const amt = Math.round(Number(customAmountEgp));
    if (!/^01[0125]\d{8}$/.test(phoneClean)) {
      setSubmitError(
        isAr
          ? 'اكتب رقم محفظة مصرية صحيح (11 رقم يبدأ بـ 010/011/012/015)'
          : 'Enter a valid 11-digit Egyptian wallet number',
      );
      return;
    }
    if (!Number.isFinite(amt) || amt < 1 || amt > 50000) {
      setSubmitError(
        isAr ? 'اكتب مبلغ صحيح بالجنيه (من 1 إلى 50000)' : 'Enter a valid EGP amount',
      );
      return;
    }
    setPaymobBusy(true);
    setSubmitError(null);
    setSubmitMessage(null);
    setPaymobLink(null);
    try {
      const merchantOrderId = `pm_${Date.now()}_${accountCode}`;
      const resp = await fetch('/api/payments/paymob/wallet-init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountEgp: amt,
          walletPhone: phoneClean,
          merchantOrderId,
          customerName: `Player ${accountCode}`,
        }),
      });
      const data = (await resp.json()) as {
        redirectUrl?: string | null;
        transactionId?: string;
        error?: string;
      };
      if (!resp.ok) {
        setSubmitError(
          isAr
            ? 'الدفع الإلكتروني التلقائي غير مفعّل بعد بمفاتيح التاجر. استخدم التحويل اليدوي المؤكد بالأسفل.'
            : 'Automatic gateway charging is not active yet. Use verified manual transfer below.',
        );
        return;
      }
      if (data.redirectUrl) {
        setPaymobLink(data.redirectUrl);
      }
      if (data.transactionId) {
        setReferenceCode(data.transactionId);
      }
      setSubmitMessage(
        isAr
          ? 'تم إرسال طلب الخصم الفوري إلى محفظتك عبر Paymob! وافق على الدفع بالرقم السري على هاتفك ثم أرسل الطلب برقم العملية.'
          : 'Paymob wallet debit initiated! Approve on your phone using your PIN.',
      );
    } catch {
      setSubmitError(
        isAr
          ? 'تعذر الاتصال ببوابة الدفع، حاول مرة أخرى.'
          : 'Could not reach payment gateway.',
      );
    } finally {
      setPaymobBusy(false);
    }
  };

  const copyText = (text: string, key: 'num' | 'id') => {
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const getWalletUssdCode = (wallet: string, amountEgp: number): string | null => {
    const cleanAmt = Math.max(1, Math.round(amountEgp || 50));
    if (wallet === 'Vodafone Cash') return `*9*7*${STORE_TRANSFER_NUMBER}*${cleanAmt}#`;
    if (wallet === 'Orange Cash') return '#7115#';
    if (wallet === 'Etisalat Cash') return '*777#';
    if (wallet === 'WE Pay') return '*322#';
    return null;
  };

  const getWalletTelHref = (wallet: string, amountEgp: number): string => {
    const code = getWalletUssdCode(wallet, amountEgp);
    if (code) return `tel:${encodeURIComponent(code)}`;
    return `tel:${STORE_TRANSFER_NUMBER}`;
  };

  const openWalletPhoneDialer = (wallet: string, amountEgp: number) => {
    // Always copy target number for wallets that prompt for destination number in their menu
    try {
      void navigator.clipboard?.writeText(STORE_TRANSFER_NUMBER);
    } catch {
      // Clipboard fallback ignored
    }
    try {
      const a = document.createElement('a');
      a.href = getWalletTelHref(wallet, amountEgp);
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      // Safe fallback on desktop browsers without telephony handlers
    }
  };

  const startDirectTransfer = (pkg: StorePackage) => {
    setSelectedPkg(pkg);
    setSubmitError(null);
    setSubmitMessage(null);
    openWalletPhoneDialer(walletType, pkg.priceEgp);
  };

  const handleConfirmCustomTopup = async () => {
    if (!isSignedIn) {
      onRequireSignIn();
      return;
    }
    const phoneClean = senderPhone.replace(/\s+/g, '');
    const amt = Math.round(Number(customAmountEgp));
    if (!isValidWalletSender(phoneClean, walletType)) {
      setSubmitError(
        isAr
          ? 'اكتب رقم محفظة مصرية صحيح (11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015)'
          : 'Enter a valid 11-digit Egyptian wallet phone number',
      );
      return;
    }
    if (!Number.isFinite(amt) || amt < 1 || amt > 50000) {
      setSubmitError(
        isAr ? 'اكتب مبلغ صحيح بالجنيه (من 1 إلى 50000)' : 'Enter a valid EGP amount',
      );
      return;
    }
    const refClean = referenceCode.trim();
    if (refClean.length < 4) {
      setSubmitError(
        isAr
          ? 'لا يمكن إرسال الطلب بدون رقم العملية الحقيقي من رسالة التحويل (SMS)!'
          : 'Enter the real transaction ID from your SMS receipt (at least 4 chars).',
      );
      return;
    }
    if (!confirmSentMoney) {
      setSubmitError(
        isAr
          ? 'لازم تأكد الأول إنك حوّلت الفلوس فعلياً إلى 01019724713 ووصلتك رسالة الخصم.'
          : 'Please confirm that you actually transferred the money first.',
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitMessage(null);
    try {
      await onSubmitCustomTopup({
        walletType,
        senderPhone: phoneClean,
        amountEgp: amt,
        kind: customKind,
        referenceCode: refClean,
      });
      setSubmitMessage(
        isAr
          ? `تم تسجيل طلبك للمراجعة (${amt} ج). لن يُضاف الرصيد إلا بعد تأكد المالك من وصول المبلغ فعلياً في محفظته ${STORE_TRANSFER_NUMBER}.`
          : `Order submitted for review (${amt} EGP). Balance is credited only after the owner verifies receipt in ${STORE_TRANSFER_NUMBER}.`,
      );
      setSenderPhone('');
      setReferenceCode('');
      setConfirmSentMoney(false);
      setTab('orders');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر إرسال الطلب، حاول مرة أخرى.'
            : 'Could not submit order, please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmOrder = async () => {
    if (!selectedPkg) return;
    if (!isSignedIn) {
      onRequireSignIn();
      return;
    }
    const phoneClean = senderPhone.replace(/\s+/g, '');
    if (!isValidWalletSender(phoneClean, walletType)) {
      setSubmitError(
        isAr
          ? 'اكتب رقم محفظة مصرية صحيح (11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015)'
          : 'Enter a valid 11-digit Egyptian wallet phone number',
      );
      return;
    }
    const refClean = referenceCode.trim();
    if (refClean.length < 4) {
      setSubmitError(
        isAr
          ? 'اكتب رقم العملية الحقيقي من رسالة التحويل (SMS) — 4 حروف/أرقام على الأقل'
          : 'Enter the real SMS transaction reference code (at least 4 characters)',
      );
      return;
    }
    if (!confirmSentMoney) {
      setSubmitError(
        isAr
          ? 'علّم على خانة التأكيد إنك حوّلت الفلوس فعلياً الأول.'
          : 'Confirm that you actually transferred the money first.',
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitMessage(null);
    try {
      await onSubmitOrder({
        pkg: selectedPkg,
        senderPhone: phoneClean,
        referenceCode: refClean,
        walletType,
      });
      setSubmitMessage(
        isAr
          ? `تم إرسال الطلب للمراجعة! لن يُضاف الرصيد إلا بعد تأكد المالك من وصول ${selectedPkg.priceEgp} جنيه في محفظته ${STORE_TRANSFER_NUMBER}.`
          : `Order submitted! Credits are released only after ${selectedPkg.priceEgp} EGP is verified in ${STORE_TRANSFER_NUMBER}.`,
      );
      setSenderPhone('');
      setReferenceCode('');
      setConfirmSentMoney(false);
      setSelectedPkg(null);
      setTab('orders');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر إرسال الطلب، تأكد من الاتصال وحاول مرة أخرى.'
            : 'Could not submit order, please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookupPlayer = async () => {
    const clean = giftCodeInput.replace(/[^0-9]/g, '');
    setGiftSuccess(null);
    setGiftLookupError(null);
    setGiftLookupResult(null);
    if (clean.length < 6) {
      setGiftLookupError(
        isAr ? 'اكتب رقم الحساب الصحيح (7 أرقام)' : 'Enter a valid numeric Account ID',
      );
      return;
    }
    setGiftLookupBusy(true);
    try {
      const found = await onAdminLookupAccount(clean);
      if (!found) {
        setGiftLookupError(
          isAr
            ? 'لا يوجد حساب مسجّل بهذا الرقم. تأكد إن اللاعب دخل بحساب Google أولاً.'
            : 'No club found with this Account ID.',
        );
      } else {
        setGiftLookupResult(found);
      }
    } catch (err) {
      setGiftLookupError(
        err instanceof Error
          ? err.message
          : isAr
            ? 'حدث خطأ أثناء البحث.'
            : 'Search failed.',
      );
    } finally {
      setGiftLookupBusy(false);
    }
  };

  const handleSendGift = async () => {
    if (!giftLookupResult) return;
    const amt = Math.round(Number(giftAmount));
    if (!Number.isFinite(amt) || amt < 1 || amt > 1000000) {
      setGiftLookupError(
        isAr ? 'اكتب كمية صحيحة بين 1 و 1,000,000' : 'Enter amount 1 - 1,000,000',
      );
      return;
    }
    setGiftSending(true);
    setGiftLookupError(null);
    setGiftSuccess(null);
    try {
      await onAdminSendGift({
        targetUid: giftLookupResult.uid,
        targetDisplayName: giftLookupResult.displayName,
        kind: giftKind,
        amount: amt,
      });
      setGiftSuccess(
        isAr
          ? `تم تحويل ${amt.toLocaleString('en-US')} ${giftKind === 'gems' ? 'جوهرة' : 'عملة تطوير'} إلى حساب ${giftLookupResult.displayName} (ID: ${giftLookupResult.accountCode}) بنجاح!`
          : `Sent ${amt.toLocaleString('en-US')} ${giftKind} to ${giftLookupResult.displayName} (ID: ${giftLookupResult.accountCode})!`,
      );
    } catch (err) {
      setGiftLookupError(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر تنفيذ التحويل.'
            : 'Transfer failed.',
      );
    } finally {
      setGiftSending(false);
    }
  };

  const packagesForTab = (kind: TopupOrderKind) =>
    STORE_PACKAGES.filter((p) => p.kind === kind);

  const pendingAdminCount = adminOrders.filter(
    (o) => o.status === 'pending',
  ).length;

  const parsedCustomAmt = Math.max(0, Math.round(Number(customAmountEgp) || 0));
  const customRewardPreview = Math.min(100000, parsedCustomAmt * 100);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-2 sm:p-4"
    >
      <div className="relative flex w-full max-w-5xl max-h-[94%] flex-col overflow-hidden rounded-2xl border border-emerald-400/40 bg-[#08121f] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0c1b2d] px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag className="h-5 w-5 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg font-extrabold text-white truncate">
                {isAr
                  ? 'متجر الشحن (فودافون · أورنج · اتصالات · وي · إنستاباي)'
                  : 'Official Top-Up Store (All Wallets)'}
              </h2>
              <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-bold">
                <span className="text-emerald-300">
                  {isAr
                    ? `رقم التحويل: ${STORE_TRANSFER_NUMBER}`
                    : `Transfer to: ${STORE_TRANSFER_NUMBER}`}
                </span>
                <button
                  type="button"
                  onClick={() => copyText(STORE_TRANSFER_NUMBER, 'num')}
                  className="inline-flex items-center gap-1 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white hover:bg-white/20 cursor-pointer"
                >
                  <Copy className="h-2.5 w-2.5" />
                  <span>{copiedKey === 'num' ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => copyText(accountCode, 'id')}
              className="flex items-center gap-1 rounded-lg border border-sky-400/45 bg-sky-500/15 px-2 py-1 text-[10px] sm:text-[11px] font-black text-sky-200 tabular-nums cursor-pointer hover:bg-sky-500/25"
            >
              <span>ID: {accountCode}</span>
              <Copy className="h-3 w-3" />
              {copiedKey === 'id' && (
                <span className="text-emerald-300">✓</span>
              )}
            </button>
            <div className="flex items-center gap-1 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-black text-cyan-200 tabular-nums">
              <Gem className="h-3.5 w-3.5 text-cyan-300" />
              <span>{gems.toLocaleString('en-US')}</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/15 px-2.5 py-1 text-[11px] font-black text-amber-200 tabular-nums">
              <Coins className="h-3.5 w-3.5 text-amber-300" />
              <span>{upgradeCoins.toLocaleString('en-US')}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-slate-800/80 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-[#0a1423] px-3 py-2 sm:px-5">
          {(
            [
              { id: 'quick', labelAr: '⚡ شحن بأي محفظة', labelEn: '⚡ Quick Wallet' },
              { id: 'deals', labelAr: '🔥 عروض 10 ج', labelEn: '🔥 10 EGP' },
              { id: 'rare', labelAr: '👑 نادر حصري', labelEn: '👑 Ultra Rare' },
              { id: 'gems', labelAr: 'الجواهر', labelEn: 'Gems' },
              { id: 'coins', labelAr: 'التطوير', labelEn: 'Coins' },
              { id: 'card', labelAr: 'كروت النجوم', labelEn: 'Cards' },
              {
                id: 'orders',
                labelAr: `طلباتي (${myOrders.length})`,
                labelEn: `Orders (${myOrders.length})`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                if (item.id === 'orders') onRefreshOrders();
              }}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer transition-colors ${
                tab === item.id
                  ? item.id === 'quick'
                    ? 'bg-emerald-500 text-slate-950'
                    : item.id === 'deals'
                      ? 'bg-rose-500 text-white'
                      : item.id === 'rare'
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950'
                        : 'bg-sky-400 text-slate-950'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              {isAr ? item.labelAr : item.labelEn}
            </button>
          ))}

          {isOwnerVip && (
            <button
              type="button"
              onClick={() => {
                setTab('admin');
                onRefreshOrders();
              }}
              className={`inline-flex items-center gap-1.5 min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-black cursor-pointer transition-colors ${
                tab === 'admin'
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              <span>
                {isAr
                  ? `لوحة المالك والتحويل (${pendingAdminCount})`
                  : `Owner Admin (${pendingAdminCount})`}
              </span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 space-y-4">
          {submitMessage && (
            <div className="rounded-xl border border-emerald-400/55 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-200">
              {submitMessage}
            </div>
          )}

          {/* Simple Custom Wallet Top-Up Tab */}
          {tab === 'quick' && (
            <div className="mx-auto max-w-2xl rounded-2xl border-2 border-emerald-400/55 bg-gradient-to-b from-[#0d2236] to-[#081320] p-4 sm:p-5 space-y-4 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Wallet className="h-6 w-6 text-emerald-400 shrink-0" />
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-black text-white">
                      {isAr
                        ? 'شحن سهل وبسيط من أي محفظة'
                        : 'Simple Top-Up from Any Wallet'}
                    </h3>
                    <p className="text-[11px] text-slate-300">
                      {isAr
                        ? 'اكتب رقم محفظتك والمبلغ وسيتم التحويل لحسابك بعد التأكيد'
                        : 'Pick your wallet, enter phone & EGP amount'}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-3 py-1.5 text-center">
                  <div className="text-[10px] font-bold text-emerald-200">
                    {isAr ? 'حوّل على الرقم' : 'Send to Number'}
                  </div>
                  <div dir="ltr" className="font-display text-base font-black text-white tracking-wider tabular-nums">
                    {STORE_TRANSFER_NUMBER}
                  </div>
                </div>
              </div>

              {/* Instant One-Tap Phone Dialer Hero Button */}
              <a
                href={getWalletTelHref(walletType, parsedCustomAmt || 50)}
                onClick={() => {
                  try {
                    void navigator.clipboard?.writeText(STORE_TRANSFER_NUMBER);
                  } catch {
                    // Clipboard fallback ignored
                  }
                  setCopiedKey('num');
                  window.setTimeout(() => setCopiedKey(null), 1800);
                }}
                className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-green-400 to-emerald-500 px-4 py-3 text-center text-sm sm:text-base font-black text-slate-950 shadow-[0_0_24px_rgba(52,211,153,0.4)] hover:brightness-110 transition-all"
              >
                <PhoneCall className="h-5 w-5 shrink-0" />
                <span>
                  {(() => {
                    const code = getWalletUssdCode(walletType, parsedCustomAmt || 50);
                    if (walletType === 'Vodafone Cash') {
                      return isAr
                        ? `افتح الهاتف وحوّل ${parsedCustomAmt || 50} ج على ${STORE_TRANSFER_NUMBER} فوراً`
                        : `Open Phone & Transfer ${parsedCustomAmt || 50} EGP to ${STORE_TRANSFER_NUMBER}`;
                    }
                    if (code) {
                      return isAr
                        ? `افتح الهاتف لتحويل ${parsedCustomAmt || 50} ج (${code}) + نسخ الرقم`
                        : `Dial ${code} & Copy ${STORE_TRANSFER_NUMBER}`;
                    }
                    return isAr
                      ? `انسخ ${STORE_TRANSFER_NUMBER} وافتح الهاتف للتحويل`
                      : `Copy ${STORE_TRANSFER_NUMBER} & Open Phone`;
                  })()}
                </span>
              </a>

              {/* 3-Step Real Money Verification Guide */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 p-2.5 text-[11px] font-bold text-amber-100">
                <div>
                  <span className="text-amber-300 font-black">1. </span>
                  {isAr
                    ? `حوّل المبلغ أولاً من محفظتك لـ ${STORE_TRANSFER_NUMBER}`
                    : `Send money to ${STORE_TRANSFER_NUMBER} first`}
                </div>
                <div>
                  <span className="text-amber-300 font-black">2. </span>
                  {isAr
                    ? 'انتظر رسالة الخصم (SMS) وانسخ رقم العملية'
                    : 'Copy the real SMS transaction ID'}
                </div>
                <div>
                  <span className="text-amber-300 font-black">3. </span>
                  {isAr
                    ? 'يُشحن حسابك بعد تأكد المالك من وصول الفلوس'
                    : 'Credited only after owner confirms receipt'}
                </div>
              </div>

              {paymobLink && (
                <a
                  href={paymobLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl border border-cyan-400/60 bg-cyan-500/20 px-4 py-2.5 text-center text-xs font-black text-cyan-100 hover:bg-cyan-500/30"
                >
                  {isAr
                    ? 'اضغط هنا لإتمام الدفع عبر بوابة Paymob'
                    : 'Continue to Paymob Wallet Verification'}
                </a>
              )}

              {/* Wallet Provider Picker */}
              <div>
                <div className="text-[11px] font-extrabold text-slate-300 mb-1.5">
                  {isAr ? '1) اختر نوع المحفظة' : '1) Choose Wallet'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {WALLET_OPTIONS.map((w) => {
                    const active = walletType === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setWalletType(w.id)}
                        className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-extrabold cursor-pointer transition-colors ${
                          active
                            ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                            : 'border-white/15 bg-slate-900/80 text-slate-200 hover:border-white/30'
                        }`}
                      >
                        {isAr ? w.labelAr : w.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* What to Receive */}
              <div>
                <div className="text-[11px] font-extrabold text-slate-300 mb-1.5">
                  {isAr ? '2) عايز تشحن إيه؟' : '2) Select Reward'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomKind('gems')}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black cursor-pointer ${
                      customKind === 'gems'
                        ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                        : 'border-white/15 bg-slate-900/80 text-slate-300'
                    }`}
                  >
                    <Gem className="h-4 w-4 text-cyan-300" />
                    <span>{isAr ? 'جواهر (50ج = 5000)' : 'Gems (1 EGP = 100)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomKind('coins')}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black cursor-pointer ${
                      customKind === 'coins'
                        ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                        : 'border-white/15 bg-slate-900/80 text-slate-300'
                    }`}
                  >
                    <Coins className="h-4 w-4 text-amber-300" />
                    <span>{isAr ? 'تطوير (50ج = 5000)' : 'Coins (1 EGP = 100)'}</span>
                  </button>
                </div>
              </div>

              {/* Amount + Sender Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-300 mb-1">
                    {isAr ? '3) رقم محفظتك (أي رقم)' : '3) Your Wallet Phone'}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    placeholder="01xxxxxxxxx"
                    className="w-full rounded-xl border border-white/20 bg-slate-950 px-3 py-2.5 text-sm font-bold text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-300 mb-1">
                    {isAr ? '4) المبلغ بالجنيه المصري' : '4) Amount (EGP)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50000}
                    dir="ltr"
                    value={customAmountEgp}
                    onChange={(e) => setCustomAmountEgp(e.target.value)}
                    placeholder="50"
                    className="w-full rounded-xl border border-white/20 bg-slate-950 px-3 py-2.5 text-sm font-black text-emerald-300 outline-none focus:border-emerald-400 tabular-nums"
                  />
                </div>
              </div>

              {/* Quick Amount Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[10, 20, 50, 100, 200].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setCustomAmountEgp(String(v))}
                    className={`rounded-lg px-3 py-1 text-xs font-black cursor-pointer ${
                      Number(customAmountEgp) === v
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {v} {isAr ? 'ج' : 'EGP'}
                  </button>
                ))}
                <span className="ms-auto rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-black text-cyan-200 tabular-nums">
                  {isAr
                    ? `تستلم: ${customRewardPreview.toLocaleString('en-US')} ${customKind === 'gems' ? 'جوهرة' : 'عملة تطوير'}`
                    : `You get: ${customRewardPreview.toLocaleString('en-US')} ${customKind}`}
                </span>
              </div>

              {/* Mandatory Real SMS Reference */}
              <div>
                <label className="block text-[11px] font-extrabold text-amber-200 mb-1">
                  {isAr
                    ? '5) رقم العملية من رسالة التحويل (SMS) — إجباري *'
                    : '5) SMS Transaction Reference ID — Required *'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={referenceCode}
                  onChange={(e) => setReferenceCode(e.target.value)}
                  placeholder={isAr ? 'انسخ رقم العملية من رسالة SMS' : 'Copy Tx ID from SMS'}
                  className="w-full rounded-xl border border-amber-400/45 bg-slate-950 px-3 py-2.5 text-sm font-black text-white outline-none focus:border-amber-300"
                />
              </div>

              {/* Mandatory Sender Confirmation Checkbox */}
              <label className="flex items-start gap-2.5 rounded-xl border border-white/15 bg-slate-950/70 p-3 text-[11px] font-bold text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmSentMoney}
                  onChange={(e) => setConfirmSentMoney(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-emerald-500 shrink-0"
                />
                <span>
                  {isAr
                    ? `أؤكد أنني حوّلت مبلغ (${parsedCustomAmt || 0} جنيه) فعلياً إلى المحفظة ${STORE_TRANSFER_NUMBER} ووصلتني رسالة الخصم، وأعلم أن الطلب لن يُقبل بدون وصول المبلغ.`
                    : `I confirm I actually sent ${parsedCustomAmt || 0} EGP to ${STORE_TRANSFER_NUMBER} and received the SMS receipt.`}
                </span>
              </label>

              {submitError && (
                <div className="text-xs font-bold text-rose-300">{submitError}</div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2">
                <a
                  href={getWalletTelHref(walletType, parsedCustomAmt || 50)}
                  onClick={() => {
                    try {
                      void navigator.clipboard?.writeText(STORE_TRANSFER_NUMBER);
                    } catch {
                      // Clipboard fallback ignored
                    }
                  }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-rose-400/60 bg-rose-500/20 px-4 py-2 text-xs font-black text-rose-100 hover:bg-rose-500/30 cursor-pointer"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>
                    {isAr
                      ? `افتح الهاتف للتحويل (${parsedCustomAmt || 50} ج)`
                      : `Open Dialer (${parsedCustomAmt || 50} EGP)`}
                  </span>
                </a>

                {paymobConfigured && isSignedIn && (
                  <button
                    type="button"
                    disabled={paymobBusy}
                    onClick={handlePaymobWalletCharge}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-cyan-300 disabled:opacity-50 cursor-pointer"
                  >
                    <Wallet className="h-4 w-4" />
                    <span>
                      {paymobBusy
                        ? '...'
                        : isAr
                          ? `دفع تلقائي بالمحفظة (${parsedCustomAmt || 0} ج)`
                          : `Auto Wallet Pay (${parsedCustomAmt || 0} EGP)`}
                    </span>
                  </button>
                )}

                {!isSignedIn ? (
                  <button
                    type="button"
                    onClick={onRequireSignIn}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs sm:text-sm font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    <span>
                      {isAr ? 'سجّل الدخول بـ Google لإرسال الطلب' : 'Sign in with Google'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmCustomTopup}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs sm:text-sm font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer shadow-lg"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>
                      {submitting
                        ? isAr
                          ? 'جاري إرسال الطلب...'
                          : 'Submitting...'
                        : isAr
                          ? `حوّلت فعلاً · أرسل الطلب للمراجعة (${parsedCustomAmt || 0} ج)`
                          : `Transferred · Submit for Review (${parsedCustomAmt || 0} EGP)`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Checkout Form Modal-in-Panel when a package is picked */}
          {selectedPkg && tab !== 'quick' && (
            <div className="rounded-2xl border-2 border-amber-400/70 bg-[#0d1c30] p-4 shadow-xl space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold text-amber-300">
                    {isAr ? 'تأكيد طلب الشحن' : 'Confirm Top-Up Order'}
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-black text-white">
                    {isAr ? selectedPkg.titleAr : selectedPkg.titleEn} —{' '}
                    <span className="text-emerald-300">
                      {selectedPkg.priceEgp} {isAr ? 'جنيه' : 'EGP'}
                    </span>
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                    {isAr
                      ? `حوّل ${selectedPkg.priceEgp} جنيه من أي محفظة إلى الرقم ${STORE_TRANSFER_NUMBER} ثم أدخل رقم محفظتك بالأسفل.`
                      : `Send ${selectedPkg.priceEgp} EGP to ${STORE_TRANSFER_NUMBER}, then enter your sender wallet number below.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPkg(null);
                    setSubmitError(null);
                  }}
                  className="rounded-lg border border-white/15 bg-slate-800 px-2.5 py-1 text-xs text-slate-300 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {!isSignedIn ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3">
                  <span className="text-xs font-bold text-amber-200">
                    {isAr
                      ? 'سجّل الدخول بحساب Google أولاً لربط الطلب والشحن بحسابك مباشرة.'
                      : 'Sign in with Google first to attach this top-up directly to your account.'}
                  </span>
                  <button
                    type="button"
                    onClick={onRequireSignIn}
                    className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    {isAr ? 'تسجيل الدخول بـ Google' : 'Sign in with Google'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      {isAr ? 'نوع المحفظة' : 'Wallet'}
                    </label>
                    <select
                      value={walletType}
                      onChange={(e) => setWalletType(e.target.value)}
                      className="w-full rounded-xl border border-white/20 bg-slate-950 px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-400"
                    >
                      {WALLET_OPTIONS.map((w) => (
                        <option key={w.id} value={w.id}>
                          {isAr ? w.labelAr : w.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      {isAr ? 'رقم المحفظة المُحوِّل منها' : 'Sender Phone'}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="010xxxxxxxx"
                      className="w-full rounded-xl border border-white/20 bg-slate-950 px-3 py-2 text-sm font-bold text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-amber-200 mb-1">
                      {isAr ? 'رقم العملية من SMS (إجباري) *' : 'SMS Ref ID (Required) *'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={referenceCode}
                      onChange={(e) => setReferenceCode(e.target.value)}
                      placeholder="Tx ID"
                      className="w-full rounded-xl border border-amber-400/45 bg-slate-950 px-3 py-2 text-sm font-bold text-white outline-none focus:border-amber-300"
                    />
                  </div>
                </div>
              )}

              {isSignedIn && (
                <label className="flex items-start gap-2 rounded-xl border border-white/15 bg-slate-950/70 p-2.5 text-[11px] font-bold text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmSentMoney}
                    onChange={(e) => setConfirmSentMoney(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-emerald-500 shrink-0"
                  />
                  <span>
                    {isAr
                      ? `أؤكد أنني حوّلت ${selectedPkg.priceEgp} جنيه فعلياً إلى ${STORE_TRANSFER_NUMBER} ووصلتني رسالة الخصم.`
                      : `I confirm I sent ${selectedPkg.priceEgp} EGP to ${STORE_TRANSFER_NUMBER}.`}
                  </span>
                </label>
              )}

              {submitError && (
                <div className="text-xs font-bold text-rose-300">{submitError}</div>
              )}

              {isSignedIn && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmOrder}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {submitting
                      ? isAr
                        ? 'جاري إرسال الطلب...'
                        : 'Submitting...'
                      : isAr
                        ? `تم التحويل · إرسال طلب الشحن (${selectedPkg.priceEgp} جنيه)`
                        : `I Transferred · Submit Order (${selectedPkg.priceEgp} EGP)`}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* 10 EGP Flash Deals Tab */}
          {tab === 'deals' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {STORE_PACKAGES.filter((p) => p.deal10).map((pkg) => {
                const card = pkg.cardId ? getCardById(pkg.cardId) : null;
                return (
                  <div
                    key={pkg.id}
                    className="flex flex-col items-center justify-between rounded-2xl border-2 border-rose-400/75 bg-gradient-to-b from-[#2b1022] via-[#121629] to-[#0a111f] p-4 text-center shadow-[0_0_24px_rgba(244,63,94,0.22)]"
                  >
                    <div className="flex w-full items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white">
                        <Flame className="h-3 w-3" />
                        <span>{isAr ? 'عرض 10 جنيه فقط' : '10 EGP FLASH'}</span>
                      </span>
                      <span className="font-display text-sm font-black text-amber-300">
                        {pkg.priceEgp} {isAr ? 'ج' : 'EGP'}
                      </span>
                    </div>
                    {card ? (
                      <PlayerCardView card={card} lang={lang} size="sm" />
                    ) : pkg.kind === 'gems' ? (
                      <div className="my-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/50 bg-cyan-500/20">
                        <Gem className="h-9 w-9 text-cyan-300" />
                      </div>
                    ) : (
                      <div className="my-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/50 bg-amber-500/20">
                        <Coins className="h-9 w-9 text-amber-300" />
                      </div>
                    )}
                    <div className="mt-2">
                      <h3 className="font-display text-base font-black text-white">
                        {isAr ? pkg.titleAr : pkg.titleEn}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-300">
                        {isAr ? pkg.subtitleAr : pkg.subtitleEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startDirectTransfer(pkg)}
                      className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-rose-500 px-4 py-2 text-xs font-black text-white hover:bg-rose-400 cursor-pointer shadow"
                    >
                      {isAr
                        ? `تحويل · ${pkg.priceEgp} جنيه`
                        : `Transfer · ${pkg.priceEgp} EGP`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Ultra Rare Paid Exclusives Tab */}
          {tab === 'rare' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {STORE_PACKAGES.filter((p) => p.rare).map((pkg) => {
                const card = pkg.cardId ? getCardById(pkg.cardId) : null;
                return (
                  <div
                    key={pkg.id}
                    className="flex flex-col items-center justify-between rounded-2xl border-2 border-amber-300/85 bg-gradient-to-b from-[#2b1f0b] via-[#121629] to-[#0a111f] p-4 text-center shadow-[0_0_28px_rgba(251,191,36,0.28)]"
                  >
                    <div className="flex w-full items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-amber-400 to-yellow-300 px-2 py-0.5 text-[10px] font-black text-slate-950">
                        <Crown className="h-3 w-3" />
                        <span>{isAr ? 'نادر حصري بالمتجر' : 'EXCLUSIVE RARE'}</span>
                      </span>
                      <span className="font-display text-sm font-black text-emerald-300">
                        {pkg.priceEgp} {isAr ? 'ج' : 'EGP'}
                      </span>
                    </div>
                    {card ? (
                      <PlayerCardView card={card} lang={lang} size="sm" />
                    ) : pkg.kind === 'gems' ? (
                      <div className="my-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/60 bg-cyan-500/20">
                        <Gem className="h-9 w-9 text-cyan-300" />
                      </div>
                    ) : (
                      <div className="my-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/60 bg-amber-500/20">
                        <Coins className="h-9 w-9 text-amber-300" />
                      </div>
                    )}
                    <div className="mt-2">
                      <h3 className="font-display text-sm font-black text-amber-100">
                        {isAr ? pkg.titleAr : pkg.titleEn}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-300">
                        {isAr ? pkg.subtitleAr : pkg.subtitleEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startDirectTransfer(pkg)}
                      className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer shadow"
                    >
                      {isAr
                        ? `تحويل · ${pkg.priceEgp} جنيه`
                        : `Transfer · ${pkg.priceEgp} EGP`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Gems & Coins Tabs */}
          {(tab === 'gems' || tab === 'coins') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {packagesForTab(tab).map((pkg) => (
                <div
                  key={pkg.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 ${
                    pkg.deal10
                      ? 'border-rose-400/80 bg-gradient-to-b from-[#2b1022] to-[#0a1322] shadow-[0_0_24px_rgba(244,63,94,0.2)]'
                      : pkg.featured
                        ? 'border-amber-300/80 bg-gradient-to-b from-[#17283f] to-[#0a1322] shadow-[0_0_24px_rgba(251,191,36,0.2)]'
                        : 'border-white/12 bg-[#0d192a]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      {tab === 'gems' ? (
                        <Gem className="h-6 w-6 text-cyan-300" />
                      ) : (
                        <Coins className="h-6 w-6 text-amber-300" />
                      )}
                      {pkg.deal10 ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white">
                          <Flame className="h-3 w-3" />
                          <span>{isAr ? 'عرض 10 جنيه' : '10 EGP'}</span>
                        </span>
                      ) : pkg.featured ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                          <Sparkles className="h-3 w-3" />
                          <span>{isAr ? 'الأكثر طلباً' : 'BEST VALUE'}</span>
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 font-display text-xl font-black text-white">
                      {isAr ? pkg.titleAr : pkg.titleEn}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                      {isAr ? pkg.subtitleAr : pkg.subtitleEn}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => startDirectTransfer(pkg)}
                    className={`mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-black cursor-pointer ${
                      pkg.deal10
                        ? 'bg-rose-500 text-white hover:bg-rose-400'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    }`}
                  >
                    <span>
                      {isAr
                        ? `تحويل · ${pkg.priceEgp} جنيه`
                        : `Transfer · ${pkg.priceEgp} EGP`}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'card' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {packagesForTab('card').map((pkg) => {
                const card = pkg.cardId ? getCardById(pkg.cardId) : null;
                return (
                  <div
                    key={pkg.id}
                    className={`flex flex-col items-center justify-between rounded-2xl border p-4 text-center ${
                      pkg.rare
                        ? 'border-amber-300/90 bg-gradient-to-b from-[#2b1f0b] to-[#0b1322]'
                        : pkg.deal10
                          ? 'border-rose-400/80 bg-gradient-to-b from-[#2b1022] to-[#0b1322]'
                          : pkg.featured
                            ? 'border-amber-300/80 bg-gradient-to-b from-[#1a2640] to-[#0b1322]'
                            : 'border-white/12 bg-[#0d192a]'
                    }`}
                  >
                    {card && <PlayerCardView card={card} lang={lang} size="sm" />}
                    <div className="mt-3">
                      <h3 className="font-display text-sm font-black text-white">
                        {isAr ? pkg.titleAr : pkg.titleEn}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-300">
                        {isAr ? pkg.subtitleAr : pkg.subtitleEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startDirectTransfer(pkg)}
                      className={`mt-3 flex min-h-[42px] w-full items-center justify-center rounded-xl px-4 py-2 text-xs font-black cursor-pointer ${
                        pkg.deal10
                          ? 'bg-rose-500 text-white hover:bg-rose-400'
                          : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                      }`}
                    >
                      {isAr
                        ? `تحويل · ${pkg.priceEgp} جنيه`
                        : `Transfer · ${pkg.priceEgp} EGP`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* My Orders Tab */}
          {tab === 'orders' && (
            <div className="space-y-2.5">
              {!isSignedIn ? (
                <div className="rounded-xl border border-white/15 bg-slate-900/70 p-6 text-center">
                  <p className="text-xs text-slate-300 mb-3">
                    {isAr
                      ? 'سجّل الدخول بحساب Google لعرض ومتابعة طلبات الشحن والهدايا.'
                      : 'Sign in with Google to view your top-up orders and gifts.'}
                  </p>
                  <button
                    type="button"
                    onClick={onRequireSignIn}
                    className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-black text-slate-950 cursor-pointer"
                  >
                    {isAr ? 'تسجيل الدخول بـ Google' : 'Sign in with Google'}
                  </button>
                </div>
              ) : myOrders.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-slate-900/50 p-6 text-center text-xs text-slate-400">
                  {isAr ? 'لا توجد طلبات شحن بعد.' : 'No top-up orders yet.'}
                </div>
              ) : (
                myOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 bg-slate-900/80 px-4 py-3"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-white">
                        {order.packageTitle}{' '}
                        {order.priceEgp > 0 && (
                          <span className="text-emerald-300">
                            · {order.priceEgp} {isAr ? 'جنيه' : 'EGP'}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {order.packageId === 'owner_gift'
                          ? isAr
                            ? 'تحويل مباشر من المالك'
                            : 'Direct owner transfer'
                          : isAr
                            ? `${order.walletType || 'محفظة'} · من: ${order.senderPhone} · عملية: ${order.referenceCode}`
                            : `${order.walletType || 'Wallet'} · From: ${order.senderPhone} · Ref: ${order.referenceCode}`}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black ${
                        order.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                          : order.status === 'rejected'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-400/50'
                            : 'bg-amber-500/20 text-amber-200 border border-amber-400/50'
                      }`}
                    >
                      {order.status === 'approved' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : order.status === 'rejected' ? (
                        <XCircle className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {order.status === 'approved'
                          ? isAr
                            ? 'تم الشحن ✓'
                            : 'Approved'
                          : order.status === 'rejected'
                            ? isAr
                              ? 'مرفوض'
                              : 'Rejected'
                            : isAr
                              ? 'قيد المراجعة'
                              : 'Pending'}
                      </span>
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Owner Admin Panel (ONLY for verified ah0093503@gmail.com) */}
          {tab === 'admin' && isOwnerVip && (
            <div className="space-y-5">
              {/* Direct Transfer to Any Account ID */}
              <div className="rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-[#2b1f0b] via-[#131d31] to-[#0a1423] p-4 space-y-3 shadow-xl">
                <div className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-amber-300" />
                  <h3 className="font-display text-base font-black text-amber-100">
                    {isAr
                      ? 'تحويل جواهر أو عملات تطوير لأي حساب (خاص بك فقط)'
                      : 'Direct Transfer to Any Player Account (Owner Only)'}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={giftCodeInput}
                    onChange={(e) =>
                      setGiftCodeInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 12))
                    }
                    placeholder={isAr ? 'اكتب رقم الحساب ID (مثلاً 4829103)' : 'Enter Account ID'}
                    className="flex-1 min-w-[200px] rounded-xl border border-amber-400/40 bg-slate-950 px-3 py-2.5 text-sm font-black text-white outline-none focus:border-amber-300 tabular-nums"
                  />
                  <button
                    type="button"
                    disabled={giftLookupBusy}
                    onClick={handleLookupPlayer}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer disabled:opacity-50"
                  >
                    <Search className="h-4 w-4" />
                    <span>{giftLookupBusy ? '...' : isAr ? 'بحث' : 'Find'}</span>
                  </button>
                </div>

                {giftLookupError && (
                  <div className="text-xs font-bold text-rose-300">{giftLookupError}</div>
                )}
                {giftSuccess && (
                  <div className="rounded-xl border border-emerald-400/55 bg-emerald-500/15 px-3 py-2 text-xs font-black text-emerald-200">
                    {giftSuccess}
                  </div>
                )}

                {giftLookupResult && (
                  <div className="rounded-xl border border-emerald-400/45 bg-slate-950/70 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-black text-white">
                          {giftLookupResult.displayName}
                        </div>
                        <div dir="ltr" className="text-[11px] font-bold text-amber-300 tabular-nums">
                          ID: {giftLookupResult.accountCode}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-black tabular-nums">
                        <span className="inline-flex items-center gap-1 rounded bg-cyan-500/15 px-2 py-0.5 text-cyan-200">
                          <Gem className="h-3 w-3" />
                          {giftLookupResult.gems.toLocaleString('en-US')}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-amber-200">
                          <Coins className="h-3 w-3" />
                          {giftLookupResult.upgradeCoins.toLocaleString('en-US')}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setGiftKind('gems')}
                        className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border text-xs font-black cursor-pointer ${
                          giftKind === 'gems'
                            ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                            : 'border-white/15 bg-slate-900 text-slate-300'
                        }`}
                      >
                        <Gem className="h-4 w-4 text-cyan-300" />
                        <span>{isAr ? 'جواهر' : 'Gems'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGiftKind('coins')}
                        className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border text-xs font-black cursor-pointer ${
                          giftKind === 'coins'
                            ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                            : 'border-white/15 bg-slate-900 text-slate-300'
                        }`}
                      >
                        <Coins className="h-4 w-4 text-amber-300" />
                        <span>{isAr ? 'عملات تطوير' : 'Upgrade Coins'}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[500, 1000, 5000, 10000, 50000].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setGiftAmount(String(v))}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-black cursor-pointer tabular-nums ${
                            Number(giftAmount) === v
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 text-slate-300 hover:text-white'
                          }`}
                        >
                          {v.toLocaleString('en-US')}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <input
                        type="number"
                        min={1}
                        max={1000000}
                        dir="ltr"
                        value={giftAmount}
                        onChange={(e) => setGiftAmount(e.target.value)}
                        className="flex-1 min-w-[140px] rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-sm font-black text-emerald-300 outline-none tabular-nums"
                      />
                      <button
                        type="button"
                        disabled={giftSending}
                        onClick={handleSendGift}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400 cursor-pointer disabled:opacity-50"
                      >
                        <Send className="h-4 w-4" />
                        <span>
                          {giftSending
                            ? isAr
                              ? 'جاري التحويل...'
                              : 'Sending...'
                            : isAr
                              ? 'تحويل فوري للحساب'
                              : 'Send Now'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Incoming Orders List with Anti-Fraud Verification */}
              <div className="space-y-3">
                <div className="flex items-start gap-2.5 rounded-xl border-2 border-rose-500/70 bg-rose-950/50 p-3 text-xs font-bold text-rose-100">
                  <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-black text-rose-200">
                      {isAr
                        ? 'تحذير مهم جداً قبل الموافقة على أي شحن!'
                        : 'Important Anti-Fraud Check Before Approving'}
                    </div>
                    <p className="mt-0.5 text-[11px] text-rose-100/90 leading-relaxed">
                      {isAr
                        ? `لا تضغط "موافقة" أبداً إلا بعد ما تفتح تطبيق محفظتك (${STORE_TRANSFER_NUMBER}) أو رسائل SMS وتتأكد بعينك إن المبلغ وصلك فعلياً بنفس رقم المحفظة ورقم العملية. لو ما وصلكش فلوس اضغط "رفض".`
                        : `Never approve until you see the actual money inside wallet ${STORE_TRANSFER_NUMBER} matching the sender phone, amount, and SMS ref. Reject if not received.`}
                    </p>
                  </div>
                </div>

                <h4 className="text-xs font-black text-amber-200">
                  {isAr ? 'طلبات الشحن الواردة' : 'Incoming Top-Up Orders'}
                </h4>
                {adminOrders.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-slate-900/50 p-6 text-center text-xs text-slate-400">
                    {isAr ? 'لا توجد طلبات شحن واردة حالياً.' : 'No incoming orders yet.'}
                  </div>
                ) : (
                  (() => {
                    const refCounts = new Map<string, number>();
                    for (const ord of adminOrders) {
                      if (ord.packageId === 'owner_gift') continue;
                      const key = ord.referenceCode.trim().toLowerCase();
                      refCounts.set(key, (refCounts.get(key) || 0) + 1);
                    }
                    return adminOrders.map((order) => {
                      const isDupRef =
                        order.packageId !== 'owner_gift' &&
                        (refCounts.get(order.referenceCode.trim().toLowerCase()) || 0) > 1;
                      const isConfirmingThis = pendingApproveId === order.id;

                      return (
                        <div
                          key={order.id}
                          className={`rounded-xl border px-4 py-3 space-y-2.5 ${
                            isDupRef
                              ? 'border-rose-400/80 bg-rose-950/35'
                              : 'border-amber-400/35 bg-[#0f1c31]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-sm font-black text-white">
                                <span>
                                  {order.displayName} — {order.packageTitle}
                                </span>
                                {order.priceEgp > 0 && (
                                  <span className="text-emerald-300">
                                    ({order.priceEgp} {isAr ? 'جنيه' : 'EGP'})
                                  </span>
                                )}
                                {isDupRef && (
                                  <span className="rounded bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white">
                                    {isAr ? '⚠️ رقم عملية مكرر!' : '⚠️ Duplicate Ref!'}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-amber-200">
                                {order.packageId === 'owner_gift'
                                  ? isAr
                                    ? 'هدية محولة من المالك'
                                    : 'Owner direct gift'
                                  : isAr
                                    ? `${order.walletType || 'محفظة'} · من: ${order.senderPhone} · عملية SMS: ${order.referenceCode}`
                                    : `${order.walletType || 'Wallet'} · From: ${order.senderPhone} · SMS Ref: ${order.referenceCode}`}
                              </div>
                            </div>

                            {order.status === 'pending' ? (
                              <div className="flex items-center gap-2">
                                {!isConfirmingThis && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPendingApproveId(order.id);
                                      setOwnerConfirmedReceipt(false);
                                    }}
                                    className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-black text-slate-950 hover:bg-emerald-400 cursor-pointer"
                                  >
                                    {isAr ? 'مراجعة للموافقة' : 'Verify & Approve'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPendingApproveId(null);
                                    setOwnerConfirmedReceipt(false);
                                    void onAdminDecideOrder(order.id, 'rejected');
                                  }}
                                  className="rounded-lg border border-rose-400/50 bg-rose-500/20 px-3 py-1.5 text-xs font-black text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                                >
                                  {isAr ? 'رفض (لم تصل الفلوس)' : 'Reject'}
                                </button>
                              </div>
                            ) : (
                              <span
                                className={`rounded-lg px-2.5 py-1 text-xs font-black ${
                                  order.status === 'approved'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {order.status === 'approved'
                                  ? isAr
                                    ? 'تمت الموافقة'
                                    : 'Approved'
                                  : isAr
                                    ? 'مرفوض'
                                    : 'Rejected'}
                              </span>
                            )}
                          </div>

                          {/* Two-step owner receipt confirmation */}
                          {order.status === 'pending' && isConfirmingThis && (
                            <div className="rounded-xl border border-emerald-400/55 bg-slate-950/90 p-3 space-y-2.5">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-bold">
                                <div className="rounded-lg bg-white/5 px-2.5 py-1.5">
                                  <span className="text-slate-400 block">
                                    {isAr ? 'المبلغ المطلوب وصوله' : 'Expected Amount'}
                                  </span>
                                  <span className="text-emerald-300 text-xs font-black">
                                    {order.priceEgp} {isAr ? 'جنيه' : 'EGP'}
                                  </span>
                                </div>
                                <div className="rounded-lg bg-white/5 px-2.5 py-1.5">
                                  <span className="text-slate-400 block">
                                    {isAr ? 'من رقم المحفظة' : 'Sender Wallet'}
                                  </span>
                                  <span dir="ltr" className="text-white text-xs font-black">
                                    {order.senderPhone}
                                  </span>
                                </div>
                                <div className="rounded-lg bg-white/5 px-2.5 py-1.5">
                                  <span className="text-slate-400 block">
                                    {isAr ? 'رقم عملية SMS' : 'SMS Ref ID'}
                                  </span>
                                  <span dir="ltr" className="text-amber-300 text-xs font-black">
                                    {order.referenceCode}
                                  </span>
                                </div>
                              </div>

                              <label className="flex items-start gap-2 text-[11px] font-black text-emerald-200 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={ownerConfirmedReceipt}
                                  onChange={(e) => setOwnerConfirmedReceipt(e.target.checked)}
                                  className="mt-0.5 h-4 w-4 accent-emerald-500 shrink-0"
                                />
                                <span>
                                  {isAr
                                    ? `أؤكد أنني فتحت محفظتي (${STORE_TRANSFER_NUMBER}) وشفت المبلغ (${order.priceEgp} جنيه) وصل فعلياً برقم العملية أعلاه.`
                                    : `I confirm I verified ${order.priceEgp} EGP actually arrived in ${STORE_TRANSFER_NUMBER}.`}
                                </span>
                              </label>

                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  disabled={!ownerConfirmedReceipt}
                                  onClick={() => {
                                    setPendingApproveId(null);
                                    setOwnerConfirmedReceipt(false);
                                    void onAdminDecideOrder(order.id, 'approved');
                                  }}
                                  className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  {isAr
                                    ? 'تأكيد وصول الفلوس وشحن الحساب ✓'
                                    : 'Confirm Receipt & Credit'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPendingApproveId(null);
                                    setOwnerConfirmedReceipt(false);
                                  }}
                                  className="rounded-lg border border-white/15 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300 cursor-pointer"
                                >
                                  {isAr ? 'إلغاء' : 'Cancel'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
