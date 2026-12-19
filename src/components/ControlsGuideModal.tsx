import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Gamepad2,
  Keyboard,
  Shield,
  Target,
  Zap,
} from 'lucide-react';
import { COPY } from '../game/i18n';
import { Language } from '../game/types';

interface ControlsGuideModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

export function ControlsGuideModal({
  open,
  lang,
  onClose,
}: ControlsGuideModalProps) {
  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const groups = [
    {
      title: t.controlsGroupMove,
      icon: <Zap className="h-4 w-4 text-emerald-400 shrink-0" />,
      border: 'border-emerald-400/35',
      items:
        lang === 'ar'
          ? [
              { keys: 'WASD / الأسهم', action: 'تحريك اللاعب وتوجيه اللعب' },
              { keys: 'Shift', action: 'السرعة القصوى (Sprint)' },
              { keys: 'V / X', action: 'مراوغة ومهارة فردية (بالكرة)' },
            ]
          : [
              { keys: 'WASD / Arrows', action: 'Move player & aim direction' },
              { keys: 'Shift', action: 'Sprint burst' },
              { keys: 'V / X', action: 'Skill feint (with ball)' },
            ],
    },
    {
      title: t.controlsGroupAttack,
      icon: <Gamepad2 className="h-4 w-4 text-amber-400 shrink-0" />,
      border: 'border-amber-400/35',
      items:
        lang === 'ar'
          ? [
              { keys: 'Space / J', action: 'تسديد (اضغط مطولاً للقوة)' },
              { keys: 'Z + Space', action: 'تسديدة R2 مقوّسة في المقص' },
              { keys: 'E / K', action: 'تمريرة أرضية' },
              { keys: 'R / U', action: 'تمريرة بينية في المساحة' },
              { keys: 'G / I', action: 'عرضية عالية داخل المنطقة' },
            ]
          : [
              { keys: 'Space / J', action: 'Shoot (hold for power)' },
              { keys: 'Z + Space', action: 'R2 finesse curling shot' },
              { keys: 'E / K', action: 'Ground pass' },
              { keys: 'R / U', action: 'Through ball into space' },
              { keys: 'G / I', action: 'Lofted cross into the box' },
            ],
    },
    {
      title: t.controlsGroupDefense,
      icon: <Shield className="h-4 w-4 text-sky-400 shrink-0" />,
      border: 'border-sky-400/35',
      items:
        lang === 'ar'
          ? [
              { keys: 'Q / Tab', action: 'تبديل اللاعب النشط' },
              { keys: '1 - 5', action: 'تبديل مباشر لأي لاعب بالفريق' },
              { keys: 'C', action: 'ضغط جماعي ومطالبة زميل بالضغط' },
              { keys: 'V / X', action: 'زحلقة أرضية (بدون كرة)' },
            ]
          : [
              { keys: 'Q / Tab', action: 'Switch active player' },
              { keys: '1 - 5', action: 'Direct switch to squad slot' },
              { keys: 'C', action: 'Team press / call second defender' },
              { keys: 'V / X', action: 'Sliding tackle (without ball)' },
            ],
    },
    {
      title: t.controlsGroupSetPiece,
      icon: <Target className="h-4 w-4 text-cyan-300 shrink-0" />,
      border: 'border-cyan-400/35',
      items:
        lang === 'ar'
          ? [
              { keys: 'الأسهم / العصا', action: 'توجيه الدائرة داخل المرمى أو تحريك الحارس' },
              { keys: 'Space (+Z)', action: 'تنفيذ الركلة أو قفز الحارس للتصدي' },
            ]
          : [
              { keys: 'Arrows / Stick', action: 'Aim target reticle or move keeper' },
              { keys: 'Space (+Z)', action: 'Take kick or dive to save penalty' },
            ],
    },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-2xl max-h-[92%] overflow-y-auto overscroll-contain rounded-xl border border-cyan-400/40 bg-[#091522]/98 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0b1b2d] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label={t.controlsClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-slate-900/90 text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors cursor-pointer"
            >
              {isRtl ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
            <div className="flex items-center gap-2">
              <Keyboard className="h-5 w-5 text-cyan-300 shrink-0" />
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white uppercase">
                {t.controlsGuideTitle}
              </h2>
            </div>
          </div>
          <Cpu className="h-4 w-4 text-slate-500 hidden sm:block" />
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {groups.map((grp) => (
            <div
              key={grp.title}
              className={`rounded-lg border ${grp.border} bg-[#0d1b2a] p-3.5 space-y-2.5`}
            >
              <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                {grp.icon}
                <h3 className="font-display text-xs sm:text-sm font-extrabold text-white">
                  {grp.title}
                </h3>
              </div>
              <div className="space-y-2">
                {grp.items.map((item) => (
                  <div
                    key={`${item.keys}-${item.action}`}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-slate-200 leading-snug">
                      {item.action}
                    </span>
                    <kbd
                      dir="ltr"
                      className="shrink-0 rounded border border-white/20 bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-200"
                    >
                      {item.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end border-t border-white/10 bg-[#0b1828] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-cyan-400 px-5 py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-cyan-300 transition-colors cursor-pointer"
          >
            {t.controlsClose}
          </button>
        </div>
      </div>
    </div>
  );
}
