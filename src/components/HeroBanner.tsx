'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { PromoBanner } from '@/types';
import { buildWhatsAppUrl } from '@/lib/storeConfig';

interface HeroBannerProps {
  banners?: PromoBanner[];
  onExploreMenu: () => void;
  fallbackImage?: string;
}

export function HeroBanner({
  banners = [],
  onExploreMenu,
  fallbackImage,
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
    }, 6500);
    return () => clearInterval(timer);
  }, [count, paused]);

  const heroImage = activeBanner?.image || fallbackImage;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="py-6 sm:py-10 lg:py-14 border-b border-[#E4D7C5]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        {/* Photo column — first on mobile, right side on desktop */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="relative aspect-[4/3] sm:aspect-[5/4] w-full overflow-hidden rounded-3xl bg-[#F2E9DC] border border-[#E4D7C5]">
            {heroImage ? (
              <img
                key={activeBanner?.id || heroImage}
                src={heroImage}
                alt={activeBanner?.title || 'Bolos e doces do Mundo dos Doces E&A'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-center">
                <p className="font-display text-2xl text-[#6B584C]">
                  Mundo dos Doces E&amp;A
                </p>
              </div>
            )}

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Destaque anterior"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FBF6EE]/90 hover:bg-[#FBF6EE] text-[#2B1B14] border border-[#E4D7C5] flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Próximo destaque"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FBF6EE]/90 hover:bg-[#FBF6EE] text-[#2B1B14] border border-[#E4D7C5] flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#2B1B14]/55 px-2.5 py-1.5 rounded-full">
                  {banners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Ver destaque ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === safeIndex ? 'w-5 bg-[#FBF6EE]' : 'w-1.5 bg-[#FBF6EE]/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Text column — left on desktop, second on mobile */}
        <div className="order-2 lg:order-1 lg:col-span-6 space-y-5">
          <div className="space-y-3">
            <h1 className="font-display font-semibold text-3xl sm:text-4xl lg:text-[46px] text-[#2B1B14] leading-[1.12] tracking-tight">
              {activeBanner
                ? activeBanner.title
                : 'Bolos gelados, bolos no pote e salgados feitos todos os dias em Luanda.'}
            </h1>

            <p className="text-sm sm:text-base text-[#6B584C] leading-relaxed max-w-lg">
              {activeBanner?.subtitle
                ? activeBanner.subtitle
                : 'Encomendas para casa, aniversários e reuniões. Escolha no cardápio, reserve com a primeira prestação e acompanhe tudo pelo código do pedido.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            {activeBanner?.ctaLabel && activeBanner?.ctaUrl ? (
              /^https?:\/\//i.test(activeBanner.ctaUrl) ? (
                <a
                  href={activeBanner.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#A84A28] hover:bg-[#8C3B1E] text-[#FBF6EE] px-6 py-3 rounded-md text-sm font-semibold transition-colors"
                >
                  <span>{activeBanner.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              ) : (
                <Link
                  href={activeBanner.ctaUrl}
                  className="inline-flex items-center gap-2 bg-[#A84A28] hover:bg-[#8C3B1E] text-[#FBF6EE] px-6 py-3 rounded-md text-sm font-semibold transition-colors"
                >
                  <span>{activeBanner.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )
            ) : (
              <button
                type="button"
                onClick={onExploreMenu}
                className="inline-flex items-center gap-2 bg-[#A84A28] hover:bg-[#8C3B1E] text-[#FBF6EE] px-6 py-3 rounded-md text-sm font-semibold transition-colors"
              >
                <span>Ver o cardápio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <a
              href={buildWhatsAppUrl(
                'Olá! Gostaria de fazer uma encomenda no Mundo dos Doces E&A.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[#3F5A45] hover:text-[#2B1B14] underline underline-offset-4 transition-colors"
            >
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
