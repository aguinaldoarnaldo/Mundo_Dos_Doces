'use client';

import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export function MobileCartBar() {
  const { totalItems, subtotal, openCart, isCartOpen } = useCart();

  if (totalItems === 0 || isCartOpen) return null;

  return (
    <div className="fixed bottom-4 left-3.5 right-3.5 z-30 sm:hidden animate-in slide-in-from-bottom-4 duration-200">
      <button
        onClick={openCart}
        className="w-full bg-stone-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-xl shadow-stone-900/30 flex items-center justify-between border border-white/10 active:scale-[0.98] transition-all"
      >
        <div className="flex items-center gap-3">
          <div className="relative bg-gradient-to-tr from-amber-500 to-rose-500 p-2 rounded-xl text-white shadow-xs">
            <ShoppingBag className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 bg-white text-rose-600 font-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
              {totalItems}
            </span>
          </div>
          <div className="text-left">
            <p className="text-[11px] text-stone-300 font-medium">Ver Sacola</p>
            <p className="text-sm font-extrabold text-white">
              {subtotal.toLocaleString('pt-AO')} <span className="text-xs text-amber-300">Kz</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl text-xs font-bold text-amber-200">
          <span>Avançar</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </button>
    </div>
  );
}

