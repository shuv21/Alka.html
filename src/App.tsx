/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MouseEvent, useRef, useState } from 'react';
import { RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CelebrationCanvas, CelebrationCanvasHandle } from './components/CelebrationCanvas';
import { HeartExplosionHandle, HeartExplosionLayer } from './components/HeartExplosionLayer';
import { romanticAudio } from './lib/romanticAudio';

const HERO_ROSES_IMAGE = '/src/assets/images/romantic_blush_roses_1796486296124.jpg';

const PLAYFUL_NO_PROMPTS = [
  'Not yet',
  'Are you sure?',
  'Think again, Alka',
  'My heart says YES',
  'Pretty please?',
];

export default function App() {
  const [saidYes, setSaidYes] = useState(false);
  const [muted, setMuted] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [noClicks, setNoClicks] = useState(0);
  const [noOffset, setNoOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [celebrationKey, setCelebrationKey] = useState(0);

  const canvasRef = useRef<CelebrationCanvasHandle>(null);
  const heartsRef = useRef<HeartExplosionHandle>(null);

  const handleToggleMute = (e: MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !muted;
    setMuted(nextMuted);
    romanticAudio.setMuted(nextMuted);
  };

  const launchMassiveCelebration = () => {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    // 1. Trigger 100 floating emoji hearts bursting from the center across the entire screen
    heartsRef.current?.triggerMassiveExplosion(50, 50);

    // 2. Trigger pink confetti, glowing particles, and rose petals on high-DPI canvas
    canvasRef.current?.triggerFullCelebration(centerX, centerY);

    // 3. Play soft romantic celebration sound immediately inside user click gesture
    romanticAudio.playCelebrationSound();
  };

  const handleYesClick = () => {
    setSaidYes(true);
    setCelebrationKey((k) => k + 1);
    launchMassiveCelebration();
  };

  const handleCelebrateAgain = (e: MouseEvent) => {
    e.stopPropagation();
    launchMassiveCelebration();
  };

  const handleReplayProposal = (e: MouseEvent) => {
    e.stopPropagation();
    heartsRef.current?.clear();
    canvasRef.current?.clear();
    setSaidYes(false);
    setNoClicks(0);
    setNoOffset({ x: 0, y: 0 });
  };

  const handlePlayfulNo = () => {
    setNoClicks((prev) => prev + 1);
    const isMobile = window.innerWidth < 640;
    const maxX = isMobile ? 48 : 88;
    const maxY = isMobile ? 22 : 34;
    const nextX = (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * maxX);
    const nextY = (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * maxY);
    setNoOffset({ x: Math.round(nextX), y: Math.round(nextY) });
  };

  const handleCelebrationBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!saidYes) return;
    // Let Alka tap anywhere during celebration to release extra hearts & glowing particles
    heartsRef.current?.triggerTapBurst(e.clientX, e.clientY);
    canvasRef.current?.triggerMiniBurst(e.clientX, e.clientY);
    romanticAudio.playTapSparkle();
  };

  const noLabel = PLAYFUL_NO_PROMPTS[Math.min(noClicks, PLAYFUL_NO_PROMPTS.length - 1)];

  return (
    <div
      onClick={handleCelebrationBackdropClick}
      className={`relative min-h-[100dvh] w-full overflow-hidden transition-colors duration-1000 ease-out select-none ${
        saidYes
          ? 'bg-[#1D0710] text-[#FFF5F7]'
          : 'bg-[#FAF4F4] text-[#2B141A]'
      }`}
    >
      {/* Ambient Atmospheric Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000"
        style={{
          background: saidYes
            ? 'radial-gradient(circle at 50% 42%, rgba(190, 24, 93, 0.42) 0%, rgba(136, 19, 55, 0.24) 38%, rgba(29, 7, 16, 0.96) 80%)'
            : 'radial-gradient(circle at 18% 15%, rgba(251, 207, 232, 0.45) 0%, transparent 48%), radial-gradient(circle at 84% 85%, rgba(253, 164, 175, 0.26) 0%, transparent 50%)',
        }}
      />

      {/* Full-Screen 60fps Pink Confetti, Glowing Particles & Rose Petals Canvas */}
      <CelebrationCanvas ref={canvasRef} />

      {/* Full-Screen 100+ Animated Floating Emoji Hearts & Shockwave Layer */}
      <HeartExplosionLayer ref={heartsRef} />

      {/* Minimal Top Bar — Audio Control Only (No Clutter, <= 15% Mobile Height) */}
      <header className="relative z-40 mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-4 sm:px-8 sm:pt-6">
        <span
          className={`font-display text-lg font-semibold tracking-wide transition-colors duration-700 ${
            saidYes ? 'text-rose-200/90' : 'text-[#5A2433]'
          }`}
        >
          Alka &amp; Lavish
        </span>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? 'Unmute romantic sound' : 'Mute romantic sound'}
          className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full px-3.5 text-xs font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 active:scale-95 ${
            saidYes
              ? 'bg-white/10 text-rose-100 hover:bg-white/15'
              : 'bg-[#5A2433]/8 text-[#5A2433] hover:bg-[#5A2433]/14'
          }`}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span className="hidden sm:inline whitespace-nowrap">
            {muted ? 'Sound Off' : 'Sound On'}
          </span>
        </button>
      </header>

      {/* Main Content Stage */}
      <main className="relative z-40 mx-auto flex min-h-[calc(100dvh-76px)] w-full max-w-6xl items-center justify-center px-5 py-6 sm:px-8 sm:py-10">
        {!saidYes ? (
          /* ================================================================
             PROPOSAL STAGE — Editorial 2-Column Spread (Desktop) / Thumb-Ready (Mobile)
             ================================================================ */
          <section className="grid w-full max-w-5xl grid-cols-1 items-stretch overflow-hidden rounded-3xl bg-white shadow-[0_24px_70px_-22px_rgba(90,36,51,0.18)] lg:grid-cols-12">
            {/* Left / Top: Romantic Fine-Art Roses Photograph */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#2E1018] lg:col-span-6 lg:aspect-auto lg:min-h-[520px]">
              {!imageError ? (
                <img
                  src={HERO_ROSES_IMAGE}
                  alt="Blush pink and velvet crimson garden roses beside a wax-sealed love letter in warm candlelight"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-700"
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center p-8 text-center"
                  style={{
                    background:
                      'radial-gradient(circle at 40% 35%, #7F1D3A 0%, #3E0F1D 65%, #230710 100%)',
                  }}
                >
                  <span className="font-display text-3xl italic text-rose-100/90">
                    For Alka, with all my heart
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#240B14]/45 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#240B14]/10"
              />
            </div>

            {/* Right / Bottom: Intimate Letter & Interactive YES ❤️ Action */}
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-12">
              <div className="space-y-6">
                {/* Clean unboxed editorial metadata (Zero-Pill Discipline) */}
                <p className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#8E4B5D]">
                  <span>For Alka</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>From Lavish</span>
                </p>

                <h1
                  className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-[#2B141A] sm:text-5xl lg:text-[3.25rem]"
                  style={{ textWrap: 'balance' }}
                >
                  Alka, will you be mine forever?
                </h1>

                <div className="space-y-4 text-[15px] leading-relaxed text-[#5B3B44] sm:text-base">
                  <p>
                    Every smile you share, every quiet evening, and every dream ahead feels warmer
                    simply because you are in my world.
                  </p>
                  <p>
                    There is no one else I want to laugh with, grow with, and hold close through
                    every tomorrow.
                  </p>
                </div>
              </div>

              {/* Action Controls — Placed Comfortably in Mobile Thumb Zone */}
              <div className="mt-8 border-t border-[#F0DFE2] pt-7">
                <div className="flex flex-col items-stretch gap-3.5 sm:flex-row sm:items-center">
                  {/* Primary YES ❤️ Button */}
                  <div className="relative flex-1 sm:flex-initial">
                    <span
                      aria-hidden="true"
                      className="yes-button-halo pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 blur-md"
                    />
                    <button
                      type="button"
                      onClick={handleYesClick}
                      className="relative flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#BE123C] via-[#E11D48] to-[#DB2777] px-10 py-3.5 text-lg font-semibold tracking-wide text-white shadow-[0_14px_32px_-8px_rgba(225,29,72,0.55)] transition-transform duration-200 hover:scale-[1.03] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-500 active:scale-[0.97] whitespace-nowrap"
                    >
                      <span>YES ❤️</span>
                    </button>
                  </div>

                  {/* Playful Secondary Option */}
                  <button
                    type="button"
                    onClick={handlePlayfulNo}
                    onMouseEnter={() => {
                      if (window.matchMedia('(pointer: fine)').matches) {
                        handlePlayfulNo();
                      }
                    }}
                    style={{
                      transform: `translate3d(${noOffset.x}px, ${noOffset.y}px, 0)`,
                    }}
                    className="flex min-h-[52px] cursor-pointer items-center justify-center rounded-2xl border border-[#E7CFD4] bg-[#FCF7F8] px-6 py-3 text-sm font-medium text-[#7A4B57] transition-transform duration-300 ease-out hover:border-[#D7B2BB] hover:text-[#5A2433] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 whitespace-nowrap"
                  >
                    {noLabel}
                  </button>
                </div>

                {noClicks > 0 && (
                  <p className="mt-4 text-xs font-medium text-[#A14D63]">
                    Only one answer unlocks the surprise waiting for you, Alka.
                  </p>
                )}
              </div>
            </div>
          </section>
        ) : (
          /* ================================================================
             CELEBRATION STAGE — Glowing Text, Dedication & Replay Controls
             ================================================================ */
          <section
            key={celebrationKey}
            className="relative z-40 mx-auto flex w-full max-w-3xl flex-col items-center px-4 text-center"
          >
            {/* Soft Luminous Rose Backdrop Halo Behind Text for Crisp Contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -inset-y-12 -z-10 rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(225, 29, 72, 0.34) 0%, rgba(244, 114, 182, 0.14) 50%, transparent 75%)',
              }}
            />

            {/* Main Glowing Headline */}
            <h1
              className="celebration-reveal glowing-celebration-heading font-display text-5xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl md:text-7xl"
              style={{ textWrap: 'balance' }}
            >
              She Said YES! ❤️🥹
            </h1>

            {/* Subtle Decorative Hairline Divider */}
            <div
              aria-hidden="true"
              className="celebration-reveal-delay-1 my-7 h-px w-28 bg-gradient-to-r from-transparent via-rose-300/75 to-transparent"
            />

            {/* Heartfelt Message Lines */}
            <div className="celebration-reveal-delay-1 space-y-4">
              <p
                className="font-display text-2xl font-medium leading-snug text-rose-100 sm:text-3xl md:text-4xl"
                style={{
                  textWrap: 'balance',
                  textShadow: '0 2px 22px rgba(244, 114, 182, 0.38)',
                }}
              >
                You just made me the happiest person, Alka!
              </p>

              <p
                className="celebration-reveal-delay-2 font-display text-2xl italic font-semibold tracking-wide text-rose-200 sm:text-3xl"
                style={{
                  textShadow: '0 0 24px rgba(251, 113, 133, 0.55)',
                }}
              >
                Forever Yours, Lavish ❤️
              </p>
            </div>

            {/* Interactive Celebration Actions */}
            <div className="celebration-reveal-delay-3 mt-11 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleCelebrateAgain}
                className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500 px-7 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_-6px_rgba(244,63,94,0.65)] transition-transform duration-200 hover:scale-[1.03] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 active:scale-95 whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Burst More Hearts</span>
              </button>

              <button
                type="button"
                onClick={handleReplayProposal}
                className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full border border-rose-200/25 bg-white/8 px-6 py-3 text-sm font-medium text-rose-100 backdrop-blur-sm transition-colors duration-200 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 active:scale-95 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span>Replay Moment</span>
              </button>
            </div>

            <p className="celebration-reveal-delay-3 mt-6 text-xs tracking-wide text-rose-200/65">
              Tap anywhere on the screen to release more floating hearts
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
