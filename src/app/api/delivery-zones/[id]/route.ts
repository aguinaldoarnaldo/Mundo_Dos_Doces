import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';
import { updateDeliveryZoneSchema } from '@/lib/validators';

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
    const parsed = updateDeliveryZoneSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Dados inválidos para atualizar a zona.';
      return NextResponse.json(
        { error: firstError, details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.deliveryZone.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Zona de entrega não encontrada.' },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const zone = await prisma.deliveryZone.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.fee !== undefined ? { fee: data.fee } : {}),
        ...(data.estimatedMinutes !== undefined ? { estimatedMinutes: data.estimatedMinutes } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });

    return NextResponse.json({ zone });
  } catch (error) {
    console.error('PATCH /api/delivery-zones/[id] error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar zona de entrega' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await params;
    const existing = await prisma.deliveryZone.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Zona de entrega não encontrada.' },
        { status: 404 }
      );
    }

    await prisma.deliveryZone.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/delivery-zones/[id] error:', error);
    return NextResponse.json(
      { error: 'Erro ao eliminar zona de entrega' },
      { status: 500 }
    );
  }
}
