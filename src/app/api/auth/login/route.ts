import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  buildSessionCookieOptions,
  createAdminSessionToken,
  verifyPassword,
} from '@/lib/auth';
import { checkRateLimit } from '@/lib/rateLimit';

const loginSchema = z.object({
  password: z.string().min(1, 'Informe a palavra-passe'),
});

export async function POST(request: NextRequest) {
  const limited = checkRateLimit(request, 'admin-login', 8, 15 * 60 * 1000);
  if (limited) return limited;

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Informe a palavra-passe de administrador.' },
        { status: 400 }
      );
    }

    if (!verifyPassword(parsed.data.password)) {
      return NextResponse.json(
        { error: 'Palavra-passe incorreta.' },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set({
      ...buildSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (error) {
    console.error('POST /api/auth/login error:', error);
    return NextResponse.json(
      { error: 'Erro ao iniciar sessão.' },
      { status: 500 }
    );
  }
}
