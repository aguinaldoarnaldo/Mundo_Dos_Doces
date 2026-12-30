'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Order } from '@/types';
import { STORE_CONFIG, buildWhatsAppUrl } from '@/lib/storeConfig';
import {
  CheckCircle2,
  MessageCircle,
  Clock,
  MapPin,
  CreditCard,
  Sparkles,
  X,
  Copy,
  Check,
  PackageSearch,
} from 'lucide-react';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
}

export function OrderSuccessModal({ order, onClose }: OrderSuccessModalProps) {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(order.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  // Format order text for WhatsApp
  const generateWhatsAppMessage = () => {
    const itemsList = order.items
      .map(
        (i) =>
          `• ${i.quantity}x ${i.product.name} (${i.totalPrice.toLocaleString('pt-AO')} Kz)${
            i.selectedOptions.length > 0
              ? ' [' + i.selectedOptions.map((o) => o.optionName).join(', ') + ']'
              : ''
          }${i.specialInstructions ? ' (Obs: ' + i.specialInstructions + ')' : ''}`
      )
      .join('\n');

    const text =
      `🎂🍰🍨 *NOVO PEDIDO MUNDO DOS DOCES E&A - ${order.code}*\n\n` +
      `*Cliente:* ${order.customer.customerName}\n` +
      `*Telefone:* ${order.customer.phone}\n` +
      `*Tipo:* ${order.customer.orderType === 'delivery' ? 'Entrega ao Domicílio' : 'Levantamento na Loja'}\n` +
      (order.customer.orderType === 'delivery'
        ? `*Endereço:* ${order.customer.deliveryAddress} (${order.customer.deliveryNeighborhood})\n`
        : '') +
      `*Horário:* ${
        order.customer.scheduleType === 'immediate'
          ? 'Pronta Entrega Imediata (~45-60 min)'
          : `Agendado para ${order.customer.scheduledDate} às ${order.customer.scheduledTime}`
      }\n` +
      `*Pagamento:* ${order.customer.paymentMethod}\n\n` +
      `*ITENS DO PEDIDO:*\n${itemsList}\n\n` +
      `*Subtotal:* ${order.subtotal.toLocaleString('pt-AO')} Kz\n` +
      `*Taxa de Entrega:* ${order.deliveryFee.toLocaleString('pt-AO')} Kz\n` +
      `*TOTAL:* ${order.total.toLocaleString('pt-AO')} Kz\n\n` +
      (order.customer.notes ? `*Obs Geral:* ${order.customer.notes}\n\n` : '') +
      `Obrigado por escolher o Mundo dos Doces E&A! 🎂🍰🍨`;

    return text;
  };

  const whatsappUrl = buildWhatsAppUrl(generateWhatsAppMessage());

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="relative bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-stone-100 p-5 sm:p-8 animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 active:scale-95"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Success Icon */}
        <div className="text-center">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2.5 sm:mb-3 shadow-md shadow-emerald-200">
            <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 mb-1">
            <Sparkles className="w-3 h-3" />
            Pedido Registado com Sucesso!
          </span>

          <div className="flex items-center justify-center gap-2 mt-1">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-900">
              Código: <span className="font-mono text-rose-600">{order.code}</span>
            </h3>
            <button
              type="button"
              onClick={() => void handleCopyCode()}
              className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors"
              title="Copiar código"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            A sua encomenda está em <strong>Aguardando pagamento inicial</strong>. Para iniciar a produção, efetue a primeira prestação de{' '}
            <strong className="text-amber-800">
              {order.initialDeposit.toLocaleString('pt-AO')} Kz
            </strong>{' '}
            e envie o comprovativo no WhatsApp.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="mt-5 bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-3 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-stone-200">
            <span className="text-stone-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-stone-400" /> Previsão
            </span>
            <span className="font-bold text-stone-800">
              {order.customer.scheduleType === 'immediate'
                ? 'Hoje em ~45 a 60 min'
                : `${order.customer.scheduledDate} às ${order.customer.scheduledTime}`}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-stone-200">
            <span className="text-stone-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-stone-400" /> Modalidade
            </span>
            <span className="font-medium text-stone-800">
              {order.customer.orderType === 'delivery'
                ? `Entrega (${order.customer.deliveryNeighborhood})`
                : 'Levantamento no Mundo dos Doces E&A'}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-stone-200">
            <span className="text-stone-500 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-stone-400" /> Pagamento
            </span>
            <span className="font-medium text-stone-800 capitalize">
              {order.customer.paymentMethod.replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center justify-between font-bold text-sm text-stone-900 pt-1">
            <span>Total</span>
            <span className="text-amber-800">{order.total.toLocaleString('pt-AO')} Kz</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-600 pt-1 border-t border-stone-200/70">
            <span>1.ª prestação p/ iniciar produção</span>
            <span className="font-bold text-emerald-700">
              {order.initialDeposit.toLocaleString('pt-AO')} Kz
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500">
            <span>Saldo restante após 1.ª prestação</span>
            <span className="font-semibold text-stone-700">
              {Math.max(0, order.total - order.initialDeposit).toLocaleString('pt-AO')} Kz
            </span>
          </div>
          {(STORE_CONFIG.multicaixaExpress || STORE_CONFIG.iban) && (
            <div className="pt-2 border-t border-stone-200/70 space-y-1 text-[11px]">
              {STORE_CONFIG.multicaixaExpress && (
                <div className="flex items-center justify-between">
                  <span className="text-stone-500">Multicaixa Express</span>
                  <span className="font-mono font-bold text-stone-800">
                    {STORE_CONFIG.multicaixaExpress}
                  </span>
                </div>
              )}
              {STORE_CONFIG.iban && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-stone-500">IBAN</span>
                  <span className="font-mono font-bold text-stone-800 text-[10px] break-all">
                    {STORE_CONFIG.iban}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Items summary with photos */}
        <div className="mt-4 max-h-40 overflow-y-auto space-y-2 px-1">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2.5 text-xs text-stone-700 bg-stone-50 p-2 rounded-xl border border-stone-100"
            >
              <img
                src={item.product.image}
                alt={item.product.name}
                className="w-11 h-11 rounded-lg object-cover bg-stone-200 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-stone-900 truncate">
                  {item.quantity}x {item.product.name}
                </p>
                {item.selectedOptions.length > 0 && (
                  <p className="text-[10px] text-amber-800 truncate">
                    {item.selectedOptions.map((o) => o.optionName).join(' · ')}
                  </p>
                )}
              </div>
              <span className="font-bold text-stone-900 shrink-0 tabular-nums">
                {item.totalPrice.toLocaleString('pt-AO')} Kz
              </span>
            </div>
          ))}
        </div>

        {/* Track, WhatsApp & Close Actions */}
        <div className="mt-5 space-y-2.5">
          <Link
            href={`/pedido?codigo=${encodeURIComponent(order.code)}`}
            onClick={onClose}
            className="w-full bg-[#2B1B14] hover:bg-[#3E2A21] text-[#FBF6EE] font-semibold py-3 px-4 rounded-md flex items-center justify-center gap-2 text-xs sm:text-sm transition-colors"
          >
            <PackageSearch className="w-4 h-4 text-[#E8C7A8]" />
            <span>Acompanhar estado do pedido</span>
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-[#3F5A45] hover:bg-[#314736] text-[#FBF6EE] font-semibold py-3 px-4 rounded-md flex items-center justify-center gap-2 text-xs sm:text-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Enviar pedido no WhatsApp</span>
          </a>

          <button
            onClick={onClose}
            className="w-full py-2.5 px-3 bg-[#F2E9DC] hover:bg-[#E4D7C5] text-[#2B1B14] rounded-md text-xs font-semibold transition-colors border border-[#E4D7C5]"
          >
            Fazer outro pedido
          </button>
        </div>
      </div>
    </div>
  );
}
