import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ORDER_INCLUDE, serializeOrder } from '@/lib/serializers';
import { updatePaymentStatusSchema } from '@/lib/validators';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return unauthorizedResponse();
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updatePaymentStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Estado de pagamento inválido',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { payments: true },
    });
    if (!existing) {
      return NextResponse.json(
        { error: 'Encomenda não encontrada' },
        { status: 404 }
      );
    }

    const targetPaymentStatus = parsed.data.paymentStatus;

    const updated = await prisma.$transaction(async (tx) => {
      let paidAmount = existing.paidAmount;
      let nextOrderStatus = existing.status;

      if (targetPaymentStatus === 'pago' && paidAmount < existing.total) {
        const diff = existing.total - paidAmount;
        await tx.orderPayment.create({
          data: {
            orderId: id,
            amount: diff,
            method: existing.paymentMethod,
            note: 'Liquidação total confirmada pelo administrador',
          },
        });
        paidAmount = existing.total;

        if (
          existing.status === 'aguardando_pagamento_inicial' ||
          existing.status === 'pendente'
        ) {
          nextOrderStatus = 'em_producao';
          await tx.orderStatusHistory.create({
            data: {
              orderId: id,
              fromStatus: existing.status,
              toStatus: 'em_producao',
              note: 'Pagamento confirmado — encomenda entrou em produção',
            },
          });
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          paymentStatus: targetPaymentStatus,
          paidAmount,
          status: nextOrderStatus,
        },
        include: ORDER_INCLUDE,
      });
    });

    return NextResponse.json({ order: serializeOrder(updated) });
  } catch (error) {
    console.error('PATCH /api/orders/[id]/payment error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar estado do pagamento' },
      { status: 500 }
    );
  }
}
