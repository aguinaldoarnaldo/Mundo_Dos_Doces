import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createReviewSchema } from '@/lib/validators';
import { checkRateLimit } from '@/lib/rateLimit';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const product = await prisma.product.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      select: { id: true, rating: true, reviewsCount: true },
    });

    if (!product) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
    }

    const reviews = await prisma.review.findMany({
      where: { productId: product.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({
      reviews: reviews.map((r) => ({
        id: r.id,
        productId: r.productId,
        authorName: r.authorName,
        rating: r.rating,
        comment: r.comment ?? undefined,
        createdAt: r.createdAt.toISOString(),
      })),
      summary: {
        rating: product.rating,
        reviewsCount: product.reviewsCount,
      },
    });
  } catch (error) {
    console.error('GET /api/products/[id]/reviews error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar avaliações' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const limited = checkRateLimit(request, 'create-review', 5, 10 * 60 * 1000);
  if (limited) return limited;

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Verifique os dados da avaliação';
      return NextResponse.json(
        { error: firstError, details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const product = await prisma.product.findFirst({
      where: { OR: [{ id }, { slug: id }], isActive: true },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const review = await tx.review.create({
        data: {
          productId: product.id,
          authorName: parsed.data.authorName,
          rating: parsed.data.rating,
          comment: parsed.data.comment?.trim() || null,
        },
      });

      const stats = await tx.review.aggregate({
        where: { productId: product.id },
        _avg: { rating: true },
        _count: { id: true },
      });

      const average = Math.round(((stats._avg.rating ?? 0) * 10)) / 10;
      const count = stats._count.id;

      await tx.product.update({
        where: { id: product.id },
        data: {
          rating: count > 0 ? average : 5.0,
          reviewsCount: count,
        },
      });

      return { review, average, count };
    });

    return NextResponse.json(
      {
        review: {
          id: result.review.id,
          productId: result.review.productId,
          authorName: result.review.authorName,
          rating: result.review.rating,
          comment: result.review.comment ?? undefined,
          createdAt: result.review.createdAt.toISOString(),
        },
        summary: {
          rating: result.average,
          reviewsCount: result.count,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/products/[id]/reviews error:', error);
    return NextResponse.json(
      { error: 'Erro ao guardar avaliação' },
      { status: 500 }
    );
  }
}
