import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await params;

    const existing = await prisma.review.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Avaliação não encontrada' }, { status: 404 });
    }

    const summary = await prisma.$transaction(async (tx) => {
      await tx.review.delete({ where: { id } });

      const stats = await tx.review.aggregate({
        where: { productId: existing.productId },
        _avg: { rating: true },
        _count: { id: true },
      });

      const count = stats._count.id;
      const average = count > 0 ? Math.round((stats._avg.rating ?? 0) * 10) / 10 : 5.0;

      await tx.product.update({
        where: { id: existing.productId },
        data: {
          rating: average,
          reviewsCount: count,
        },
      });

      return { rating: average, reviewsCount: count };
    });

    return NextResponse.json({ success: true, summary });
  } catch (error) {
    console.error('DELETE /api/reviews/[id] error:', error);
    return NextResponse.json(
      { error: 'Erro ao remover avaliação' },
      { status: 500 }
    );
  }
}
