import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ORDER_INCLUDE, serializeOrder } from '@/lib/serializers';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const normalized = id.trim();

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id: normalized }, { code: normalized.toUpperCase() }],
      },
      include: ORDER_INCLUDE,
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Encomenda não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: serializeOrder(order) });
  } catch (error) {
    console.error('GET /api/orders/[id] error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar encomenda' },
      { status: 500 }
    );
  }
}
