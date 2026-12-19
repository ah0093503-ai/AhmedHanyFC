import { useCallback, useEffect, useRef, useState } from 'react';
import { COPY } from '../game/i18n';
import { Language } from '../game/types';

interface TouchControlsProps {
  visible: boolean;
  lang: Language;
  rotatedLandscape?: boolean;
  onMove: (x: number, z: number, sprint: boolean) => void;
  onPassStart: () => void;
  onPassRelease: () => void;
  onThroughStart: () => void;
  onThroughRelease: () => void;
  onCrossStart: () => void;
  onCrossRelease: () => void;
  onShootStart: () => void;
  onShootRelease: () => void;
  onSkillOrSlide: () => void;
  onSwitchPlayer: () => void;
  onPressChange: (active: boolean) => void;
}

export function TouchControls({
  visible,
  lang,
  rotatedLandscape = false,
  onMove,
  onPassStart,
  onPassRelease,
  onThroughStart,
  onThroughRelease,
  onCrossStart,
  onCrossRelease,
  onShootStart,
  onShootRelease,
  onSkillOrSlide,
  onSwitchPlayer,
  onPressChange,
}: TouchControlsProps) {
  const t = COPY[lang];
  const padRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const padMetrics = useRef<{ cx: number; cy: number; maxR: number } | null>(
    null,
  );
  const activePointer = useRef<number | null>(null);
  const sprintPointer = useRef<number | null>(null);
  const passPointer = useRef<number | null>(null);
  const throughPointer = useRef<number | null>(null);
  const shootPointer = useRef<number | null>(null);
  const crossPointer = useRef<number | null>(null);
  const pressPointer = useRef<number | null>(null);

  const currentVec = useRef({ x: 0, z: 0 });
  const sprintRef = useRef(false);
  const onMoveRef = useRef(onMove);
  const onPressChangeRef = useRef(onPressChange);
  onMoveRef.current = onMove;
  onPressChangeRef.current = onPressChange;

  const [sprintActive, setSprintActive] = useState(false);
  const [pressActive, setPressActive] = useState(false);
  const [stickActive, setStickActive] = useState(false);

  const applyKnobTransform = (dx: number, dy: number) => {
    if (knobRef.current) {
      knobRef.current.style.transform = `translate3d(calc(-50% + ${dx}px), calc(-50% + ${dy}px), 0)`;
    }
  };

  const resetStick = useCallback(() => {
    activePointer.current = null;
    padMetrics.current = null;
    currentVec.current = { x: 0, z: 0 };
    setStickActive(false);
    applyKnobTransform(0, 0);
    onMoveRef.current(0, 0, sprintRef.current);
  }, []);

  const resetAllInputs = useCallback(() => {
    activePointer.current = null;
    sprintPointer.current = null;
    passPointer.current = null;
    throughPointer.current = null;
    shootPointer.current = null;
    crossPointer.current = null;
    pressPointer.current = null;
    padMetrics.current = null;
    currentVec.current = { x: 0, z: 0 };
    sprintRef.current = false;
    setStickActive(false);
    setSprintActive(false);
    setPressActive(false);
    applyKnobTransform(0, 0);
    onMoveRef.current(0, 0, false);
    onPressChangeRef.current(false);
  }, []);

  useEffect(() => {
    if (!visible) {
      resetAllInputs();
    }
  }, [visible, resetAllInputs]);

  useEffect(() => {
    const handleBlur = () => resetAllInputs();
    const handleVisibility = () => {
      if (document.hidden) resetAllInputs();
    };
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [resetAllInputs]);

  if (!visible) return null;

  const measurePad = () => {
    const el = padRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const metrics = {
      cx: rect.left + rect.width / 2,
      cy: rect.top + rect.height / 2,
      maxR: Math.max(28, Math.min(rect.width, rect.height) * 0.42),
    };
    padMetrics.current = metrics;
    return metrics;
  };

  const updateStick = (clientX: number, clientY: number) => {
    const m = padMetrics.current ?? measurePad();
    if (!m) return;

    const rawDx = clientX - m.cx;
    const rawDy = clientY - m.cy;
    let dx = rotatedLandscape ? rawDy : rawDx;
    let dy = rotatedLandscape ? -rawDx : rawDy;
    const dist = Math.hypot(dx, dy);
    if (dist > m.maxR) {
      dx = (dx / dist) * m.maxR;
      dy = (dy / dist) * m.maxR;
    }

    applyKnobTransform(dx, dy);
    if (dist < 1.4) {
      currentVec.current = { x: 0, z: 0 };
      onMove(0, 0, sprintRef.current);
      return;
    }
    const clampedDist = Math.min(dist, m.maxR);
    const norm = clampedDist / m.maxR;
    const mag = Math.pow(norm, 0.85);
    const nx = (dx / clampedDist) * mag;
    const nz = (dy / clampedDist) * mag;
    currentVec.current = { x: nx, z: nz };
    onMove(nx, nz, sprintRef.current);
  };

  const capturePointerSafe = (el: HTMLElement, pointerId: number) => {
    try {
      el.setPointerCapture(pointerId);
    } catch {
      // Ignore synthetic/unsupported capture errors
    }
  };

  const releasePointerSafe = (el: HTMLElement, pointerId: number) => {
    try {
      if (el.hasPointerCapture(pointerId)) {
        el.releasePointerCapture(pointerId);
      }
    } catch {
      // Ignore release errors
    }
  };

  return (
    <div
      dir="ltr"
      className="pointer-events-none fixed inset-x-0 bottom-3 sm:bottom-5 z-15 flex items-end justify-between px-4 sm:px-8 select-none"
    >
      {/* Bottom-Left Translucent Circular Analog Joystick */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.preventDefault();
          if (
            activePointer.current !== null &&
            activePointer.current !== e.pointerId
          ) {
            return;
          }
          activePointer.current = e.pointerId;
          setStickActive(true);
          measurePad();
          capturePointerSafe(e.currentTarget, e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointer.current !== e.pointerId) return;
          e.preventDefault();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointer.current !== e.pointerId) return;
          releasePointerSafe(e.currentTarget, e.pointerId);
          resetStick();
        }}
        onPointerCancel={(e) => {
          if (activePointer.current === e.pointerId) {
            resetStick();
          }
        }}
        onLostPointerCapture={(e) => {
          if (activePointer.current === e.pointerId) {
            resetStick();
          }
        }}
        className={`pointer-events-auto relative h-36 w-36 sm:h-42 sm:w-42 rounded-full border-2 shadow-[0_0_24px_rgba(0,0,0,0.35)] touch-none select-none shrink-0 transition-colors ${
          stickActive
            ? 'border-emerald-300/80 bg-emerald-400/12'
            : 'border-white/30 bg-white/10'
        }`}
      >
        <div className="pointer-events-none absolute inset-4 rounded-full border border-white/15" />

        <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 text-[10px] leading-none text-white/65">
          ▲
        </span>
        <span className="pointer-events-none absolute left-1/2 bottom-2 -translate-x-1/2 text-[10px] leading-none text-white/65">
          ▼
        </span>
        <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[10px] leading-none text-white/65">
          ◀
        </span>
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] leading-none text-white/65">
          ▶
        </span>

        <div
          ref={knobRef}
          className="pointer-events-none absolute left-1/2 top-1/2 h-13 w-13 sm:h-15 sm:w-15 rounded-full border-2 border-white/90 bg-white/75 shadow-lg will-change-transform"
          style={{
            transform: 'translate3d(-50%, -50%, 0)',
          }}
        >
          <div className="absolute inset-2 rounded-full border border-slate-400/40" />
        </div>
      </div>

      {/* Bottom-Right Glowing Circular Action Rings + Secondary Chips */}
      <div className="pointer-events-auto flex flex-col items-end gap-2 touch-none select-none">
        <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              crossPointer.current = e.pointerId;
              capturePointerSafe(e.currentTarget, e.pointerId);
              onCrossStart();
            }}
            onPointerUp={(e) => {
              if (crossPointer.current !== e.pointerId) return;
              crossPointer.current = null;
              releasePointerSafe(e.currentTarget, e.pointerId);
              onCrossRelease();
            }}
            onPointerCancel={() => {
              if (crossPointer.current !== null) {
                crossPointer.current = null;
                onCrossRelease();
              }
            }}
            onLostPointerCapture={() => {
              if (crossPointer.current !== null) {
                crossPointer.current = null;
                onCrossRelease();
              }
            }}
            className="min-h-[44px] px-3 rounded-full border border-purple-400/65 bg-purple-950/70 text-[11px] font-bold text-purple-100 active:scale-95 cursor-pointer touch-none whitespace-nowrap"
          >
            {t.crossBtn}
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onSkillOrSlide();
            }}
            className="min-h-[44px] px-3 rounded-full border border-rose-400/65 bg-rose-950/70 text-[11px] font-bold text-rose-100 active:scale-95 cursor-pointer touch-none whitespace-nowrap"
          >
            {t.skillBtn}
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onSwitchPlayer();
            }}
            className="min-h-[44px] px-3.5 rounded-full border border-cyan-300/70 bg-slate-900/80 text-[11px] font-extrabold text-cyan-100 active:scale-95 cursor-pointer touch-none whitespace-nowrap shadow"
          >
            {t.switchBtn}
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              pressPointer.current = e.pointerId;
              capturePointerSafe(e.currentTarget, e.pointerId);
              setPressActive(true);
              onPressChange(true);
            }}
            onPointerUp={(e) => {
              if (pressPointer.current !== e.pointerId) return;
              pressPointer.current = null;
              releasePointerSafe(e.currentTarget, e.pointerId);
              setPressActive(false);
              onPressChange(false);
            }}
            onPointerCancel={() => {
              pressPointer.current = null;
              setPressActive(false);
              onPressChange(false);
            }}
            onLostPointerCapture={() => {
              pressPointer.current = null;
              setPressActive(false);
              onPressChange(false);
            }}
            className={`min-h-[44px] px-3 rounded-full border text-[11px] font-bold active:scale-95 cursor-pointer touch-none whitespace-nowrap ${
              pressActive
                ? 'border-emerald-300 bg-emerald-400 text-slate-950'
                : 'border-emerald-400/60 bg-emerald-950/70 text-emerald-100'
            }`}
          >
            {t.pressBtn}
          </button>
        </div>

        {/* 4 Glowing Circular Action Rings (eFootball Diamond Arc) */}
        <div className="relative h-42 w-54 sm:h-48 sm:w-60">
          {/* THROUGH (Emerald Ring — Top Left of Arc) */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              throughPointer.current = e.pointerId;
              capturePointerSafe(e.currentTarget, e.pointerId);
              onThroughStart();
            }}
            onPointerUp={(e) => {
              if (throughPointer.current !== e.pointerId) return;
              throughPointer.current = null;
              releasePointerSafe(e.currentTarget, e.pointerId);
              onThroughRelease();
            }}
            onPointerCancel={() => {
              if (throughPointer.current !== null) {
                throughPointer.current = null;
                onThroughRelease();
              }
            }}
            onLostPointerCapture={() => {
              if (throughPointer.current !== null) {
                throughPointer.current = null;
                onThroughRelease();
              }
            }}
            className="absolute left-3 top-4 flex h-16 w-16 sm:h-[70px] sm:w-[70px] items-center justify-center rounded-full border-2 border-emerald-400/90 bg-emerald-500/25 ring-2 ring-inset ring-emerald-300/35 text-[11px] font-extrabold tracking-wide text-white shadow-[0_0_18px_rgba(16,185,129,0.45)] active:scale-95 active:bg-emerald-400/45 cursor-pointer touch-none"
          >
            {t.throughBtn}
          </button>

          {/* SHOOT (Orange Ring — Top Right of Arc) */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              shootPointer.current = e.pointerId;
              capturePointerSafe(e.currentTarget, e.pointerId);
              onShootStart();
            }}
            onPointerUp={(e) => {
              if (shootPointer.current !== e.pointerId) return;
              shootPointer.current = null;
              releasePointerSafe(e.currentTarget, e.pointerId);
              onShootRelease();
            }}
            onPointerCancel={() => {
              if (shootPointer.current !== null) {
                shootPointer.current = null;
                onShootRelease();
              }
            }}
            onLostPointerCapture={() => {
              if (shootPointer.current !== null) {
                shootPointer.current = null;
                onShootRelease();
              }
            }}
            className="absolute right-1 top-0 flex h-[70px] w-[70px] sm:h-[76px] sm:w-[76px] items-center justify-center rounded-full border-2 border-orange-400/95 bg-orange-500/28 ring-2 ring-inset ring-orange-300/40 text-xs font-extrabold tracking-wide text-white shadow-[0_0_20px_rgba(249,115,22,0.5)] active:scale-95 active:bg-orange-400/45 cursor-pointer touch-none"
          >
            {t.shootBtn}
          </button>

          {/* PASS (Sky Cyan Ring — Bottom Left) */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              passPointer.current = e.pointerId;
              capturePointerSafe(e.currentTarget, e.pointerId);
              onPassStart();
            }}
            onPointerUp={(e) => {
              if (passPointer.current !== e.pointerId) return;
              passPointer.current = null;
              releasePointerSafe(e.currentTarget, e.pointerId);
              onPassRelease();
            }}
            onPointerCancel={() => {
              if (passPointer.current !== null) {
                passPointer.current = null;
                onPassRelease();
              }
            }}
            onLostPointerCapture={() => {
              if (passPointer.current !== null) {
                passPointer.current = null;
                onPassRelease();
              }
            }}
            className="absolute bottom-1 left-0 flex h-16 w-16 sm:h-[70px] sm:w-[70px] items-center justify-center rounded-full border-2 border-sky-400/90 bg-sky-500/25 ring-2 ring-inset ring-sky-300/35 text-[11px] font-extrabold tracking-wide text-white shadow-[0_0_18px_rgba(56,189,248,0.45)] active:scale-95 active:bg-sky-400/45 cursor-pointer touch-none"
          >
            {t.passBtn}
          </button>

          {/* SPRINT (Gold Yellow Ring — Bottom Right) */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              sprintPointer.current = e.pointerId;
              capturePointerSafe(e.currentTarget, e.pointerId);
              sprintRef.current = true;
              setSprintActive(true);
              onMove(currentVec.current.x, currentVec.current.z, true);
            }}
            onPointerUp={(e) => {
              if (sprintPointer.current !== e.pointerId) return;
              sprintPointer.current = null;
              releasePointerSafe(e.currentTarget, e.pointerId);
              sprintRef.current = false;
              setSprintActive(false);
              onMove(currentVec.current.x, currentVec.current.z, false);
            }}
            onPointerCancel={() => {
              sprintPointer.current = null;
              sprintRef.current = false;
              setSprintActive(false);
              onMove(currentVec.current.x, currentVec.current.z, false);
            }}
            onLostPointerCapture={() => {
              sprintPointer.current = null;
              sprintRef.current = false;
              setSprintActive(false);
              onMove(currentVec.current.x, currentVec.current.z, false);
            }}
            className={`absolute bottom-0 right-2 flex h-[74px] w-[74px] sm:h-[82px] sm:w-[82px] items-center justify-center rounded-full border-2 ring-2 ring-inset text-xs font-extrabold tracking-wide shadow-[0_0_22px_rgba(250,204,21,0.5)] active:scale-95 cursor-pointer touch-none ${
              sprintActive
                ? 'border-amber-200 bg-amber-400/55 ring-white/60 text-white'
                : 'border-amber-300/90 bg-amber-400/25 ring-amber-200/35 text-white'
            }`}
          >
            {t.sprintBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
