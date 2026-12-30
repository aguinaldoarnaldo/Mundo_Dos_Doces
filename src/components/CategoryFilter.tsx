'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Cake,
  Package,
  Utensils,
  Cookie,
  Coffee,
  Zap,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { CategoryId } from '@/types';

const iconMap = {
  Sparkles,
  Cake,
  Package,
  Utensils,
  Cookie,
  Coffee,
};

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  icon: string;
  productCount?: number;
}

interface CategoryFilterProps {
  categories: CategoryItem[];
  selectedCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  readyOnly: boolean;
  onToggleReadyOnly: () => void;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  readyOnly,
  onToggleReadyOnly,
}: CategoryFilterProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => updateScrollState();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateScrollState);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollState) : null;
    resizeObserver?.observe(el);

    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScrollState);
      resizeObserver?.disconnect();
    };
  }, [categories, updateScrollState]);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(220, el.clientWidth * 0.65);
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    // Translate vertical mouse wheel into horizontal scroll when hovering the bar
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    }
  };

  const allCategories: CategoryItem[] = [
    { id: 'todos', name: 'Todos os Produtos', slug: 'todos', icon: 'Sparkles' },
    ...categories,
  ];

  return (
    <div className="py-2 sm:py-4 border-b border-stone-200/80 mb-4 sm:mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 min-w-0">
        {/* Scrollable Category Container (min-w-0 is crucial so flex child can scroll) */}
        <div className="relative flex-1 min-w-0 flex items-center">
          {/* Left Arrow Button */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label="Ver categorias anteriores"
              className="absolute left-0 z-10 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-stone-700 hover:text-amber-700 border border-stone-200 shadow-md flex items-center justify-center transition-all active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {/* Left Fade Gradient */}
          {canScrollLeft && (
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-amber-50/95 via-amber-50/60 to-transparent z-[5]" />
          )}

          {/* Scrollable Pills List */}
          <div
            ref={scrollRef}
            onWheel={handleWheel}
            className="w-full flex items-center gap-2 overflow-x-auto scroll-smooth py-1 px-1 scrollbar-none touch-pan-x"
          >
            {allCategories.map((cat) => {
              const Icon = iconMap[cat.icon as keyof typeof iconMap] || Sparkles;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id as CategoryId)}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all active:scale-95 ${
                    isSelected
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-600/25 ring-2 ring-amber-600/20'
                      : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-amber-50/60 border border-stone-200'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                      isSelected ? 'text-amber-100' : 'text-amber-600'
                    }`}
                  />
                  <span>{cat.name}</span>
                  {typeof cat.productCount === 'number' && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isSelected
                          ? 'bg-white/25 text-white'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {cat.productCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Fade Gradient */}
          {canScrollRight && (
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-amber-50/95 via-amber-50/60 to-transparent z-[5]" />
          )}

          {/* Right Arrow Button */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label="Ver mais categorias"
              className="absolute right-0 z-10 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-stone-700 hover:text-amber-700 border border-stone-200 shadow-md flex items-center justify-center transition-all active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Pill for Ready-to-Deliver items */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={onToggleReadyOnly}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap transition-all active:scale-95 ${
              readyOnly
                ? 'bg-emerald-50 text-emerald-800 border-emerald-400 ring-2 ring-emerald-500/20'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
            }`}
          >
            <Zap
              className={`w-3.5 h-3.5 ${
                readyOnly ? 'text-emerald-600 fill-emerald-600' : 'text-stone-400'
              }`}
            />
            <span>Apenas Pronta Entrega</span>
          </button>
        </div>
      </div>
    </div>
  );
}
