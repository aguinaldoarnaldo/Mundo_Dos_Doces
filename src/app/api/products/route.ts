import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serializeProduct, slugify } from '@/lib/serializers';
import { createProductSchema } from '@/lib/validators';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const category = searchParams.get('category');
    const search = searchParams.get('search')?.trim().toLowerCase();
    const readyOnly = searchParams.get('readyOnly') === 'true';
    const wantInactive = searchParams.get('includeInactive') === 'true';
    const includeInactive = wantInactive && (await isAdminAuthenticated());

    const products = await prisma.product.findMany({
      where: {
        ...(includeInactive ? {} : { isActive: true }),
        ...(category && category !== 'todos' ? { categoryId: category } : {}),
        ...(readyOnly ? { isReadyDelivery: true } : {}),
      },
      include: {
        customizationGroups: {
          orderBy: { sortOrder: 'asc' },
          include: {
            options: { orderBy: { sortOrder: 'asc' } },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const filtered = search
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(search) ||
            p.description.toLowerCase().includes(search) ||
            (p.ingredients?.toLowerCase().includes(search) ?? false)
        )
      : products;

    return NextResponse.json({
      products: filtered.map(serializeProduct),
    });
  } catch (error) {
    console.error('GET /api/products error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar produtos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return unauthorizedResponse();
  }
  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Dados do produto inválidos',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const categoryExists = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!categoryExists) {
      return NextResponse.json(
        { error: 'Categoria não encontrada' },
        { status: 400 }
      );
    }

    const slug = data.slug ? slugify(data.slug) : slugify(data.name);

    if (data.initialDeposit !== undefined && data.initialDeposit !== null && data.initialDeposit > data.price) {
      return NextResponse.json(
        { error: 'A primeira prestação não pode ser maior que o preço do produto.' },
        { status: 400 }
      );
    }

    const created = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        categoryId: data.categoryId,
        description: data.description,
        ingredients: data.ingredients ?? null,
        price: data.price,
        initialDeposit: data.initialDeposit ?? null,
        currency: data.currency,
        image: data.image,
        badge: data.badge ?? null,
        isReadyDelivery: data.isReadyDelivery,
        leadTimeHours: data.leadTimeHours ?? null,
        portion: data.portion,
        stockQuantity: data.stockQuantity ?? null,
        isActive: data.isActive,
      },
      include: {
        customizationGroups: {
          include: { options: true },
        },
      },
    });

    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/products error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar produto' },
      { status: 500 }
    );
  }
}
