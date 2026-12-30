'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CategoryId } from '@/types';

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
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    }
  };

  const allCategories: CategoryItem[] = [
    { id: 'todos', name: 'Tudo', slug: 'todos', icon: 'Sparkles' },
    ...categories,
  ];

  return (
    <div id="cardapio" className="pt-6 sm:pt-8 border-b border-[#E4D7C5] mb-6 sm:mb-8 scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 min-w-0">
        {/* Scrollable Underline Tabs */}
        <div className="relative flex-1 min-w-0 flex items-center">
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label="Ver categorias anteriores"
              className="absolute left-0 z-10 w-7 h-7 rounded-full bg-[#FBF6EE] hover:bg-[#F2E9DC] text-[#2B1B14] border border-[#E4D7C5] flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {canScrollLeft && (
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-[#FBF6EE] to-transparent z-[5]" />
          )}

          <div
            ref={scrollRef}
            onWheel={handleWheel}
            className="w-full flex items-center gap-5 sm:gap-7 overflow-x-auto scroll-smooth scrollbar-none touch-pan-x px-0.5"
          >
            {allCategories.map((cat) => {
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id as CategoryId)}
                  className={`pb-3 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isSelected
                      ? 'border-[#A84A28] text-[#2B1B14] font-semibold'
                      : 'border-transparent text-[#6B584C] hover:text-[#2B1B14]'
                  }`}
                >
                  <span>{cat.name}</span>
                  {typeof cat.productCount === 'number' && (
                    <span className="ml-1.5 text-xs text-[#9A897D] tabular-nums">
                      {cat.productCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {canScrollRight && (
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-[#FBF6EE] to-transparent z-[5]" />
          )}

          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label="Ver mais categorias"
              className="absolute right-0 z-10 w-7 h-7 rounded-full bg-[#FBF6EE] hover:bg-[#F2E9DC] text-[#2B1B14] border border-[#E4D7C5] flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Ready delivery simple toggle */}
        <button
          type="button"
          onClick={onToggleReadyOnly}
          className={`shrink-0 self-start sm:self-auto mb-2.5 sm:mb-3 text-xs font-semibold px-3 py-1.5 rounded-md border transition-colors whitespace-nowrap ${
            readyOnly
              ? 'bg-[#3F5A45] text-[#FBF6EE] border-[#3F5A45]'
              : 'bg-transparent text-[#6B584C] border-[#D7C7B3] hover:border-[#3F5A45] hover:text-[#3F5A45]'
          }`}
        >
          {readyOnly ? 'Só pronta entrega ✓' : 'Só pronta entrega'}
        </button>
      </div>
    </div>
  );
}
