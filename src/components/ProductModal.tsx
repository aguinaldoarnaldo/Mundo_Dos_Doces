'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Product, ProductReview, SelectedOption } from '@/types';
import {
  X,
  Plus,
  Minus,
  Check,
  Star,
  Clock,
  Zap,
  Sparkles,
  MessageSquare,
  Send,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onReviewSubmitted?: (productId: string, rating: number, reviewsCount: number) => void;
}

export function ProductModal({
  product,
  onClose,
  onReviewSubmitted,
}: ProductModalProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Reviews state
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [ratingSummary, setRatingSummary] = useState({ rating: 5, reviewsCount: 0 });
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Reset states and fetch real reviews when product changes
  useEffect(() => {
    if (!product) return;

    setQuantity(1);
    setSpecialInstructions('');
    setShowReviewForm(false);
    setAuthorName('');
    setReviewRating(5);
    setHoverRating(0);
    setReviewComment('');
    setReviewError('');
    setReviewSuccess('');
    setRatingSummary({
      rating: product.rating,
      reviewsCount: product.reviewsCount,
    });

    const initialOptions: SelectedOption[] = [];
    if (product.customizationGroups) {
      product.customizationGroups.forEach((group) => {
        if (group.required && group.options.length > 0) {
          initialOptions.push({
            groupId: group.id,
            groupTitle: group.title,
            optionId: group.options[0].id,
            optionName: group.options[0].name,
            priceDelta: group.options[0].priceDelta,
          });
        }
      });
    }
    setSelectedOptions(initialOptions);

    setLoadingReviews(true);
    fetch(`/api/products/${product.id}/reviews`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.reviews) {
          setReviews(data.reviews);
        } else {
          setReviews([]);
        }
        if (data?.summary) {
          setRatingSummary(data.summary);
        }
      })
      .catch(() => {
        setReviews([]);
      })
      .finally(() => {
        setLoadingReviews(false);
      });
  }, [product]);

  if (!product) return null;

  const handleToggleOption = (
    groupId: string,
    groupTitle: string,
    optionId: string,
    optionName: string,
    priceDelta: number,
    isRequired: boolean
  ) => {
    setSelectedOptions((prev) => {
      if (isRequired) {
        const filtered = prev.filter((o) => o.groupId !== groupId);
        return [...filtered, { groupId, groupTitle, optionId, optionName, priceDelta }];
      } else {
        const exists = prev.some((o) => o.groupId === groupId && o.optionId === optionId);
        if (exists) {
          return prev.filter((o) => !(o.groupId === groupId && o.optionId === optionId));
        } else {
          return [...prev, { groupId, groupTitle, optionId, optionName, priceDelta }];
        }
      }
    });
  };

  const isOptionSelected = (groupId: string, optionId: string) => {
    return selectedOptions.some((o) => o.groupId === groupId && o.optionId === optionId);
  };

  const extrasSum = selectedOptions.reduce((acc, curr) => acc + curr.priceDelta, 0);
  const unitPrice = product.price + extrasSum;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    addItem(product, quantity, selectedOptions, specialInstructions);
    onClose();
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (authorName.trim().length < 2) {
      setReviewError('Informe o seu nome (mínimo 2 letras).');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: authorName.trim(),
          rating: reviewRating,
          comment: reviewComment.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || 'Não foi possível enviar a sua avaliação.');
        return;
      }

      setReviews((prev) => [data.review, ...prev]);
      setRatingSummary(data.summary);
      setAuthorName('');
      setReviewComment('');
      setReviewRating(5);
      setShowReviewForm(false);
      setReviewSuccess('Obrigado! A sua avaliação foi publicada.');
      onReviewSubmitted?.(product.id, data.summary.rating, data.summary.reviewsCount);
    } catch {
      setReviewError('Erro de ligação ao servidor.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const displayedRating = hoverRating || reviewRating;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="relative bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-stone-100 flex flex-col max-h-[90vh] sm:max-h-[85vh] animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 bg-white/90 hover:bg-white text-stone-700 p-2 rounded-full backdrop-blur-md shadow-md transition-all active:scale-95"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image Header */}
        <div className="relative aspect-16/9 sm:aspect-16/9 w-full bg-stone-100 shrink-0">
          <Image
            src={product.image}
            alt={product.name}
            fill
            unoptimized={product.image.startsWith('/api/uploads/')}
            sizes="(max-width: 640px) 100vw, 512px"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-900/20 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 text-white">
            <div className="flex items-center gap-1.5 mb-1">
              {product.isReadyDelivery ? (
                <span className="inline-flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                  <Zap className="w-3 h-3" />
                  Pronta Entrega Hoje
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                  <Clock className="w-3 h-3" />
                  Sob Encomenda ({product.leadTimeHours}h)
                </span>
              )}
              <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md">
                <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                <span>
                  {ratingSummary.reviewsCount > 0
                    ? `${ratingSummary.rating.toFixed(1)} (${ratingSummary.reviewsCount})`
                    : 'Novo'}
                </span>
              </div>
            </div>
            <h2 className="font-display text-lg sm:text-2xl font-bold leading-tight">
              {product.name}
            </h2>
            <p className="text-xs text-amber-200 mt-0.5 font-medium">{product.portion}</p>
          </div>
        </div>

        {/* Modal Body / Customizations / Reviews */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
              Sobre este produto
            </h4>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {product.description}
            </p>
            {product.ingredients && (
              <p className="text-xs text-stone-500 mt-2 bg-stone-50 p-2.5 rounded-xl border border-stone-200/60 leading-normal">
                <strong className="text-stone-700">Ingredientes:</strong> {product.ingredients}
              </p>
            )}
          </div>

          {/* Customization Groups */}
          {product.customizationGroups?.map((group) => (
            <div key={group.id} className="pt-3 border-t border-stone-100">
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  {group.title}
                </h4>
                <span
                  className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    group.required
                      ? 'bg-rose-50 text-rose-600 border border-rose-200'
                      : 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {group.required ? 'Obrigatório' : 'Opcional'}
                </span>
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                {group.options.map((opt) => {
                  const selected = isOptionSelected(group.id, opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        handleToggleOption(
                          group.id,
                          group.title,
                          opt.id,
                          opt.name,
                          opt.priceDelta,
                          group.required
                        )
                      }
                      className={`w-full flex items-center justify-between p-2.5 sm:p-3 rounded-xl border text-left text-xs sm:text-sm transition-all active:scale-[0.99] ${
                        selected
                          ? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-500 text-stone-900'
                          : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 ${
                            selected
                              ? 'border-amber-600 bg-amber-600 text-white'
                              : 'border-stone-300'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="font-semibold text-xs sm:text-sm">{opt.name}</span>
                      </div>
                      {opt.priceDelta > 0 && (
                        <span className="text-xs font-bold text-amber-800 shrink-0">
                          +{opt.priceDelta.toLocaleString('pt-AO')} {product.currency}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Observations / Special Instructions */}
          <div className="pt-3 border-t border-stone-100">
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Instruções especiais ou dedicatória no cartão:
            </label>
            <textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Ex: Por favor enviar bem geladinho; dedicatória no cartão..."
              rows={2}
              className="w-full text-xs sm:text-sm p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-stone-400"
            />
          </div>

          {/* Customer Reviews Section */}
          <div className="pt-3 border-t border-stone-200/80 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-amber-600" />
                <h4 className="text-xs sm:text-sm font-bold text-stone-900">
                  Avaliações ({ratingSummary.reviewsCount})
                </h4>
                {ratingSummary.reviewsCount > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {ratingSummary.rating.toFixed(1)}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowReviewForm((prev) => !prev);
                  setReviewError('');
                  setReviewSuccess('');
                }}
                className="text-xs font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-lg transition-colors"
              >
                {showReviewForm ? 'Cancelar' : 'Avaliar'}
              </button>
            </div>

            {reviewSuccess && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
                <Check className="w-4 h-4 shrink-0" />
                <span>{reviewSuccess}</span>
              </div>
            )}

            {/* Review Form (guest — no account required) */}
            {showReviewForm && (
              <form
                onSubmit={handleSubmitReview}
                className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-2.5 text-xs"
              >
                {reviewError && (
                  <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{reviewError}</span>
                  </div>
                )}

                <div>
                  <span className="block font-bold text-stone-700 mb-1">A sua nota:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starValue) => (
                      <button
                        key={starValue}
                        type="button"
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setReviewRating(starValue)}
                        className="p-0.5 transition-transform active:scale-90"
                        aria-label={`${starValue} estrelas`}
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            starValue <= displayedRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-stone-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-1.5 text-[11px] font-bold text-stone-600">
                      {reviewRating}/5
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Seu nome *</label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Ex: Ana Paula"
                    className="w-full p-2 text-sm sm:text-xs bg-white border border-stone-200 rounded-xl outline-hidden focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Comentário (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Conte o que achou deste produto..."
                    className="w-full p-2 text-sm sm:text-xs bg-white border border-stone-200 rounded-xl outline-hidden focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full bg-stone-900 hover:bg-stone-800 text-white font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingReview ? 'A enviar...' : 'Publicar Avaliação'}</span>
                </button>
              </form>
            )}

            {/* Reviews List */}
            {loadingReviews ? (
              <p className="text-xs text-stone-400 animate-pulse">A carregar avaliações...</p>
            ) : reviews.length === 0 ? (
              <p className="text-xs text-stone-500 bg-stone-50 p-3 rounded-xl border border-stone-100 text-center">
                Ainda não há avaliações para este produto. Seja o primeiro a avaliar!
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-0.5">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-2.5 rounded-xl bg-stone-50/80 border border-stone-100 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-stone-800">{rev.authorName}</span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-stone-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {rev.comment && (
                      <p className="text-xs text-stone-600 leading-relaxed">{rev.comment}</p>
                    )}
                    <p className="text-[10px] text-stone-400">
                      {new Date(rev.createdAt).toLocaleDateString('pt-AO')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer - Fixed at bottom */}
        <div className="p-3.5 sm:p-5 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-3 shrink-0 pb-safe">
          {/* Quantity Controls */}
          <div className="flex items-center bg-white border border-stone-300 rounded-xl p-1 shadow-xs shrink-0">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="p-1.5 text-stone-600 hover:text-stone-900 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg hover:bg-stone-100 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-7 text-center font-bold text-stone-900 text-xs sm:text-sm">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="p-1.5 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add Button with calculated price */}
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white font-bold py-3 px-3.5 rounded-xl shadow-md shadow-rose-950/10 flex items-center justify-between text-xs sm:text-sm transition-all active:scale-[0.98]"
          >
            <span>Adicionar ao Pedido</span>
            <span className="font-extrabold">
              {totalPrice.toLocaleString('pt-AO')} {product.currency}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
