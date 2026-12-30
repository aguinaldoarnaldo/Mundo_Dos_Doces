'use client';

import React from 'react';
import Image from 'next/image';
import { Product } from '@/types';
import { Plus, Star, Clock, Zap } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product) => void;
}

export function ProductCard({ product, onOpenDetails }: ProductCardProps) {
  const { addItem } = useCart();

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    // If the product has required customizations, open details modal instead
    if (product.customizationGroups && product.customizationGroups.some((g) => g.required)) {
      onOpenDetails(product);
      return;
    }
    // Otherwise add directly
    addItem(product, 1, []);
  };

  const hasRequiredOptions = product.customizationGroups?.some((g) => g.required);

  return (
    <div
      onClick={() => onOpenDetails(product)}
      className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 hover:border-amber-300 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer relative"
    >
      {/* Product Image Container */}
      <div className="relative aspect-4/3 sm:aspect-4/3 w-full bg-stone-100 overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized={product.image.startsWith('/api/uploads/')}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 z-10 max-w-[85%]">
          {product.badge && (
            <span className="bg-stone-900/90 text-amber-300 text-[9px] sm:text-[11px] font-bold px-1.5 sm:px-2 py-0.5 rounded-md backdrop-blur-md shadow-xs truncate">
              {product.badge}
            </span>
          )}
          {product.isReadyDelivery ? (
            <span className="inline-flex items-center gap-0.5 sm:gap-1 bg-emerald-600/95 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-xs w-fit">
              <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              <span>Pronta Entrega</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 sm:gap-1 bg-amber-600/95 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-xs w-fit">
              <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              <span>{product.leadTimeHours}h</span>
            </span>
          )}
        </div>

        {/* Portion Pill */}
        <div className="absolute bottom-2 right-2 z-10 bg-white/95 backdrop-blur-md text-stone-700 text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-md border border-stone-200 shadow-xs max-w-[85%] truncate">
          {product.portion}
        </div>
      </div>

      {/* Body content */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Rating */}
          <div className="flex items-center gap-1 mb-1">
            <Star
              className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                product.reviewsCount > 0
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-stone-300'
              }`}
            />
            {product.reviewsCount > 0 ? (
              <>
                <span className="text-[11px] sm:text-xs font-bold text-stone-800">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-[10px] sm:text-[11px] text-stone-400">
                  ({product.reviewsCount})
                </span>
              </>
            ) : (
              <span className="text-[10px] sm:text-[11px] text-stone-400 font-medium">
                Sem avaliações
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="font-display font-bold text-stone-900 text-xs sm:text-base leading-snug group-hover:text-amber-700 transition-colors line-clamp-2">
            {product.name}
          </h3>

          {/* Description (desktop only for neat 2-col cards on mobile) */}
          <p className="mt-1 text-xs text-stone-500 line-clamp-2 leading-relaxed hidden sm:block">
            {product.description}
          </p>
        </div>

        {/* Price & Action */}
        <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-stone-100 flex items-center justify-between gap-1">
          <div>
          
            <span className="text-[9px] sm:text-[10px] text-stone-400 block leading-tight font-medium">
              A partir de
            </span>
            <span className="font-extrabold text-xs sm:text-base text-stone-900 tracking-tight">
              {product.price.toLocaleString('pt-AO')}{' '}
              <span className="text-[10px] sm:text-xs font-bold text-amber-700">
                {product.currency}
              </span>
            </span>
          </div>

          <button
            onClick={handleQuickAdd}
            className="flex items-center justify-center gap-1 bg-amber-50 hover:bg-amber-600 text-amber-800 hover:text-white px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all border border-amber-200 hover:border-amber-600 active:scale-95 shrink-0"
            title={hasRequiredOptions ? 'Personalizar opções' : 'Adicionar ao pedido'}
          >
            <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span className="hidden xs:inline">{hasRequiredOptions ? 'Opções' : 'Pedir'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
