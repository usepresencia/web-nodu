/**
 * Regras de limite por requisição.
 *
 * @module rate-limit-rules
 * @author presencia.com.br
 */
import { LOGIN_PATH } from '@/lib/auth/paths';
import type { NextRequest } from 'next/server';
const LOGIN_RATE_LIMIT = { scope: 'login', limit: 30, windowSeconds: 60 };
const ACTION_RATE_LIMIT = { scope: 'action', limit: 120, windowSeconds: 60 };

/** Login conta no limite de login; Server Action (cabeçalho `next-action`) no de ações; o resto não conta. */
export function rateLimitFor(request: NextRequest) {
    if (request.nextUrl.pathname === LOGIN_PATH) return LOGIN_RATE_LIMIT;
    if (request.headers.has('next-action')) return ACTION_RATE_LIMIT;
    return undefined;
}
