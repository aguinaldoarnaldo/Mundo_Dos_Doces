'use client';

import React from 'react';
import Image from 'next/image';
import { Product } from '@/types';
import { Plus, Star } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product) => void;
}

export function ProductCard({ product, onOpenDetails }: ProductCardProps) {
  const { addItem } = useCart();

  const hasRequiredOptions = product.customizationGroups?.some((g) => g.required);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasRequiredOptions) {
      onOpenDetails(product);
      return;
    }
    addItem(product, 1, []);
  };

  return (
    <article
      onClick={() => onOpenDetails(product)}
      className="group flex flex-col cursor-pointer"
    >
      {/* Clean Photo — no badges stacked on top */}
      <div className="relative aspect-[4/3] w-full bg-[#F2E9DC] rounded-lg overflow-hidden border border-[#E4D7C5]">
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized={product.image.startsWith('/api/uploads/')}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
      </div>

      {/* Info below the photo */}
      <div className="pt-2.5 sm:pt-3 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-display font-medium text-[#2B1B14] text-sm sm:text-base leading-snug group-hover:text-[#A84A28] transition-colors line-clamp-2">
            {product.name}
          </h3>

          <p className="mt-1 text-[11px] sm:text-xs text-[#6B584C] leading-snug line-clamp-1">
            {product.portion}
            {' · '}
            <span className={product.isReadyDelivery ? 'text-[#3F5A45] font-medium' : ''}>
              {product.isReadyDelivery
                ? 'Pronta entrega'
                : `Encomenda ${product.leadTimeHours || 24}h`}
            </span>
          </p>

          {product.reviewsCount > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 fill-[#A84A28] text-[#A84A28]" />
              <span className="text-[11px] font-medium text-[#2B1B14] tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-[11px] text-[#8C7A6E] tabular-nums">
                ({product.reviewsCount})
              </span>
            </div>
          )}
        </div>

        {/* Price + single clean action */}
        <div className="mt-2.5 pt-2 border-t border-[#E4D7C5] flex items-center justify-between gap-2">
          <span className="font-semibold text-sm sm:text-[15px] text-[#2B1B14] tabular-nums">
            {product.price.toLocaleString('pt-AO')}{' '}
            <span className="text-xs font-normal text-[#6B584C]">{product.currency}</span>
          </span>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={hasRequiredOptions ? `Escolher opções de ${product.name}` : `Adicionar ${product.name}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B1B14] hover:text-[#FBF6EE] bg-transparent hover:bg-[#A84A28] border border-[#2B1B14]/25 hover:border-[#A84A28] px-2.5 py-1.5 rounded-md transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">{hasRequiredOptions ? 'Opções' : 'Pedir'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
