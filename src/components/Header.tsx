'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Search, Sparkles, MapPin, X, PackageSearch } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface HeaderProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
}

export function Header({ searchTerm, onSearchChange }: HeaderProps) {
  const { totalItems, subtotal, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-amber-100/80 shadow-xs transition-all">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-amber-600 via-rose-500 to-amber-700 text-white text-[11px] sm:text-xs font-medium py-1.5 px-3 text-center flex items-center justify-center gap-1.5 leading-tight">
        <Sparkles className="w-3 h-3 text-amber-200 shrink-0" />
        <span className="truncate">Produção diária: Bolos geladinhos & salgados quentinhos para entrega hoje!</span>
      </div>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-400 flex items-center justify-center text-white shadow-md shadow-rose-200">
              <span className="font-display font-black text-sm sm:text-base tracking-tight">MD</span>
            </div>
            <div>
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="font-display font-extrabold text-base sm:text-xl text-stone-900 tracking-tight leading-none whitespace-nowrap">
                  Mundo dos Doces
                </span>
                <span className="text-[9px] sm:text-[10px] tracking-wider uppercase font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-full border border-rose-200">
                  E&amp;A
                </span>
              </div>
              <p className="text-[11px] text-stone-500 hidden sm:block font-medium">
                Bolos Gelados, Potes &amp; Salgados
              </p>
            </div>
          </div>

          {/* Desktop Search bar */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                placeholder="Buscar bolo de coco, pote de ninho, coxinhas..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-9 py-2 text-sm bg-stone-50 border border-stone-200 rounded-full focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-stone-400"
              />
              {searchTerm && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Quick info & actions */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Delivery address hint */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-stone-600 bg-amber-50/80 px-3 py-1.5 rounded-full border border-amber-200/60 font-medium">
              <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Entregas rápidas em Luanda</span>
            </div>

            {/* Track Order link (public for customers without account) */}
            <Link
              href="/pedido"
              className="flex items-center justify-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-amber-800 bg-stone-100 hover:bg-amber-50 p-2 sm:px-3 sm:py-2 rounded-xl transition-colors border border-stone-200 hover:border-amber-200 active:scale-95"
              title="Acompanhar Pedido"
            >
              <PackageSearch className="w-4 h-4 text-amber-600" />
              <span className="hidden sm:inline">Meu Pedido</span>
            </Link>

            {/* Cart Trigger */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white p-2.5 sm:px-3.5 sm:py-2.5 rounded-xl font-medium shadow-md shadow-rose-950/10 transition-all active:scale-95"
              aria-label="Abrir carrinho"
            >
              <ShoppingBag className="w-5 h-5" />
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-[10px] leading-tight text-amber-100 font-medium">
                  {totalItems === 0 ? 'Carrinho' : `${totalItems} ${totalItems === 1 ? 'item' : 'itens'}`}
                </span>
                {totalItems > 0 && (
                  <span className="text-xs font-bold leading-tight">
                    {subtotal.toLocaleString('pt-AO')} Kz
                  </span>
                )}
              </div>
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 sm:hidden bg-rose-600 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="pb-2.5 pt-0.5 md:hidden">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              placeholder="Buscar bolo, pote, salgado..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-sm bg-stone-100/80 border border-stone-200/80 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-stone-400"
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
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
