'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { OrderStatus } from '@/types';
import {
  X,
  ChefHat,
  Clock,
  Phone,
  MapPin,
  CheckCircle,
  Truck,
  RotateCcw,
  Sparkles,
  Search,
} from 'lucide-react';

interface KitchenDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_LABELS: Record<OrderStatus, { label: string; color: string }> = {
  aguardando_pagamento_inicial: {
    label: 'Aguardando Pgto Inicial',
    color: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  em_producao: { label: 'Em Produção', color: 'bg-purple-100 text-purple-800 border-purple-300' },
  pendente: { label: 'Aguardando Pgto Inicial', color: 'bg-amber-100 text-amber-800 border-amber-300' },
  confirmado: { label: 'Em Produção', color: 'bg-purple-100 text-purple-800 border-purple-300' },
  em_preparo: { label: 'Em Produção', color: 'bg-purple-100 text-purple-800 border-purple-300' },
  pronto: { label: 'Pronto p/ Entrega', color: 'bg-teal-100 text-teal-800 border-teal-300' },
  saiu_para_entrega: { label: 'Em Rota', color: 'bg-indigo-100 text-indigo-800 border-indigo-300' },
  entregue: { label: 'Entregue / Concluído', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  cancelado: { label: 'Cancelado', color: 'bg-rose-100 text-rose-800 border-rose-300' },
};

export function KitchenDashboardModal({ isOpen, onClose }: KitchenDashboardModalProps) {
  const { orders, isLoadingOrders, refreshOrders, updateOrderStatus, updatePaymentStatus } = useCart();
  const [filterStatus, setFilterStatus] = useState<string>('todos');
  const [searchCode, setSearchCode] = useState('');
  const [actionError, setActionError] = useState('');

  React.useEffect(() => {
    if (isOpen) {
      setActionError('');
      void refreshOrders();
    }
  }, [isOpen, refreshOrders]);

  if (!isOpen) return null;

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setActionError('');
    try {
      await updateOrderStatus(orderId, status);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Erro ao atualizar estado');
    }
  };

  const handleMarkPaid = async (orderId: string, currentlyPaid: boolean) => {
    setActionError('');
    try {
      await updatePaymentStatus(orderId, currentlyPaid ? 'pendente' : 'pago');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Erro ao atualizar pagamento');
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchStatus = filterStatus === 'todos' || o.status === filterStatus;
    const matchSearch =
      o.code.toLowerCase().includes(searchCode.toLowerCase()) ||
      o.customer.customerName.toLowerCase().includes(searchCode.toLowerCase()) ||
      o.customer.phone.includes(searchCode);
    return matchStatus && matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-5">
      <div className="relative bg-white w-full max-w-4xl rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-stone-200 flex flex-col max-h-[92vh] animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-3.5 sm:p-5 border-b border-stone-200 bg-stone-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <ChefHat className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h3 className="font-display font-bold text-base sm:text-xl">
                  Painel da Cozinha
                </h3>
                <span className="text-[10px] bg-amber-500 text-stone-950 px-2 py-0.5 rounded-full font-bold">
                  {orders.length}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-stone-400">
                Acompanhe o fluxo e despachos em tempo real
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => void refreshOrders()}
              disabled={isLoadingOrders}
              className="p-2 text-stone-300 hover:text-white rounded-full hover:bg-white/10 transition-colors disabled:opacity-50"
              title="Atualizar pedidos"
            >
              <RotateCcw className={`w-4 h-4 ${isLoadingOrders ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {actionError && (
          <div className="mx-4 mt-3 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
            {actionError}
          </div>
        )}

        {/* Filters bar */}
        <div className="p-3 sm:p-4 bg-stone-50 border-b border-stone-200 flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-xs">
            <button
              onClick={() => setFilterStatus('todos')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filterStatus === 'todos'
                  ? 'bg-stone-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              Todos ({orders.length})
            </button>
            <button
              onClick={() => setFilterStatus('pendente')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filterStatus === 'pendente'
                  ? 'bg-amber-600 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              Pendentes ({orders.filter((o) => o.status === 'pendente').length})
            </button>
            <button
              onClick={() => setFilterStatus('em_preparo')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filterStatus === 'em_preparo'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              Em Preparo ({orders.filter((o) => o.status === 'em_preparo').length})
            </button>
            <button
              onClick={() => setFilterStatus('pronto')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filterStatus === 'pronto'
                  ? 'bg-teal-600 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              Prontos ({orders.filter((o) => o.status === 'pronto').length})
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por código ou cliente..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="text-xs pl-8 pr-3 py-1.5 bg-white border border-stone-200 rounded-lg outline-hidden w-full sm:w-56"
            />
          </div>
        </div>

        {/* Orders List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-16">
              <Sparkles className="w-12 h-12 text-stone-300 mx-auto mb-2" />
              <h4 className="font-serif font-bold text-stone-700">Nenhum pedido nesta secção</h4>
              <p className="text-xs text-stone-500 mt-1">
                Novas encomendas feitas pelos clientes aparecerão aqui em tempo real.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const statusCfg = STATUS_LABELS[order.status] || STATUS_LABELS.pendente;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs hover:border-amber-300 transition-all space-y-3"
                >
                  {/* Order Top Line */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-stone-900 bg-stone-100 px-2.5 py-1 rounded-lg">
                        {order.code}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusCfg.color}`}
                      >
                        {statusCfg.label}
                      </span>
                      {order.customer.scheduleType === 'immediate' ? (
                        <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                          ⚡ Pronta Entrega
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded border border-amber-200">
                          📅 Agendado ({order.customer.scheduledDate} {order.customer.scheduledTime})
                        </span>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-stone-400">Total:</span>{' '}
                      <span className="font-bold text-sm text-stone-900">
                        {order.total.toLocaleString('pt-AO')} Kz
                      </span>
                    </div>
                  </div>

                  {/* Customer info & Address */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-stone-50/80 p-3 rounded-xl border border-stone-100">
                    <div>
                      <p className="font-bold text-stone-800">{order.customer.customerName}</p>
                      <a
                        href={`https://wa.me/${order.customer.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-700 hover:underline flex items-center gap-1 mt-0.5 font-medium"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{order.customer.phone}</span>
                      </a>
                    </div>

                    <div>
                      <div className="flex items-center gap-1 text-stone-600">
                        {order.customer.orderType === 'delivery' ? (
                          <>
                            <Truck className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                            <span>
                              Entrega: {order.customer.deliveryAddress} ({order.customer.deliveryNeighborhood})
                            </span>
                          </>
                        ) : (
                          <>
                            <MapPin className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                            <span>Levantamento no Mundo dos Doces E&A</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <p className="text-[11px] text-stone-400">
                          Pagamento: <strong className="text-stone-700 uppercase">{order.customer.paymentMethod.replace('_', ' ')}</strong>
                        </p>
                        <button
                          onClick={() => void handleMarkPaid(order.id, order.paymentStatus === 'pago')}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                            order.paymentStatus === 'pago'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                              : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                          title="Clique para alternar estado do pagamento"
                        >
                          {order.paymentStatus === 'pago' ? '✓ Pago' : 'Pgto Pendente'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Items List for the chef */}
                  <div className="space-y-1.5 py-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Itens para Preparo:
                    </p>
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between text-xs bg-stone-50/40 p-2 rounded-lg border border-stone-100"
                      >
                        <div>
                          <span className="font-bold text-stone-900 mr-2">
                            {item.quantity}x
                          </span>
                          <span className="font-semibold text-stone-800">
                            {item.product.name}
                          </span>
                          {item.selectedOptions.length > 0 && (
                            <div className="text-[10px] text-amber-800 font-medium mt-0.5">
                              Opções: {item.selectedOptions.map((o) => o.optionName).join(' + ')}
                            </div>
                          )}
                          {item.specialInstructions && (
                            <div className="text-[10px] text-rose-600 italic mt-0.5">
                              Obs do cliente: &ldquo;{item.specialInstructions}&rdquo;
                            </div>
                          )}
                        </div>
                        <span className="font-mono text-stone-500 text-[11px]">
                          {item.totalPrice.toLocaleString('pt-AO')} Kz
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Operational Status Action Bar */}
                  <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-stone-500">Mudar estado do pedido:</span>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => void handleStatusChange(order.id, 'confirmado')}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          order.status === 'confirmado'
                            ? 'bg-blue-600 text-white'
                            : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                        }`}
                      >
                        Confirmar
                      </button>

                      <button
                        onClick={() => void handleStatusChange(order.id, 'em_preparo')}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          order.status === 'em_preparo'
                            ? 'bg-purple-600 text-white'
                            : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                        }`}
                      >
                        Em Preparo
                      </button>

                      <button
                        onClick={() => void handleStatusChange(order.id, 'pronto')}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          order.status === 'pronto'
                            ? 'bg-teal-600 text-white'
                            : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                        }`}
                      >
                        Pronto
                      </button>

                      <button
                        onClick={() => void handleStatusChange(order.id, 'saiu_para_entrega')}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          order.status === 'saiu_para_entrega'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                        }`}
                      >
                        Em Rota
                      </button>

                      <button
                        onClick={() => void handleStatusChange(order.id, 'entregue')}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          order.status === 'entregue'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                        }`}
                      >
                        <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                        Entregue
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

