import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';
import { createCategorySchema } from '@/lib/validators';
import { slugify } from '@/lib/serializers';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    });

    const data = categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      sortOrder: c.sortOrder,
      productCount: c._count.products,
    }));

    return NextResponse.json({ categories: data });
  } catch (error) {
    console.error('GET /api/categories error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar categorias' },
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
    const parsed = createCategorySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Dados da categoria inválidos',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, icon, sortOrder } = parsed.data;
    const baseSlug = slugify(name);
    if (!baseSlug) {
      return NextResponse.json(
        { error: 'Nome de categoria inválido' },
        { status: 400 }
      );
    }

    const existing = await prisma.category.findFirst({
      where: { OR: [{ id: baseSlug }, { slug: baseSlug }] },
    });
    if (existing) {
      return NextResponse.json(
        { error: 'Já existe uma categoria com esse nome.' },
        { status: 409 }
      );
    }

    const nextOrder =
      sortOrder ??
      ((await prisma.category.aggregate({ _max: { sortOrder: true } }))._max.sortOrder ?? 0) + 1;

    const created = await prisma.category.create({
      data: {
        id: baseSlug,
        slug: baseSlug,
        name,
        icon,
        sortOrder: nextOrder,
      },
    });

    return NextResponse.json(
      {
        category: {
          ...created,
          productCount: 0,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/categories error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar categoria' },
      { status: 500 }
    );
  }
}
