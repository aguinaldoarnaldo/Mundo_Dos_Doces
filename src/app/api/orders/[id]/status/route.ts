import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ORDER_INCLUDE, serializeOrder } from '@/lib/serializers';
import { updateOrderStatusSchema } from '@/lib/validators';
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
    const parsed = updateOrderStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Estado de encomenda inválido',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Encomenda não encontrada' },
        { status: 404 }
      );
    }

    const { status, note } = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id },
        data: { status },
      });

      if (existing.status !== status) {
        await tx.orderStatusHistory.create({
          data: {
            orderId: id,
            fromStatus: existing.status,
            toStatus: status,
            note: note ?? null,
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
    console.error('PATCH /api/orders/[id]/status error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar estado da encomenda' },
      { status: 500 }
    );
  }
}
