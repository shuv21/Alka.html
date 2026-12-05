import { CSSProperties, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

const HEART_EMOJIS = ['❤️', '💗', '💖', '💕', '💘', '💝'] as const;

export interface HeartExplosionHandle {
  triggerMassiveExplosion: (originXPercent?: number, originYPercent?: number) => void;
  triggerTapBurst: (clientX: number, clientY: number) => void;
  clear: () => void;
}

interface BurstHeart {
  id: string;
  emoji: string;
  size: number;
  originX: string;
  originY: string;
  burstX: string;
  burstY: string;
  floatY: string;
  swayX: string;
  rotStart: string;
  rotMid: string;
  rotEnd: string;
  peakScale: number;
  delayMs: number;
  durationMs: number;
}

interface RisingHeart {
  id: string;
  emoji: string;
  size: number;
  leftPercent: number;
  swayX: string;
  rotStart: string;
  rotMid: string;
  rotEnd: string;
  delayMs: number;
  durationMs: number;
}

interface Shockwave {
  id: string;
  originX: string;
  originY: string;
  sizePx: number;
  delayMs: number;
  borderColor: string;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export const HeartExplosionLayer = forwardRef<HeartExplosionHandle>(function HeartExplosionLayer(
  _props,
  ref
) {
  const [burstHearts, setBurstHearts] = useState<BurstHeart[]>([]);
  const [risingHearts, setRisingHearts] = useState<RisingHeart[]>([]);
  const [shockwaves, setShockwaves] = useState<Shockwave[]>([]);

  const batchCounterRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  useImperativeHandle(ref, () => ({
    /**
     * Immediately generates 100 floating emoji hearts bursting radially from the center
     * across the entire screen, continuously floating upward, rotating, and fading away,
     * followed by sustained ambient upward heart waves so the animation runs for 8+ seconds.
     */
    triggerMassiveExplosion(originXPercent = 50, originYPercent = 50) {
      batchCounterRef.current += 1;
      const batchId = `burst-${batchCounterRef.current}`;
      const isMobile = window.innerWidth < 640;

      // 1. Expanding luminous shockwaves from the exact center
      const newShockwaves: Shockwave[] = [
        {
          id: `${batchId}-sw-1`,
          originX: `${originXPercent}%`,
          originY: `${originYPercent}%`,
          sizePx: isMobile ? 220 : 340,
          delayMs: 0,
          borderColor: 'rgba(251, 113, 133, 0.72)',
        },
        {
          id: `${batchId}-sw-2`,
          originX: `${originXPercent}%`,
          originY: `${originYPercent}%`,
          sizePx: isMobile ? 280 : 440,
          delayMs: 140,
          borderColor: 'rgba(249, 168, 212, 0.55)',
        },
      ];
      setShockwaves((prev) => [...prev, ...newShockwaves]);

      // 2. Generate EXACTLY 100 floating hearts bursting from the center across the full screen
      const mainHearts: BurstHeart[] = [];
      const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // even full-screen angular coverage

      for (let i = 0; i < 100; i++) {
        const emoji = HEART_EMOJIS[i % HEART_EMOJIS.length];
        // Varied sizes: delicate micro hearts up to grand statement hearts
        const sizeTier = i % 5;
        const size =
          sizeTier === 0
            ? rand(isMobile ? 34 : 42, isMobile ? 48 : 58)
            : sizeTier === 1
              ? rand(isMobile ? 26 : 32, isMobile ? 36 : 44)
              : rand(isMobile ? 16 : 20, isMobile ? 28 : 34);

        const angle = i * goldenAngle + rand(-0.22, 0.22);
        // Spread from center all the way across the entire screen (inner, mid, and outer rings)
        const radiusRatio = 0.14 + Math.sqrt((i + 0.5) / 100) * 0.86;
        const bxVw = Math.cos(angle) * radiusRatio * 48;
        const byVh = Math.sin(angle) * radiusRatio * 44;

        // Upward float distance after spreading out
        const floatVh = rand(36, 68);
        const swayPx = (Math.random() > 0.5 ? 1 : -1) * rand(16, 48);

        // Staggered durations so the 100-heart wave stays alive 5.8s - 9.2s
        const delayMs = Math.floor((i / 100) * 650 + rand(0, 120));
        const durationMs = Math.floor(rand(5600, 8600));

        mainHearts.push({
          id: `${batchId}-h-${i}`,
          emoji,
          size,
          originX: `${originXPercent}%`,
          originY: `${originYPercent}%`,
          burstX: `${bxVw.toFixed(2)}vw`,
          burstY: `${byVh.toFixed(2)}vh`,
          floatY: `${floatVh.toFixed(1)}vh`,
          swayX: `${swayPx.toFixed(1)}px`,
          rotStart: `${rand(-28, 28).toFixed(1)}deg`,
          rotMid: `${rand(-36, 36).toFixed(1)}deg`,
          rotEnd: `${rand(-68, 68).toFixed(1)}deg`,
          peakScale: Number(rand(1.12, 1.38).toFixed(2)),
          delayMs,
          durationMs,
        });
      }

      setBurstHearts((prev) => [...prev, ...mainHearts]);

      // 3. Sustained continuous upward floating heart waves across the screen (runs well past 5s)
      const waveOffsets = [900, 2300, 3800, 5300];
      waveOffsets.forEach((waveDelay, waveIdx) => {
        schedule(() => {
          const waveId = `${batchId}-rise-${waveIdx}`;
          const waveCount = isMobile ? 14 : 20;
          const waveHearts: RisingHeart[] = [];

          for (let i = 0; i < waveCount; i++) {
            waveHearts.push({
              id: `${waveId}-${i}`,
              emoji: HEART_EMOJIS[(i + waveIdx * 2) % HEART_EMOJIS.length],
              size: rand(isMobile ? 18 : 22, isMobile ? 36 : 46),
              leftPercent: rand(4, 96),
              swayX: `${((Math.random() > 0.5 ? 1 : -1) * rand(18, 52)).toFixed(1)}px`,
              rotStart: `${rand(-25, 25).toFixed(1)}deg`,
              rotMid: `${rand(-35, 35).toFixed(1)}deg`,
              rotEnd: `${rand(-55, 55).toFixed(1)}deg`,
              delayMs: Math.floor(rand(0, 850)),
              durationMs: Math.floor(rand(4800, 7200)),
            });
          }

          setRisingHearts((prev) => [...prev, ...waveHearts]);

          // Clean up this rising wave once all hearts finish fading out
          schedule(() => {
            setRisingHearts((prev) => prev.filter((item) => !item.id.startsWith(waveId)));
          }, 8600);
        }, waveDelay);
      });

      // Clean up shockwaves
      schedule(() => {
        setShockwaves((prev) => prev.filter((item) => !item.id.startsWith(batchId)));
      }, 1600);

      // Clean up main 100-heart batch after every heart finishes floating away
      schedule(() => {
        setBurstHearts((prev) => prev.filter((item) => !item.id.startsWith(batchId)));
      }, 10200);
    },

    /**
     * Spawns a tactile localized burst of 18 floating emoji hearts where Alka taps/clicks.
     */
    triggerTapBurst(clientX: number, clientY: number) {
      batchCounterRef.current += 1;
      const batchId = `tap-${batchCounterRef.current}`;
      const oxPct = (clientX / window.innerWidth) * 100;
      const oyPct = (clientY / window.innerHeight) * 100;
      const isMobile = window.innerWidth < 640;

      const tapHearts: BurstHeart[] = [];
      for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2 + rand(-0.2, 0.2);
        const dist = rand(8, isMobile ? 24 : 18);
        tapHearts.push({
          id: `${batchId}-${i}`,
          emoji: HEART_EMOJIS[i % HEART_EMOJIS.length],
          size: rand(18, 36),
          originX: `${oxPct.toFixed(2)}%`,
          originY: `${oyPct.toFixed(2)}%`,
          burstX: `${(Math.cos(angle) * dist).toFixed(2)}vw`,
          burstY: `${(Math.sin(angle) * dist).toFixed(2)}vh`,
          floatY: `${rand(28, 48).toFixed(1)}vh`,
          swayX: `${((Math.random() > 0.5 ? 1 : -1) * rand(12, 32)).toFixed(1)}px`,
          rotStart: `${rand(-20, 20).toFixed(1)}deg`,
          rotMid: `${rand(-30, 30).toFixed(1)}deg`,
          rotEnd: `${rand(-50, 50).toFixed(1)}deg`,
          peakScale: 1.24,
          delayMs: Math.floor(rand(0, 120)),
          durationMs: Math.floor(rand(3400, 4800)),
        });
      }

      setBurstHearts((prev) => [...prev, ...tapHearts]);
      schedule(() => {
        setBurstHearts((prev) => prev.filter((item) => !item.id.startsWith(batchId)));
      }, 5400);
    },

    clear() {
      clearTimers();
      setBurstHearts([]);
      setRisingHearts([]);
      setShockwaves([]);
    },
  }));

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
    >
      {/* Expanding luminous shockwave rings from center */}
      {shockwaves.map((sw) => (
        <span
          key={sw.id}
          className="shockwave-ring"
          style={{
            left: sw.originX,
            top: sw.originY,
            width: `${sw.sizePx}px`,
            height: `${sw.sizePx}px`,
            border: `2px solid ${sw.borderColor}`,
            boxShadow: `0 0 40px ${sw.borderColor}, inset 0 0 32px ${sw.borderColor}`,
            animationDelay: `${sw.delayMs}ms`,
          }}
        />
      ))}

      {/* 100+ Bursting & Upward-Floating Emoji Hearts */}
      {burstHearts.map((heart) => {
        const style = {
          left: heart.originX,
          top: heart.originY,
          fontSize: `${heart.size}px`,
          animationDelay: `${heart.delayMs}ms`,
          animationDuration: `${heart.durationMs}ms`,
          '--bx': heart.burstX,
          '--by': heart.burstY,
          '--float-y': heart.floatY,
          '--sway-x': heart.swayX,
          '--rot-start': heart.rotStart,
          '--rot-mid': heart.rotMid,
          '--rot-end': heart.rotEnd,
          '--peak-scale': heart.peakScale,
        } as CSSProperties;

        return (
          <span key={heart.id} className="heart-burst-item" style={style}>
            {heart.emoji}
          </span>
        );
      })}

      {/* Continuous Upward Floating Ambient Hearts */}
      {risingHearts.map((heart) => {
        const style = {
          left: `${heart.leftPercent}%`,
          fontSize: `${heart.size}px`,
          animationDelay: `${heart.delayMs}ms`,
          animationDuration: `${heart.durationMs}ms`,
          '--sway-x': heart.swayX,
          '--rot-start': heart.rotStart,
          '--rot-mid': heart.rotMid,
          '--rot-end': heart.rotEnd,
        } as CSSProperties;

        return (
          <span key={heart.id} className="heart-rise-item" style={style}>
            {heart.emoji}
          </span>
        );
      })}
    </div>
  );
});
