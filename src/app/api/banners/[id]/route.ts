import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';
import { updateBannerSchema } from '@/lib/validators';

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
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
    const parsed = updateBannerSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Dados inválidos para atualizar o banner.';
      return NextResponse.json(
        { error: firstError, details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.promoBanner.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Banner não encontrado.' }, { status: 404 });
    }

    const d = parsed.data;
    const startsAt =
      d.startsAt !== undefined ? parseOptionalDate(d.startsAt) : existing.startsAt;
    const endsAt =
      d.endsAt !== undefined ? parseOptionalDate(d.endsAt) : existing.endsAt;

    if (startsAt && endsAt && endsAt < startsAt) {
      return NextResponse.json(
        { error: 'A data de fim não pode ser anterior à data de início.' },
        { status: 400 }
      );
    }

    const updated = await prisma.promoBanner.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.subtitle !== undefined ? { subtitle: d.subtitle?.trim() || null } : {}),
        ...(d.badge !== undefined ? { badge: d.badge?.trim() || null } : {}),
        ...(d.type !== undefined ? { type: d.type } : {}),
        ...(d.image !== undefined ? { image: d.image?.trim() || null } : {}),
        ...(d.ctaLabel !== undefined ? { ctaLabel: d.ctaLabel?.trim() || null } : {}),
        ...(d.ctaUrl !== undefined ? { ctaUrl: d.ctaUrl?.trim() || null } : {}),
        ...(d.theme !== undefined ? { theme: d.theme } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        startsAt,
        endsAt,
      },
    });

    return NextResponse.json({
      banner: {
        id: updated.id,
        title: updated.title,
        subtitle: updated.subtitle ?? undefined,
        badge: updated.badge ?? undefined,
        type: updated.type,
        image: updated.image ?? undefined,
        ctaLabel: updated.ctaLabel ?? undefined,
        ctaUrl: updated.ctaUrl ?? undefined,
        theme: updated.theme,
        sortOrder: updated.sortOrder,
        isActive: updated.isActive,
        startsAt: updated.startsAt ? updated.startsAt.toISOString() : undefined,
        endsAt: updated.endsAt ? updated.endsAt.toISOString() : undefined,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('PATCH /api/banners/[id] error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar banner promocional' },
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
    const existing = await prisma.promoBanner.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Banner não encontrado.' }, { status: 404 });
    }

    await prisma.promoBanner.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/banners/[id] error:', error);
    return NextResponse.json(
      { error: 'Erro ao eliminar banner promocional' },
      { status: 500 }
    );
  }
}
