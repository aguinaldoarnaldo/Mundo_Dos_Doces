import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';
import { createBannerSchema } from '@/lib/validators';

function serializeBanner(b: {
  id: string;
  title: string;
  subtitle: string | null;
  badge: string | null;
  type: string;
  image: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  theme: string;
  sortOrder: number;
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
  createdAt: Date;
}) {
  return {
    id: b.id,
    title: b.title,
    subtitle: b.subtitle ?? undefined,
    badge: b.badge ?? undefined,
    type: b.type,
    image: b.image ?? undefined,
    ctaLabel: b.ctaLabel ?? undefined,
    ctaUrl: b.ctaUrl ?? undefined,
    theme: b.theme,
    sortOrder: b.sortOrder,
    isActive: b.isActive,
    startsAt: b.startsAt ? b.startsAt.toISOString() : undefined,
    endsAt: b.endsAt ? b.endsAt.toISOString() : undefined,
    createdAt: b.createdAt.toISOString(),
  };
}

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(request: NextRequest) {
  try {
    const wantAll = request.nextUrl.searchParams.get('includeInactive') === 'true';
    const includeInactive = wantAll && (await isAdminAuthenticated());

    const now = new Date();
    const banners = await prisma.promoBanner.findMany({
      where: includeInactive
        ? {}
        : {
            isActive: true,
            AND: [
              { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
              { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
            ],
          },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ banners: banners.map(serializeBanner) });
  } catch (error) {
    console.error('GET /api/banners error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar banners promocionais' },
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
    const parsed = createBannerSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        'Dados do banner inválidos.';
      return NextResponse.json(
        { error: firstError, details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const startsAt = parseOptionalDate(d.startsAt);
    const endsAt = parseOptionalDate(d.endsAt);

    if (startsAt && endsAt && endsAt < startsAt) {
      return NextResponse.json(
        { error: 'A data de fim não pode ser anterior à data de início.' },
        { status: 400 }
      );
    }

    const banner = await prisma.promoBanner.create({
      data: {
        title: d.title,
        subtitle: d.subtitle?.trim() || null,
        badge: d.badge?.trim() || null,
        type: d.type,
        image: d.image?.trim() || null,
        ctaLabel: d.ctaLabel?.trim() || null,
        ctaUrl: d.ctaUrl?.trim() || null,
        theme: d.theme,
        sortOrder: d.sortOrder,
        isActive: d.isActive,
        startsAt,
        endsAt,
      },
    });

    return NextResponse.json({ banner: serializeBanner(banner) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/banners error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar banner promocional' },
      { status: 500 }
    );
  }
}
