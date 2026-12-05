import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface CelebrationCanvasHandle {
  triggerFullCelebration: (originX?: number, originY?: number) => void;
  triggerMiniBurst: (originX: number, originY: number) => void;
  clear: () => void;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  swayPhase: number;
  swayAmp: number;
  life: number;
  maxLife: number;
}

interface GlowParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  twinklePhase: number;
  twinkleSpeed: number;
  life: number;
  maxLife: number;
}

interface RosePetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  swayPhase: number;
  swayAmp: number;
  primaryColor: string;
  highlightColor: string;
  life: number;
  maxLife: number;
}

const PINK_CONFETTI_COLORS = [
  '#F472B6', // rose pink
  '#FBCFE8', // soft blush
  '#FB7185', // warm coral rose
  '#FDA4AF', // petal pink
  '#E11D48', // crimson rose
  '#FCE7F3', // pale silk pink
  '#FDE68A', // warm champagne gold
  '#F9A8D4', // carnation pink
];

const GLOW_COLORS = [
  '255, 182, 213', // warm rose glow
  '255, 224, 189', // champagne candlelight
  '244, 114, 182', // radiant pink
  '255, 240, 245', // pearl shimmer
];

const PETAL_PALETTES = [
  { primary: '#BE123C', highlight: '#FB7185' }, // velvet crimson
  { primary: '#E11D48', highlight: '#FDA4AF' }, // romantic ruby
  { primary: '#EC4899', highlight: '#FBCFE8' }, // blush magenta
  { primary: '#F472B6', highlight: '#FCE7F3' }, // pastel garden rose
  { primary: '#9F1239', highlight: '#F43F5E' }, // deep burgundy petal
];

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export const CelebrationCanvas = forwardRef<CelebrationCanvasHandle>(function CelebrationCanvas(
  _props,
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiRef = useRef<ConfettiPiece[]>([]);
  const glowsRef = useRef<GlowParticle[]>([]);
  const petalsRef = useRef<RosePetal[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const ambientEndTimeRef = useRef<number>(0);
  const ambientAccumulatorRef = useRef<number>(0);

  const spawnConfettiBurst = (ox: number, oy: number, count: number, spreadBoost = 1) => {
    const isMobile = window.innerWidth < 640;
    const speedScale = (isMobile ? 0.78 : 1.05) * spreadBoost;

    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(180, 760) * speedScale;
      confettiRef.current.push({
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(80, 240),
        width: rand(6, 12),
        height: rand(10, 18),
        color: PINK_CONFETTI_COLORS[Math.floor(Math.random() * PINK_CONFETTI_COLORS.length)],
        rotation: rand(0, Math.PI * 2),
        rotationSpeed: rand(-6, 6),
        tiltAngle: rand(0, Math.PI * 2),
        tiltSpeed: rand(4, 10),
        swayPhase: rand(0, Math.PI * 2),
        swayAmp: rand(22, 68),
        life: 0,
        maxLife: rand(5.2, 8.2),
      });
    }
  };

  const spawnGlowBurst = (ox: number, oy: number, count: number, spreadBoost = 1) => {
    const isMobile = window.innerWidth < 640;
    const speedScale = (isMobile ? 0.72 : 1.0) * spreadBoost;

    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(70, 520) * speedScale;
      glowsRef.current.push({
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(20, 110),
        radius: rand(3.5, 11.5),
        color: GLOW_COLORS[Math.floor(Math.random() * GLOW_COLORS.length)],
        twinklePhase: rand(0, Math.PI * 2),
        twinkleSpeed: rand(3.5, 8),
        life: 0,
        maxLife: rand(5.0, 8.8),
      });
    }
  };

  const spawnPetalBurst = (ox: number, oy: number, count: number, fromTopShower = false) => {
    const w = window.innerWidth;
    const isMobile = w < 640;

    for (let i = 0; i < count; i++) {
      const palette = PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];
      if (fromTopShower) {
        petalsRef.current.push({
          x: rand(-20, w + 20),
          y: rand(-45, -10),
          vx: rand(-35, 35),
          vy: rand(42, 105),
          size: rand(isMobile ? 10 : 12, isMobile ? 18 : 24),
          rotation: rand(0, Math.PI * 2),
          rotationSpeed: rand(-2.2, 2.2),
          flipPhase: rand(0, Math.PI * 2),
          flipSpeed: rand(1.8, 4.2),
          swayPhase: rand(0, Math.PI * 2),
          swayAmp: rand(32, 80),
          primaryColor: palette.primary,
          highlightColor: palette.highlight,
          life: 0,
          maxLife: rand(6.0, 9.2),
        });
      } else {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(140, isMobile ? 460 : 680);
        petalsRef.current.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(60, 180),
          size: rand(isMobile ? 11 : 13, isMobile ? 20 : 26),
          rotation: rand(0, Math.PI * 2),
          rotationSpeed: rand(-3.5, 3.5),
          flipPhase: rand(0, Math.PI * 2),
          flipSpeed: rand(2.5, 5.2),
          swayPhase: rand(0, Math.PI * 2),
          swayAmp: rand(28, 72),
          primaryColor: palette.primary,
          highlightColor: palette.highlight,
          life: 0,
          maxLife: rand(5.6, 8.8),
        });
      }
    }
  };

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;

      const w = window.innerWidth;
      const h = window.innerHeight;

      // Continuous gentle shower of rose petals, pink confetti, and rising glowing particles for 7+ seconds
      if (now < ambientEndTimeRef.current) {
        ambientAccumulatorRef.current += dt;
        if (ambientAccumulatorRef.current >= 0.16) {
          ambientAccumulatorRef.current = 0;
          spawnPetalBurst(w / 2, -20, 2, true);
          // Soft ambient rising glowing particles across screen
          for (let i = 0; i < 3; i++) {
            glowsRef.current.push({
              x: rand(0, w),
              y: h + rand(5, 30),
              vx: rand(-18, 18),
              vy: rand(-130, -55),
              radius: rand(3, 8.5),
              color: GLOW_COLORS[Math.floor(Math.random() * GLOW_COLORS.length)],
              twinklePhase: rand(0, Math.PI * 2),
              twinkleSpeed: rand(3, 6.5),
              life: 0,
              maxLife: rand(4.5, 7.2),
            });
          }
          // Gentle top pink confetti sprinkles
          for (let i = 0; i < 2; i++) {
            confettiRef.current.push({
              x: rand(0, w),
              y: -15,
              vx: rand(-25, 25),
              vy: rand(55, 120),
              width: rand(5, 10),
              height: rand(9, 15),
              color: PINK_CONFETTI_COLORS[Math.floor(Math.random() * PINK_CONFETTI_COLORS.length)],
              rotation: rand(0, Math.PI * 2),
              rotationSpeed: rand(-4, 4),
              tiltAngle: rand(0, Math.PI * 2),
              tiltSpeed: rand(3.5, 8),
              swayPhase: rand(0, Math.PI * 2),
              swayAmp: rand(18, 52),
              life: 0,
              maxLife: rand(5.0, 7.5),
            });
          }
        }
      }

      ctx.clearRect(0, 0, w, h);

      // 1. Update & Draw Glowing Particles (additive soft luminescence)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const nextGlows: GlowParticle[] = [];
      for (const p of glowsRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;

        // Air drag on initial explosion, then buoyant upward float
        const drag = Math.pow(0.28, dt);
        p.vx *= drag;
        p.vy = p.vy * Math.pow(0.35, dt) - 28 * dt;
        p.x += p.vx * dt + Math.sin(p.life * 2.2 + p.twinklePhase) * 14 * dt;
        p.y += p.vy * dt;

        const progress = p.life / p.maxLife;
        const fadeIn = Math.min(1, p.life / 0.25);
        const fadeOut = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;
        const twinkle = 0.68 + 0.32 * Math.sin(p.life * p.twinkleSpeed + p.twinklePhase);
        const alpha = fadeIn * fadeOut * twinkle * 0.9;

        const glowRadius = p.radius * 2.8;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        grad.addColorStop(0.32, `rgba(${p.color}, ${alpha * 0.85})`);
        grad.addColorStop(1, `rgba(${p.color}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        nextGlows.push(p);
      }
      glowsRef.current = nextGlows;
      ctx.restore();

      // 2. Update & Draw Pink Confetti
      const nextConfetti: ConfettiPiece[] = [];
      for (const c of confettiRef.current) {
        c.life += dt;
        if (c.life >= c.maxLife || c.y > h + 60) continue;

        const drag = Math.pow(0.22, dt);
        c.vx *= drag;
        c.vy = c.vy * Math.pow(0.36, dt) + 135 * dt;
        // Terminal flutter speed
        if (c.vy > 155) c.vy = 155;

        c.swayPhase += dt * 3.1;
        c.x += (c.vx + Math.sin(c.swayPhase) * c.swayAmp) * dt;
        c.y += c.vy * dt;
        c.rotation += c.rotationSpeed * dt;
        c.tiltAngle += c.tiltSpeed * dt;

        const progress = c.life / c.maxLife;
        const alpha = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 0.95;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.scale(1, Math.cos(c.tiltAngle) * 0.85 + 0.15);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.roundRect(-c.width / 2, -c.height / 2, c.width, c.height, 2.5);
        ctx.fill();
        ctx.restore();

        nextConfetti.push(c);
      }
      confettiRef.current = nextConfetti;

      // 3. Update & Draw Organic Rose Petals
      const nextPetals: RosePetal[] = [];
      for (const petal of petalsRef.current) {
        petal.life += dt;
        if (petal.life >= petal.maxLife || petal.y > h + 70) continue;

        const drag = Math.pow(0.26, dt);
        petal.vx *= drag;
        petal.vy = petal.vy * Math.pow(0.42, dt) + 78 * dt;
        if (petal.vy > 115) petal.vy = 115;

        petal.swayPhase += dt * 2.1;
        petal.x += (petal.vx + Math.sin(petal.swayPhase) * petal.swayAmp) * dt;
        petal.y += petal.vy * dt;
        petal.rotation += petal.rotationSpeed * dt;
        petal.flipPhase += petal.flipSpeed * dt;

        const progress = petal.life / petal.maxLife;
        const alpha = progress > 0.74 ? Math.max(0, 1 - (progress - 0.74) / 0.26) : 0.92;
        const flipScale = 0.45 + 0.55 * Math.abs(Math.cos(petal.flipPhase));

        ctx.save();
        ctx.translate(petal.x, petal.y);
        ctx.rotate(petal.rotation);
        ctx.scale(1, flipScale);
        ctx.globalAlpha = alpha;

        const s = petal.size;
        const grad = ctx.createLinearGradient(-s * 0.5, -s * 0.6, s * 0.5, s * 0.6);
        grad.addColorStop(0, petal.highlightColor);
        grad.addColorStop(1, petal.primaryColor);
        ctx.fillStyle = grad;

        // Curved heart-lobed organic rose petal silhouette
        ctx.beginPath();
        ctx.moveTo(0, s * 0.55);
        ctx.bezierCurveTo(-s * 0.72, s * 0.2, -s * 0.78, -s * 0.55, -s * 0.14, -s * 0.56);
        ctx.quadraticCurveTo(0, -s * 0.38, s * 0.14, -s * 0.56);
        ctx.bezierCurveTo(s * 0.78, -s * 0.55, s * 0.72, s * 0.2, 0, s * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        nextPetals.push(petal);
      }
      petalsRef.current = nextPetals;

      const hasActive =
        confettiRef.current.length > 0 ||
        glowsRef.current.length > 0 ||
        petalsRef.current.length > 0 ||
        now < ambientEndTimeRef.current;

      if (hasActive) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useImperativeHandle(ref, () => ({
    triggerFullCelebration(originX?: number, originY?: number) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ox = originX ?? w / 2;
      const oy = originY ?? h / 2;
      const isMobile = w < 640;

      // Massive immediate burst from center
      spawnConfettiBurst(ox, oy, isMobile ? 110 : 160, 1.15);
      spawnGlowBurst(ox, oy, isMobile ? 75 : 105, 1.1);
      spawnPetalBurst(ox, oy, isMobile ? 42 : 62, false);
      spawnPetalBurst(ox, oy, isMobile ? 18 : 28, true);

      // Keep ambient petals, confetti, and glowing particles running for 7.5+ seconds
      ambientEndTimeRef.current = performance.now() + 7500;
      ensureLoop();
    },
    triggerMiniBurst(originX: number, originY: number) {
      spawnConfettiBurst(originX, originY, 26, 0.7);
      spawnGlowBurst(originX, originY, 22, 0.75);
      spawnPetalBurst(originX, originY, 12, false);
      ensureLoop();
    },
    clear() {
      confettiRef.current = [];
      glowsRef.current = [];
      petalsRef.current = [];
      ambientEndTimeRef.current = 0;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    },
  }));

  useEffect(() => {
    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none"
    />
  );
});
