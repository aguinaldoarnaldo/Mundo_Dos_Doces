import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serializeProduct, slugify } from '@/lib/serializers';
import { updateProductSchema } from '@/lib/validators';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        customizationGroups: {
          orderBy: { sortOrder: 'asc' },
          include: {
            options: { orderBy: { sortOrder: 'asc' } },
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ product: serializeProduct(product) });
  } catch (error) {
    console.error('GET /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar produto' },
      { status: 500 }
    );
  }
}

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
    const parsed = updateProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Dados inválidos',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const effectivePrice = data.price ?? existing.price;
    if (
      data.initialDeposit !== undefined &&
      data.initialDeposit !== null &&
      data.initialDeposit > effectivePrice
    ) {
      return NextResponse.json(
        { error: 'A primeira prestação não pode ser maior que o preço do produto.' },
        { status: 400 }
      );
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.slug !== undefined ? { slug: slugify(data.slug) } : {}),
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.ingredients !== undefined ? { ingredients: data.ingredients } : {}),
        ...(data.price !== undefined ? { price: data.price } : {}),
        ...(data.initialDeposit !== undefined ? { initialDeposit: data.initialDeposit } : {}),
        ...(data.currency !== undefined ? { currency: data.currency } : {}),
        ...(data.image !== undefined ? { image: data.image } : {}),
        ...(data.badge !== undefined ? { badge: data.badge } : {}),
        ...(data.isReadyDelivery !== undefined ? { isReadyDelivery: data.isReadyDelivery } : {}),
        ...(data.leadTimeHours !== undefined ? { leadTimeHours: data.leadTimeHours } : {}),
        ...(data.portion !== undefined ? { portion: data.portion } : {}),
        ...(data.stockQuantity !== undefined ? { stockQuantity: data.stockQuantity } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
      include: {
        customizationGroups: {
          include: { options: true },
        },
      },
    });

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (error) {
    console.error('PATCH /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar produto' },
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
    const hard = request.nextUrl.searchParams.get('hard') === 'true';

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    if (hard) {
      await prisma.product.delete({ where: { id } });
    } else {
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'Erro ao remover produto' },
      { status: 500 }
    );
  }
}
