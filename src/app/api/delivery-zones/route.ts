import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';
import { createDeliveryZoneSchema } from '@/lib/validators';
import { slugify } from '@/lib/serializers';

export async function GET(request: NextRequest) {
  try {
    const wantInactive = request.nextUrl.searchParams.get('includeInactive') === 'true';
    const includeInactive = wantInactive && (await isAdminAuthenticated());

    const zones = await prisma.deliveryZone.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: [{ fee: 'asc' }, { name: 'asc' }],
    });

    return NextResponse.json({ zones });
  } catch (error) {
    console.error('GET /api/delivery-zones error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar zonas de entrega' },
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
    const parsed = createDeliveryZoneSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Dados da zona de entrega inválidos.';
      return NextResponse.json(
        { error: firstError, details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const id = slugify(parsed.data.name);
    if (!id) {
      return NextResponse.json({ error: 'Nome de zona inválido.' }, { status: 400 });
    }

    const existing = await prisma.deliveryZone.findFirst({
      where: { OR: [{ id }, { name: parsed.data.name }] },
    });
    if (existing) {
      return NextResponse.json(
        { error: 'Já existe uma zona de entrega com esse nome.' },
        { status: 409 }
      );
    }

    const zone = await prisma.deliveryZone.create({
      data: {
        id,
        name: parsed.data.name,
        fee: parsed.data.fee,
        estimatedMinutes: parsed.data.estimatedMinutes,
        isActive: parsed.data.isActive,
      },
    });

    return NextResponse.json({ zone }, { status: 201 });
  } catch (error) {
    console.error('POST /api/delivery-zones error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar zona de entrega' },
      { status: 500 }
    );
  }
}
