'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  CalendarHeart,
  Clock,
  Handshake,
  ArrowRight,
} from 'lucide-react';
import { BannerTheme, BannerType, PromoBanner } from '@/types';

const TYPE_META: Record<
  BannerType,
  { defaultBadge: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  combo: { defaultBadge: 'Combo da Semana', Icon: Sparkles },
  data_especial: { defaultBadge: 'Data Especial', Icon: CalendarHeart },
  agenda: { defaultBadge: 'Agenda Aberta', Icon: Clock },
  parceria: { defaultBadge: 'Parceria Local', Icon: Handshake },
};

const THEME_STYLES: Record<
  BannerTheme,
  { bg: string; badge: string; button: string; subtitle: string }
> = {
  amber: {
    bg: 'from-amber-900 via-amber-800 to-stone-900',
    badge: 'bg-amber-400/20 text-amber-200 border-amber-300/30',
    button: 'bg-amber-400 hover:bg-amber-300 text-stone-950',
    subtitle: 'text-amber-100/90',
  },
  rose: {
    bg: 'from-rose-900 via-rose-800 to-stone-900',
    badge: 'bg-rose-400/20 text-rose-100 border-rose-300/30',
    button: 'bg-rose-400 hover:bg-rose-300 text-stone-950',
    subtitle: 'text-rose-100/90',
  },
  emerald: {
    bg: 'from-emerald-900 via-teal-800 to-stone-900',
    badge: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/30',
    button: 'bg-emerald-400 hover:bg-emerald-300 text-stone-950',
    subtitle: 'text-emerald-100/90',
  },
  stone: {
    bg: 'from-stone-900 via-stone-800 to-amber-950',
    badge: 'bg-white/15 text-amber-200 border-white/20',
    button: 'bg-white hover:bg-amber-100 text-stone-900',
    subtitle: 'text-stone-300',
  },
};

interface PromoBannersProps {
  banners: PromoBanner[];
}

export function PromoBanners({ banners }: PromoBannersProps) {
  if (!banners || banners.length === 0) return null;

  const isSingle = banners.length === 1;

  return (
    <section aria-label="Destaques e Promoções" className="mb-5 sm:mb-7">
      <div
        className={
          isSingle
            ? 'grid grid-cols-1 gap-3'
            : 'grid grid-flow-col auto-cols-[88%] sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-2 sm:pb-0 scrollbar-none -mx-3.5 px-3.5 sm:mx-0 sm:px-0'
        }
      >
        {banners.map((banner) => {
          const typeMeta = TYPE_META[banner.type] || TYPE_META.combo;
          const theme = THEME_STYLES[banner.theme] || THEME_STYLES.amber;
          const Icon = typeMeta.Icon;
          const badgeText = banner.badge || typeMeta.defaultBadge;

          const ctaUrl = banner.ctaUrl?.trim();
          const isExternal = ctaUrl ? /^https?:\/\//i.test(ctaUrl) : false;

          const content = (
            <div
              className={`relative h-full min-h-[140px] sm:min-h-[164px] rounded-2xl overflow-hidden bg-gradient-to-br ${theme.bg} text-white shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between p-4 sm:p-5 snap-start group`}
            >
              {banner.image && (
                <>
                  <img
                    src={banner.image}
                    alt={banner.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/65 to-stone-950/35" />
                </>
              )}

              <div className="relative z-10 space-y-1.5 max-w-xl">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold border backdrop-blur-xs ${theme.badge}`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{badgeText}</span>
                </span>
                <h3 className="font-display text-base sm:text-lg font-extrabold leading-snug text-white">
                  {banner.title}
                </h3>
                {banner.subtitle && (
                  <p className={`text-xs leading-relaxed line-clamp-2 ${theme.subtitle}`}>
                    {banner.subtitle}
                  </p>
                )}
              </div>

              {banner.ctaLabel && ctaUrl && (
                <div className="relative z-10 pt-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-transform group-hover:translate-x-0.5 ${theme.button}`}
                  >
                    <span>{banner.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              )}
            </div>
          );

          if (!ctaUrl) {
            return <div key={banner.id}>{content}</div>;
          }

          if (isExternal) {
            return (
              <a
                key={banner.id}
                href={ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                {content}
              </a>
            );
          }

          return (
            <Link key={banner.id} href={ctaUrl} className="block">
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
