'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Search, X, PackageSearch } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface HeaderProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
}

export function Header({ searchTerm, onSearchChange }: HeaderProps) {
  const { totalItems, subtotal, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-[#FBF6EE]/95 backdrop-blur-xs border-b border-[#E4D7C5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-3 sm:gap-6">
          {/* Typographic Wordmark */}
          <Link href="/" className="shrink-0 group">
            <span className="font-display font-semibold text-lg sm:text-2xl text-[#2B1B14] tracking-tight leading-none whitespace-nowrap">
              Mundo dos Doces{' '}
              <span className="text-[#A84A28]">E&amp;A</span>
            </span>
          </Link>

          {/* Desktop Search */}
          <div className="flex-1 max-w-sm hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C7A6E]" />
              <input
                type="text"
                placeholder="Procurar no cardápio..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-[#E4D7C5] rounded-md text-[#2B1B14] focus:outline-hidden focus:border-[#A84A28] transition-colors placeholder:text-[#9A897D]"
              />
              {searchTerm && (
                <button
                  onClick={() => onSearchChange('')}
                  aria-label="Limpar pesquisa"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7A6E] hover:text-[#2B1B14]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link
              href="/pedido"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#2B1B14] hover:text-[#A84A28] transition-colors py-1.5 px-2 sm:px-1"
              title="Acompanhar encomenda"
            >
              <PackageSearch className="w-4 h-4 sm:hidden" />
              <span className="hidden sm:inline">Meu pedido</span>
            </Link>

            <button
              onClick={openCart}
              aria-label="Abrir sacola"
              className="relative flex items-center gap-2 bg-[#2B1B14] hover:bg-[#A84A28] text-[#FBF6EE] px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">
                {totalItems === 0
                  ? 'Sacola'
                  : `${totalItems} · ${subtotal.toLocaleString('pt-AO')} Kz`}
              </span>
              {totalItems > 0 && (
                <span className="sm:hidden text-xs font-semibold tabular-nums">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="pb-3 md:hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C7A6E]" />
            <input
              type="text"
              placeholder="Procurar bolo, pote ou salgado..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-[#E4D7C5] rounded-md text-[#2B1B14] focus:outline-hidden focus:border-[#A84A28] placeholder:text-[#9A897D]"
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange('')}
                aria-label="Limpar pesquisa"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7A6E] hover:text-[#2B1B14] p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
