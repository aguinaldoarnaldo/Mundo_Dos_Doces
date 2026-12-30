'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import {
  X,
  MapPin,
  Calendar,
  Clock,
  CreditCard,
  Banknote,
  Send,
  AlertCircle,
  Truck,
  Store,
} from 'lucide-react';
import { OrderType, PaymentMethod, Order, DeliveryZone } from '@/types';
import { STORE_CONFIG } from '@/lib/storeConfig';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
}

export function CheckoutModal({ isOpen, onClose, onOrderSuccess }: CheckoutModalProps) {
  const { items, subtotal, initialDepositTotal, createOrder } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryNeighborhood, setDeliveryNeighborhood] = useState('');
  const [scheduleType, setScheduleType] = useState<'immediate' | 'scheduled'>('immediate');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('14:00');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('multicaixa_express');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/delivery-zones', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.zones && Array.isArray(data.zones)) {
          setDeliveryZones(data.zones);
          setDeliveryNeighborhood((prev) =>
            prev || (data.zones[0]?.name ?? '')
          );
        }
      })
      .catch(() => {
        setErrorMsg('Não foi possível carregar as zonas de entrega.');
      });
  }, [isOpen]);

  if (!isOpen) return null;

  // Check if any product requires lead time (sob encomenda)
  const hasLeadTimeItem = items.some((item) => !item.product.isReadyDelivery);
  const maxLeadTime = Math.max(
    0,
    ...items.map((i) => (i.product.isReadyDelivery ? 0 : i.product.leadTimeHours || 24))
  );

  const selectedZone = deliveryZones.find(
    (z) => z.name === deliveryNeighborhood || z.id === deliveryNeighborhood.toLowerCase()
  );
  const deliveryFee = orderType === 'delivery' ? selectedZone?.fee ?? 1500 : 0;
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim()) {
      setErrorMsg('Por favor informe o seu nome completo.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('Por favor informe o seu telefone ou WhatsApp para contato.');
      return;
    }
    if (orderType === 'delivery' && !deliveryAddress.trim()) {
      setErrorMsg('Por favor informe o endereço de entrega completo.');
      return;
    }
    if (scheduleType === 'scheduled' && !scheduledDate) {
      setErrorMsg('Por favor selecione a data pretendida para a entrega.');
      return;
    }

    setIsSubmitting(true);

    try {
      const createdOrder = await createOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        orderType,
        deliveryAddress: orderType === 'delivery' ? deliveryAddress.trim() : undefined,
        deliveryNeighborhood: orderType === 'delivery' ? deliveryNeighborhood : undefined,
        scheduleType,
        scheduledDate: scheduleType === 'scheduled' ? scheduledDate : undefined,
        scheduledTime: scheduleType === 'scheduled' ? scheduledTime : undefined,
        paymentMethod,
        notes: notes.trim() || undefined,
      });
      onOrderSuccess(createdOrder);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Erro ao registar o pedido. Tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="relative bg-white w-full max-w-xl rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-stone-100 flex flex-col max-h-[92vh] animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 shrink-0">
          <div>
            <h3 className="font-display font-bold text-stone-900 text-lg sm:text-xl">
              Finalizar Pedido
            </h3>
            <p className="text-xs text-stone-500 font-medium">
              Complete os dados para preparar e enviar a sua encomenda
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-full transition-colors active:scale-95"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Lead time notice if ordering custom items */}
          {hasLeadTimeItem && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-start gap-2.5">
              <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <strong>Atenção para itens sob encomenda:</strong> O seu carrinho contém produtos artesanais que necessitam de até {maxLeadTime}h de antecedência para preparo e decoração. Recomendamos agendar a data de entrega.
              </div>
            </div>
          )}

          {/* Section 1: Customer Contact */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
              1. Dados do Cliente
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Seu Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Maria Fernandes"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full text-base sm:text-sm p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  WhatsApp / Telefone *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ex: +244 923 000 000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-base sm:text-sm p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Delivery or Takeaway */}
          <div className="pt-2 border-t border-stone-100">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
              2. Forma de Recebimento
            </h4>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-3">
              <button
                type="button"
                onClick={() => setOrderType('delivery')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-semibold active:scale-98 ${
                  orderType === 'delivery'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900 ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                <Truck className="w-5 h-5 text-amber-600" />
                <span>Entrega ao Domicílio</span>
                <span className="text-[10px] text-stone-500 font-normal">+1.500 Kz</span>
              </button>

              <button
                type="button"
                onClick={() => setOrderType('takeaway')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-semibold active:scale-98 ${
                  orderType === 'takeaway'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900 ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                <Store className="w-5 h-5 text-amber-600" />
                <span>Levantamento na Loja</span>
                <span className="text-[10px] text-emerald-600 font-bold">Grátis</span>
              </button>
            </div>

            {orderType === 'delivery' ? (
              <div className="space-y-3 bg-stone-50/80 p-3 sm:p-3.5 rounded-2xl border border-stone-200/60">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Bairro / Zona
                    </label>
                    <select
                      value={deliveryNeighborhood}
                      onChange={(e) => setDeliveryNeighborhood(e.target.value)}
                      className="w-full text-base sm:text-xs p-2 bg-white border border-stone-200 rounded-lg outline-hidden font-medium"
                    >
                      {deliveryZones.map((zone) => (
                        <option key={zone.id} value={zone.name}>
                          {zone.name} ({zone.fee.toLocaleString('pt-AO')} Kz)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Endereço e Ponto de Referência *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Rua, número do prédio/casa, referência..."
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full text-base sm:text-xs p-2 bg-white border border-stone-200 rounded-lg outline-hidden"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-stone-50 rounded-xl text-xs text-stone-600 border border-stone-200 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Ponto de Recolha:</strong> {STORE_CONFIG.pickupAddress}
                </span>
              </div>
            )}
          </div>

          {/* Section 3: Timing (Immediate vs Scheduled) */}
          <div className="pt-2 border-t border-stone-100">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
              3. Horário do Pedido
            </h4>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-3">
              <button
                type="button"
                onClick={() => setScheduleType('immediate')}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  scheduleType === 'immediate'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900 ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-600'
                }`}
              >
                Pronta Entrega (~45-60 min)
              </button>
              <button
                type="button"
                onClick={() => setScheduleType('scheduled')}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  scheduleType === 'scheduled'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900 ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-600'
                }`}
              >
                Agendar Data & Hora
              </button>
            </div>

            {scheduleType === 'scheduled' && (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 bg-stone-50 p-3 rounded-xl border border-stone-200">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-stone-400" />
                    Data Desejada
                  </label>
                  <input
                    type="date"
                    required
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full text-base sm:text-xs p-2 bg-white border border-stone-200 rounded-lg outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    Horário
                  </label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full text-base sm:text-xs p-2 bg-white border border-stone-200 rounded-lg outline-hidden"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Payment Method */}
          <div className="pt-2 border-t border-stone-100">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
              4. Pagamento
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('multicaixa_express')}
                className={`p-2.5 rounded-xl border text-xs flex flex-col items-center gap-1 text-center transition-all ${
                  paymentMethod === 'multicaixa_express'
                    ? 'border-amber-600 bg-amber-50/80 text-amber-950 font-bold ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-600'
                }`}
              >
                <CreditCard className="w-4 h-4 text-amber-600" />
                <span>Multicaixa Express</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('transferencia')}
                className={`p-2.5 rounded-xl border text-xs flex flex-col items-center gap-1 text-center transition-all ${
                  paymentMethod === 'transferencia'
                    ? 'border-amber-600 bg-amber-50/80 text-amber-950 font-bold ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-600'
                }`}
              >
                <Banknote className="w-4 h-4 text-emerald-600" />
                <span>Transferência / IBAN</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('dinheiro_entrega')}
                className={`p-2.5 rounded-xl border text-xs flex flex-col items-center gap-1 text-center transition-all col-span-2 sm:col-span-1 ${
                  paymentMethod === 'dinheiro_entrega'
                    ? 'border-amber-600 bg-amber-50/80 text-amber-950 font-bold ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-600'
                }`}
              >
                <Banknote className="w-4 h-4 text-stone-600" />
                <span>Dinheiro</span>
              </button>
            </div>
          </div>

          {/* Section 5: Order Notes */}
          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Observações gerais para a cozinha:
            </label>
            <input
              type="text"
              placeholder="Ex: Tocar no interfone do 2º andar; embrulhar para presente..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-base sm:text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
            />
          </div>

          {/* Cost Summary Box */}
          <div className="bg-amber-50/60 p-3.5 sm:p-4 rounded-2xl border border-amber-200/60 space-y-2 text-xs">
            <div className="flex justify-between text-stone-600 font-medium">
              <span>Subtotal ({items.length} itens)</span>
              <span className="font-bold text-stone-800">{subtotal.toLocaleString('pt-AO')} Kz</span>
            </div>
            <div className="flex justify-between text-stone-600 font-medium">
              <span>Taxa de Entrega ({orderType === 'delivery' ? deliveryNeighborhood : 'Retirada'})</span>
              <span className="font-bold">{deliveryFee === 0 ? 'Grátis' : `${deliveryFee.toLocaleString('pt-AO')} Kz`}</span>
            </div>
            <div className="flex justify-between text-stone-900 font-extrabold text-sm pt-2 border-t border-amber-200">
              <span>Total a Pagar</span>
              <span className="text-amber-800 text-base">{total.toLocaleString('pt-AO')} Kz</span>
            </div>
            <div className="flex justify-between text-emerald-800 font-bold text-xs pt-1 border-t border-amber-200/60">
              <span>1.ª prestação p/ iniciar produção</span>
              <span>{Math.min(total, initialDepositTotal).toLocaleString('pt-AO')} Kz</span>
            </div>
            <div className="flex justify-between text-stone-500 font-medium text-[11px]">
              <span>Saldo restante após 1.ª prestação</span>
              <span>{Math.max(0, total - Math.min(total, initialDepositTotal)).toLocaleString('pt-AO')} Kz</span>
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-amber-600 via-rose-600 to-amber-700 hover:from-amber-700 hover:to-rose-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-rose-950/15 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>A registar o pedido...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Confirmar e Finalizar Pedido</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
