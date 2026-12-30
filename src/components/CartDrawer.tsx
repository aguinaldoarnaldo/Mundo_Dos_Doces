'use client';

import React from 'react';
import Image from 'next/image';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

export function CartDrawer({ onProceedToCheckout }: CartDrawerProps) {
  const {
    isCartOpen,
    closeCart,
    items,
    updateQuantity,
    removeItem,
    subtotal,
    initialDepositTotal,
    totalItems,
  } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-full sm:max-w-md bg-white shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-stone-900 text-base sm:text-lg">
                  Seu Carrinho
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  {totalItems} {totalItems === 1 ? 'item selecionado' : 'itens selecionados'}
                </p>
              </div>
            </div>
            <button
              onClick={closeCart}
              className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-full transition-colors active:scale-95"
              aria-label="Fechar carrinho"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 mb-4">
                  <ShoppingBag className="w-8 h-8 opacity-60" />
                </div>
                <h4 className="font-display font-bold text-stone-800 text-lg">Carrinho vazio</h4>
                <p className="text-xs text-stone-500 mt-1 max-w-xs font-normal">
                  Adicione nossos deliciosos bolos gelados, potes ou salgados finos para fazer seu pedido!
                </p>
                <button
                  onClick={closeCart}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 transition-colors active:scale-95"
                >
                  Explorar Cardápio
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-2.5 sm:gap-3 p-3 rounded-2xl border border-stone-200/80 bg-stone-50/50 hover:bg-white transition-all shadow-xs"
                >
                  <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-xl overflow-hidden bg-stone-200 shrink-0">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      unoptimized={item.product.image.startsWith('/api/uploads/')}
                      sizes="72px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-display font-bold text-stone-900 text-xs sm:text-sm line-clamp-1">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-stone-400 hover:text-rose-600 p-1 transition-colors shrink-0"
                          title="Remover"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Customization Pills */}
                      {item.selectedOptions.length > 0 && (
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {item.selectedOptions.map((opt) => (
                            <span
                              key={`${opt.groupId}-${opt.optionId}`}
                              className="text-[10px] bg-amber-100/70 text-amber-900 font-semibold px-1.5 py-0.2 rounded"
                            >
                              {opt.optionName}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Special instructions */}
                      {item.specialInstructions && (
                        <p className="text-[10px] text-stone-500 italic mt-0.5 line-clamp-1">
                          &ldquo;{item.specialInstructions}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-stone-100">
                      <span className="font-extrabold text-xs sm:text-sm text-stone-900">
                        {item.totalPrice.toLocaleString('pt-AO')} {item.product.currency}
                      </span>

                      {/* Quantity Controller */}
                      <div className="flex items-center bg-white border border-stone-200 rounded-lg p-0.5 shadow-2xs">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 text-stone-500 hover:text-stone-900 rounded hover:bg-stone-100"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 text-stone-500 hover:text-stone-900 rounded hover:bg-stone-100"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer with totals and action */}
          {items.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-stone-200 bg-stone-50/95 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-stone-500 font-medium">
                  <span>Subtotal</span>
                  <span className="font-bold text-stone-800">
                    {subtotal.toLocaleString('pt-AO')} Kz
                  </span>
                </div>
                <div className="flex items-center justify-between text-stone-500 font-medium">
                  <span>Taxa de Entrega estimada</span>
                  <span className="text-emerald-700 font-semibold">
                    Calculada no checkout
                  </span>
                </div>
                <div className="flex items-center justify-between text-stone-900 font-extrabold text-sm sm:text-base pt-2 border-t border-stone-200">
                  <span>Total do Pedido</span>
                  <span className="text-amber-800">
                    {subtotal.toLocaleString('pt-AO')} Kz
                  </span>
                </div>
                <div className="flex items-center justify-between text-emerald-700 font-bold text-xs">
                  <span>1.ª prestação p/ iniciar produção</span>
                  <span>{initialDepositTotal.toLocaleString('pt-AO')} Kz</span>
                </div>
              </div>

              <button
                onClick={() => {
                  closeCart();
                  onProceedToCheckout();
                }}
                className="w-full bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-rose-950/15 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.98]"
              >
                <span>Avançar para Finalizar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
