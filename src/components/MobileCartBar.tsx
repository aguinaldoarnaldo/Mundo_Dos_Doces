'use client';

import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export function MobileCartBar() {
  const { totalItems, subtotal, openCart, isCartOpen } = useCart();

  if (totalItems === 0 || isCartOpen) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-30 sm:hidden">
      <button
        onClick={openCart}
        className="w-full bg-[#2B1B14] text-[#FBF6EE] px-4 py-3 rounded-lg shadow-lg flex items-center justify-between border border-[#3E2A21]"
      >
        <div className="flex items-center gap-3">
          <ShoppingBag className="w-5 h-5 text-[#E8C7A8]" />
          <div className="text-left">
            <p className="text-[11px] text-[#D7C7B3] leading-tight">
              {totalItems} {totalItems === 1 ? 'item na sacola' : 'itens na sacola'}
            </p>
            <p className="text-sm font-semibold tabular-nums leading-tight">
              {subtotal.toLocaleString('pt-AO')} Kz
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FBF6EE]">
          <span>Ver sacola</span>
          <ArrowRight className="w-4 h-4" />
        </span>
      </button>
    </div>
  );
}
