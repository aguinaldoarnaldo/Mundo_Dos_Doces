'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Snowflake,
  Clock,
  ShieldCheck,
  HeartHandshake,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
  CalendarHeart,
  Handshake,
} from 'lucide-react';
import { BannerTheme, BannerType, PromoBanner } from '@/types';

const THEME_BG: Record<BannerTheme, string> = {
  amber: 'from-amber-950 via-stone-900 to-stone-900',
  rose: 'from-rose-950 via-stone-900 to-stone-900',
  emerald: 'from-emerald-950 via-stone-900 to-stone-900',
  stone: 'from-stone-900 via-stone-800 to-amber-950',
};

const TYPE_META: Record<
  BannerType,
  { defaultBadge: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  combo: { defaultBadge: 'Combo da Semana', Icon: Sparkles },
  data_especial: { defaultBadge: 'Data Especial', Icon: CalendarHeart },
  agenda: { defaultBadge: 'Agenda Aberta', Icon: Clock },
  parceria: { defaultBadge: 'Parceria Local', Icon: Handshake },
};

interface HeroBannerProps {
  banners?: PromoBanner[];
  onSelectCategory: (catId: string) => void;
  onFilterReadyOnly: () => void;
  isReadyOnly: boolean;
}

export function HeroBanner({
  banners = [],
  onSelectCategory,
  onFilterReadyOnly,
  isReadyOnly,
}: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = banners.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeBanner = count > 0 ? banners[safeIndex] : null;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6000);
    return () => clearInterval(timer);
  }, [count, paused]);

  const bgGradient = activeBanner
    ? THEME_BG[activeBanner.theme] || THEME_BG.stone
    : THEME_BG.stone;

  const bannerMeta = activeBanner
    ? TYPE_META[activeBanner.type] || TYPE_META.combo
    : null;
  const BannerIcon = bannerMeta?.Icon;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br ${bgGradient} text-white shadow-xl my-4 sm:my-6 transition-colors duration-500`}
    >
      {/* Active Banner Background Image */}
      {activeBanner?.image && (
        <img
          key={activeBanner.id}
          src={activeBanner.image}
          alt={activeBanner.title}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
        />
      )}

      {/* Readability overlay */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          activeBanner?.image
            ? 'bg-gradient-to-r from-stone-950/88 via-stone-950/72 to-stone-950/45'
            : ''
        }`}
      />

      {/* Ambient lighting effects (shown when there's no background photo) */}
      {!activeBanner?.image && (
        <>
          <div className="absolute top-0 right-0 w-72 sm:w-96 h-72 sm:h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-60 sm:w-80 h-60 sm:h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        </>
      )}

      {/* Carousel arrows when multiple banners */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Banner anterior"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 text-white border border-white/15 backdrop-blur-xs items-center justify-center transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Próximo banner"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 text-white border border-white/15 backdrop-blur-xs items-center justify-center transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      <div className="relative z-10 px-4 py-7 sm:px-10 sm:py-14 max-w-4xl">
        {/* Top pill: shows active promo banner badge if present, otherwise default */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs text-amber-200 mb-3 sm:mb-4 font-medium">
          {activeBanner && BannerIcon ? (
            <>
              <BannerIcon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{activeBanner.badge || bannerMeta?.defaultBadge}</span>
            </>
          ) : (
            <>
              <Snowflake
                className="w-3.5 h-3.5 text-cyan-300 animate-spin"
                style={{ animationDuration: '6s' }}
              />
              <span>Bolos Geladinhos &amp; Molhadinhos de Verdade</span>
            </>
          )}
        </div>

        {/* Main Hero Headline */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Momentos doces e salgados com o{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-300 to-amber-200">
            Mundo dos Doces E&amp;A
          </span>{' '}
          🎂🍰🍨
        </h1>

        <p className="mt-2.5 sm:mt-4 text-stone-200 text-xs sm:text-base leading-relaxed max-w-2xl font-normal">
          Bolos gelados tradicionais embrulhados, bolos de pote aveludados, salgados quentinhos para confraternizações e doces artesanais preparados com muito carinho.
        </p>

        {/* Active Banner Highlight Strip (integrated right inside the hero) */}
        {activeBanner && (
          <div className="mt-4 inline-flex flex-wrap items-center gap-2 sm:gap-3 bg-white/12 backdrop-blur-md border border-white/20 rounded-2xl px-3.5 py-2.5 max-w-2xl">
            <div className="min-w-0">
              <p className="font-display font-bold text-xs sm:text-sm text-white leading-snug">
                {activeBanner.title}
              </p>
              {activeBanner.subtitle && (
                <p className="text-[11px] sm:text-xs text-stone-200/90 leading-snug">
                  {activeBanner.subtitle}
                </p>
              )}
            </div>
            {activeBanner.ctaLabel && activeBanner.ctaUrl && (
              /^https?:\/\//i.test(activeBanner.ctaUrl) ? (
                <a
                  href={activeBanner.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-[11px] sm:text-xs shrink-0 transition-colors"
                >
                  <span>{activeBanner.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                <Link
                  href={activeBanner.ctaUrl}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-[11px] sm:text-xs shrink-0 transition-colors"
                >
                  <span>{activeBanner.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={() => onSelectCategory('bolos-gelados')}
            className="flex-1 sm:flex-initial text-center px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 font-bold text-white shadow-lg shadow-rose-950/20 text-xs sm:text-sm transition-all active:scale-95"
          >
            Ver Bolos Gelados 🍰
          </button>

          <button
            onClick={onFilterReadyOnly}
            className={`flex-1 sm:flex-initial text-center px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl font-semibold text-xs sm:text-sm transition-all border active:scale-95 ${
              isReadyOnly
                ? 'bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-900/20'
                : 'bg-white/10 hover:bg-white/15 text-white border-white/20 backdrop-blur-xs'
            }`}
          >
            {isReadyOnly ? '✓ Mostrando Pronta Entrega' : '⚡ Pronta Entrega Hoje'}
          </button>
        </div>

        {/* Feature Badges */}
        <div className="mt-6 sm:mt-10 grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4 pt-4 sm:pt-6 border-t border-white/15 text-[11px] sm:text-xs text-stone-200">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Entrega expressa ou agendada</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>Ingredientes frescos &amp; nobres</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 col-span-2 sm:col-span-1">
            <HeartHandshake className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>100% Feito artesanalmente</span>
          </div>
        </div>
      </div>

      {/* Dots indicator for multiple banners */}
      {count > 1 && (
        <div className="relative z-20 flex items-center justify-center gap-1.5 pb-4">
          {banners.map((b, idx) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Ver banner ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === safeIndex
                  ? 'w-6 bg-amber-300'
                  : 'w-1.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
