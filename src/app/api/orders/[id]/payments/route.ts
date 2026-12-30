import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ORDER_INCLUDE, serializeOrder } from '@/lib/serializers';
import { createOrderPaymentSchema } from '@/lib/validators';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';

const AWAITING_PAYMENT_STATUSES = new Set(['aguardando_pagamento_inicial', 'pendente']);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = createOrderPaymentSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Dados de pagamento inválidos.';
      return NextResponse.json(
        { error: firstError, details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { payments: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Encomenda não encontrada.' },
        { status: 404 }
      );
    }

    if (existing.status === 'cancelado') {
      return NextResponse.json(
        { error: 'Não é possível registar pagamento numa encomenda cancelada.' },
        { status: 400 }
      );
    }

    const currentPaid = existing.payments.reduce((sum, p) => sum + p.amount, 0);
    const remaining = Math.max(0, existing.total - currentPaid);

    if (remaining <= 0) {
      return NextResponse.json(
        { error: 'Esta encomenda já se encontra totalmente paga.' },
        { status: 400 }
      );
    }

    const { amount, method, note } = parsed.data;
    if (amount > remaining) {
      return NextResponse.json(
        {
          error: `O valor (${amount.toLocaleString('pt-AO')} Kz) excede o saldo restante (${remaining.toLocaleString('pt-AO')} Kz).`,
        },
        { status: 400 }
      );
    }

    const isFirstPayment = existing.payments.length === 0;
    const shouldMoveToProduction =
      AWAITING_PAYMENT_STATUSES.has(existing.status);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.orderPayment.create({
        data: {
          orderId: id,
          amount,
          method,
          note:
            note?.trim() ||
            (isFirstPayment ? 'Primeira prestação confirmada' : 'Pagamento registado'),
        },
      });

      const newPaidAmount = currentPaid + amount;
      const newPaymentStatus =
        newPaidAmount >= existing.total
          ? 'pago'
          : newPaidAmount > 0
          ? 'parcial'
          : 'pendente';

      const newStatus = shouldMoveToProduction ? 'em_producao' : existing.status;

      await tx.order.update({
        where: { id },
        data: {
          paidAmount: newPaidAmount,
          paymentStatus: newPaymentStatus,
          status: newStatus,
        },
      });

      if (shouldMoveToProduction) {
        await tx.orderStatusHistory.create({
          data: {
            orderId: id,
            fromStatus: existing.status,
            toStatus: 'em_producao',
            note: `Primeira prestação confirmada (${amount.toLocaleString('pt-AO')} Kz) — encomenda entrou em produção`,
          },
        });
      }

      return tx.order.findUniqueOrThrow({
        where: { id },
        include: ORDER_INCLUDE,
      });
    });

    return NextResponse.json(
      {
        order: serializeOrder(updated),
        movedToProduction: shouldMoveToProduction,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/orders/[id]/payments error:', error);
    return NextResponse.json(
      { error: 'Erro ao registar prestação.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await params;
    const paymentId = request.nextUrl.searchParams.get('paymentId');

    if (!paymentId) {
      return NextResponse.json(
        { error: 'Informe o identificador do pagamento.' },
        { status: 400 }
      );
    }

    const payment = await prisma.orderPayment.findFirst({
      where: { id: paymentId, orderId: id },
    });

    if (!payment) {
      return NextResponse.json(
        { error: 'Pagamento não encontrado.' },
        { status: 404 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.orderPayment.delete({ where: { id: paymentId } });

      const order = await tx.order.findUniqueOrThrow({
        where: { id },
        include: { payments: true },
      });

      const newPaidAmount = order.payments.reduce((sum, p) => sum + p.amount, 0);
      const newPaymentStatus =
        newPaidAmount >= order.total
          ? 'pago'
          : newPaidAmount > 0
          ? 'parcial'
          : 'pendente';

      const newStatus =
        newPaidAmount === 0 && order.status === 'em_producao'
          ? 'aguardando_pagamento_inicial'
          : order.status;

      await tx.order.update({
        where: { id },
        data: {
          paidAmount: newPaidAmount,
          paymentStatus: newPaymentStatus,
          status: newStatus,
        },
      });

      if (newStatus !== order.status) {
        await tx.orderStatusHistory.create({
          data: {
            orderId: id,
            fromStatus: order.status,
            toStatus: newStatus,
            note: 'Pagamento inicial removido — regressou a aguardar pagamento inicial',
          },
        });
      }

      return tx.order.findUniqueOrThrow({
        where: { id },
        include: ORDER_INCLUDE,
      });
    });

    return NextResponse.json({ order: serializeOrder(updated) });
  } catch (error) {
    console.error('DELETE /api/orders/[id]/payments error:', error);
    return NextResponse.json(
      { error: 'Erro ao remover pagamento.' },
      { status: 500 }
    );
  }
}
