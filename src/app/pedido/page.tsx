'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Search,
  Clock,
  CheckCircle2,
  ChefHat,
  PackageCheck,
  Truck,
  XCircle,
  MapPin,
  CreditCard,
  RefreshCw,
  MessageCircle,
  AlertCircle,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { Order, OrderStatus, PaymentMethod, PaymentStatus } from '@/types';
import { STORE_CONFIG, buildWhatsAppUrl } from '@/lib/storeConfig';

const STEPS: Array<{
  status: OrderStatus;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { status: 'aguardando_pagamento_inicial', label: 'Aguard. Pgto', Icon: Wallet },
  { status: 'em_producao', label: 'Em Produção', Icon: ChefHat },
  { status: 'pronto', label: 'Pronto', Icon: PackageCheck },
  { status: 'saiu_para_entrega', label: 'Em Rota', Icon: Truck },
  { status: 'entregue', label: 'Entregue', Icon: CheckCircle2 },
];

const STATUS_META: Record<OrderStatus, { label: string; badge: string }> = {
  aguardando_pagamento_inicial: {
    label: 'Aguardando pagamento inicial',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  em_producao: {
    label: 'Em produção',
    badge: 'bg-purple-100 text-purple-800 border-purple-300',
  },
  pendente: {
    label: 'Aguardando pagamento inicial',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  confirmado: {
    label: 'Em produção',
    badge: 'bg-purple-100 text-purple-800 border-purple-300',
  },
  em_preparo: {
    label: 'Em produção',
    badge: 'bg-purple-100 text-purple-800 border-purple-300',
  },
  pronto: {
    label: 'Pronto p/ Entrega / Retirada',
    badge: 'bg-teal-100 text-teal-800 border-teal-300',
  },
  saiu_para_entrega: {
    label: 'Saiu para Entrega',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  },
  entregue: {
    label: 'Entregue / Concluído',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  cancelado: {
    label: 'Cancelado',
    badge: 'bg-rose-100 text-rose-800 border-rose-300',
  },
};

const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; className: string }> = {
  pendente: { label: 'Pendente', className: 'text-amber-700 bg-amber-50 border-amber-300' },
  parcial: { label: 'Parcial (prestações)', className: 'text-blue-700 bg-blue-50 border-blue-300' },
  pago: { label: 'Totalmente pago', className: 'text-emerald-700 bg-emerald-50 border-emerald-300' },
  falhou: { label: 'Falhou', className: 'text-rose-700 bg-rose-50 border-rose-300' },
  reembolsado: { label: 'Reembolsado', className: 'text-stone-600 bg-stone-100 border-stone-300' },
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  multicaixa_express: 'Multicaixa Express',
  transferencia: 'Transferência / IBAN',
  dinheiro_entrega: 'Dinheiro',
};

function resolveStepIndex(status: OrderStatus): number {
  if (status === 'pendente') return 0;
  if (status === 'confirmado' || status === 'em_preparo') return 1;
  return STEPS.findIndex((s) => s.status === status);
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('codigo') || '';

  const [codeInput, setCodeInput] = useState(initialCode);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookupOrder = useCallback(async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) {
      setError('Digite o código do seu pedido (ex.: MDD-1234).');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(clean)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(
          res.status === 404
            ? `Nenhum pedido encontrado com o código "${clean}". Verifique e tente novamente.`
            : data.error || 'Não foi possível consultar o pedido.'
        );
        return;
      }
      setOrder(data.order);
    } catch {
      setError('Erro de ligação ao servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      void lookupOrder(initialCode);
    }
  }, [initialCode, lookupOrder]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void lookupOrder(codeInput);
  };

  const currentStepIndex = order ? resolveStepIndex(order.status) : -1;
  const paidPct =
    order && order.total > 0
      ? Math.min(100, Math.round((order.paidAmount / order.total) * 100))
      : 0;
  const payMeta = order
    ? PAYMENT_STATUS_META[order.paymentStatus] || PAYMENT_STATUS_META.pendente
    : PAYMENT_STATUS_META.pendente;

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#2B1B14] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#FBF6EE]/95 backdrop-blur-xs border-b border-[#E4D7C5]">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#2B1B14] hover:text-[#A84A28] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao cardápio</span>
          </Link>

          <span className="font-display font-semibold text-base sm:text-lg text-[#2B1B14]">
            Mundo dos Doces <span className="text-[#A84A28]">E&amp;A</span>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 sm:py-12 space-y-6">
        {/* Title & Search Card */}
        <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-5 sm:p-7 space-y-4">
          <div className="text-center space-y-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3" />
              Sem precisar criar conta
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900">
              Acompanhar a minha Encomenda
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">
              Digite o código recebido ao finalizar a compra (exemplo:{' '}
              <strong className="text-stone-700">MDD-1234</strong>) para acompanhar a produção e os pagamentos efetuados.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="Ex.: MDD-1234"
                className="w-full pl-10 pr-4 py-3 text-base sm:text-sm font-mono font-bold uppercase tracking-wider bg-stone-50 border border-stone-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-md bg-[#A84A28] hover:bg-[#8C3B1E] text-[#FBF6EE] font-semibold text-sm transition-colors disabled:opacity-50"
            >
              {loading ? 'A procurar...' : 'Consultar'}
            </button>
          </form>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Order Result */}
        {order && (
          <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
            {/* Top summary */}
            <div className="p-5 sm:p-6 bg-stone-900 text-white flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
                  Código da Encomenda
                </p>
                <p className="font-mono text-2xl font-extrabold text-amber-300 mt-0.5">
                  {order.code}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    STATUS_META[order.status]?.badge ||
                    STATUS_META.aguardando_pagamento_inicial.badge
                  }`}
                >
                  {STATUS_META[order.status]?.label || order.status}
                </span>
                <button
                  type="button"
                  onClick={() => void lookupOrder(order.code)}
                  disabled={loading}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors disabled:opacity-50"
                  title="Atualizar estado"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {/* Progress Bar */}
              {order.status === 'cancelado' ? (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-3 text-sm font-semibold">
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                  <span>Este pedido foi cancelado. Se tiver dúvidas, fale connosco no WhatsApp.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    {STEPS.map((step, idx) => {
                      const done = idx <= currentStepIndex;
                      const active = idx === currentStepIndex;
                      const Icon = step.Icon;
                      return (
                        <div
                          key={step.status}
                          className="flex flex-col items-center text-center gap-1.5"
                        >
                          <div
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                              active
                                ? 'bg-amber-600 border-amber-600 text-white shadow-md scale-105'
                                : done
                                ? 'bg-emerald-100 border-emerald-500 text-emerald-700'
                                : 'bg-stone-50 border-stone-200 text-stone-300'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span
                            className={`text-[10px] sm:text-[11px] font-bold leading-tight ${
                              done ? 'text-stone-900' : 'text-stone-400'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {(order.status === 'aguardando_pagamento_inicial' ||
                    order.status === 'pendente') && (
                    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed space-y-1.5">
                      <p>
                        <strong>Próximo passo:</strong> efetue a primeira prestação de{' '}
                        <strong>{order.initialDeposit.toLocaleString('pt-AO')} Kz</strong> e envie o comprovativo no WhatsApp da loja. Assim que confirmarmos, a sua encomenda entra automaticamente <strong>Em produção</strong>.
                      </p>
                      {STORE_CONFIG.multicaixaExpress && (
                        <p className="text-[11px]">
                          <strong>Multicaixa Express:</strong>{' '}
                          <span className="font-mono">{STORE_CONFIG.multicaixaExpress}</span>
                        </p>
                      )}
                      {STORE_CONFIG.iban && (
                        <p className="text-[11px]">
                          <strong>IBAN:</strong>{' '}
                          <span className="font-mono break-all">{STORE_CONFIG.iban}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Financial Summary / Installments */}
              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-amber-600" />
                    Resumo de Pagamento
                  </h2>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${payMeta.className}`}
                  >
                    {payMeta.label}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-white rounded-xl p-2.5 border border-stone-100">
                    <p className="text-[10px] font-semibold text-stone-500">Valor Total</p>
                    <p className="font-extrabold text-sm text-stone-900 mt-0.5">
                      {order.total.toLocaleString('pt-AO')} Kz
                    </p>
                  </div>
                  <div className="bg-white rounded-xl p-2.5 border border-emerald-100">
                    <p className="text-[10px] font-semibold text-emerald-700">Já Pago</p>
                    <p className="font-extrabold text-sm text-emerald-700 mt-0.5">
                      {order.paidAmount.toLocaleString('pt-AO')} Kz
                    </p>
                  </div>
                  <div className="bg-white rounded-xl p-2.5 border border-blue-100">
                    <p className="text-[10px] font-semibold text-blue-700">Saldo Restante</p>
                    <p className="font-extrabold text-sm text-blue-700 mt-0.5">
                      {order.remainingAmount.toLocaleString('pt-AO')} Kz
                    </p>
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      paidPct >= 100 ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${paidPct}%` }}
                  />
                </div>

                {order.payments && order.payments.length > 0 ? (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      Pagamentos Efetuados
                    </p>
                    {order.payments.map((pay) => (
                      <div
                        key={pay.id}
                        className="flex items-center justify-between gap-2 text-xs bg-white px-3 py-2 rounded-xl border border-stone-100"
                      >
                        <div>
                          <span className="font-bold text-emerald-700">
                            {pay.amount.toLocaleString('pt-AO')} Kz
                          </span>
                          <span className="text-stone-500">
                            {' '}• {PAYMENT_METHOD_LABELS[pay.method] || pay.method}
                          </span>
                          {pay.note && (
                            <p className="text-[10px] text-stone-400">{pay.note}</p>
                          )}
                        </div>
                        <span className="text-[10px] text-stone-400 shrink-0">
                          {new Date(pay.createdAt).toLocaleDateString('pt-AO')}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-stone-500">
                    Nenhum pagamento confirmado ainda. Primeira prestação sugerida:{' '}
                    <strong className="text-stone-800">
                      {order.initialDeposit.toLocaleString('pt-AO')} Kz
                    </strong>
                    .
                  </p>
                )}
              </div>

              {/* Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-stone-50 rounded-2xl p-4 border border-stone-100">
                <div className="space-y-1">
                  <p className="font-bold text-stone-800">{order.customer.customerName}</p>
                  <p className="text-stone-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      {order.customer.orderType === 'delivery'
                        ? `${order.customer.deliveryAddress} (${order.customer.deliveryNeighborhood})`
                        : 'Levantamento na Loja (Mundo dos Doces E&A)'}
                    </span>
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-stone-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      {order.customer.scheduleType === 'immediate'
                        ? 'Pronta Entrega (~45-60 min)'
                        : `Agendado: ${order.customer.scheduledDate} às ${order.customer.scheduledTime}`}
                    </span>
                  </p>
                  <p className="text-stone-600 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      Preferência:{' '}
                      {PAYMENT_METHOD_LABELS[order.customer.paymentMethod] ||
                        order.customer.paymentMethod}
                    </span>
                  </p>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Itens da Encomenda
                </h2>
                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-xl bg-stone-50/80 border border-stone-200/80 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-14 h-14 rounded-lg object-cover bg-stone-200 shrink-0 border border-stone-200"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-stone-900 leading-snug">
                            <span className="inline-block bg-[#2B1B14] text-[#FBF6EE] text-[10px] font-bold px-1.5 py-0.5 rounded mr-1.5 tabular-nums">
                              {item.quantity}x
                            </span>
                            {item.product.name}
                          </p>
                          {item.selectedOptions.length > 0 && (
                            <p className="text-[11px] text-[#A84A28] mt-0.5">
                              {item.selectedOptions.map((o) => o.optionName).join(' · ')}
                            </p>
                          )}
                          {item.specialInstructions && (
                            <p className="text-[11px] text-stone-500 italic mt-0.5">
                              &ldquo;{item.specialInstructions}&rdquo;
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="font-bold text-stone-900 shrink-0 tabular-nums">
                        {item.totalPrice.toLocaleString('pt-AO')} Kz
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* History */}
              {order.statusHistory && order.statusHistory.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-stone-100">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Histórico de Atualizações
                  </h2>
                  <div className="space-y-2">
                    {order.statusHistory.map((h) => (
                      <div key={h.id} className="flex items-start justify-between gap-2 text-xs">
                        <div>
                          <span className="font-bold text-stone-800">
                            {STATUS_META[h.toStatus]?.label || h.toStatus}
                          </span>
                          {h.note && <span className="text-stone-500"> — {h.note}</span>}
                        </div>
                        <span className="text-[11px] text-stone-400 shrink-0">
                          {new Date(h.createdAt).toLocaleString('pt-AO')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* WhatsApp Help */}
              <a
                href={buildWhatsAppUrl(
                  order.remainingAmount > 0
                    ? `Olá! Quero enviar o comprovativo / falar sobre o pagamento do pedido ${order.code} (Saldo restante: ${order.remainingAmount.toLocaleString('pt-AO')} Kz).`
                    : `Olá! Gostaria de saber mais sobre o meu pedido ${order.code}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#3F5A45] hover:bg-[#314736] text-[#FBF6EE] font-semibold py-3 px-4 rounded-md flex items-center justify-center gap-2 text-xs sm:text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {order.remainingAmount > 0
                    ? `Enviar comprovativo de ${order.code} no WhatsApp`
                    : `Falar com a loja sobre ${order.code}`}
                </span>
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-amber-50/20 flex items-center justify-center text-sm font-semibold text-stone-500">
          A carregar...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
