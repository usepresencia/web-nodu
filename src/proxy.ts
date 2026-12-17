/**
 * Proxy de sessão: manda ao login quem abre a área logada sem o cookie de sessão.
 *
 * @module proxy
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import {
    ACCESS_DENIED_PATH,
    ACCESS_ERROR_PATH,
    HOME_PATH,
    LOGIN_PATH,
    loginPath,
    safeReturnTo,
    SESSION_ENDED_PATH,
    tenantLoginPath,
} from '@/lib/auth/paths';
import { sessionCookieName } from '@/lib/auth/session-cookie-name';
import { tenantId } from '@/lib/auth/tenant-cookie';
import { CORRELATION_HEADER } from '@/lib/correlation';
import { clientIp } from '@/lib/security/client-ip';
import { hitRateLimit } from '@/lib/security/rate-limit';
import { securityHeaders } from '@/lib/security/security-headers';
import { TOO_MANY_REQUESTS_MESSAGE } from '@/lib/security/too-many-requests';
import { tooManyRequestsHtml } from '@/lib/security/too-many-requests-page';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_PREFIXES = [
    LOGIN_PATH.slice(0, LOGIN_PATH.lastIndexOf('/') + 1),
    '/api/health',
    SESSION_ENDED_PATH,
    ACCESS_ERROR_PATH,
    ACCESS_DENIED_PATH,
    '/brand/',
    '/robots.txt',
    '/icon.svg',
    '/favicon.ico',
];

const LOGIN_RATE_LIMIT = { scope: 'login', limit: 30, windowSeconds: 60 };
const ACTION_RATE_LIMIT = { scope: 'action', limit: 120, windowSeconds: 60 };

/** Login conta no limite de login; Server Action (cabeçalho `next-action`) no de ações; o resto não conta. */
function rateLimitFor(request: NextRequest) {
    if (request.nextUrl.pathname === LOGIN_PATH) return LOGIN_RATE_LIMIT;
    if (request.headers.has('next-action')) return ACTION_RATE_LIMIT;
    return undefined;
}

/** Navegação de página (digitou, clicou em link ou enviou formulário), não `fetch`. */
const isPageNavigation = (request: NextRequest) =>
    request.headers.get('sec-fetch-mode') === 'navigate' ||
    (request.headers.get('accept') ?? '').includes('text/html');

const isPublic = (pathname: string) => PUBLIC_PREFIXES.some(prefix => pathname.startsWith(prefix));

/**
 * Login de quem chega sem sessão. Na raiz com `empresa` válida (a tela de produtos do login central
 * leva a `/?empresa=<id>`), o login já vai com essa empresa; senão leva o caminho pedido de volta.
 */
function loginFor(request: NextRequest): string {
    const { pathname, search, searchParams } = request.nextUrl;
    const tenant =
        pathname === '/' ? tenantId(searchParams.get('empresa') ?? undefined) : undefined;
    return tenant ? tenantLoginPath(tenant, HOME_PATH) : loginPath(safeReturnTo(pathname + search));
}

/**
 * Checagem otimista de sessão (só a presença do cookie); quem autoriza é a api-nodu.
 * Toda resposta leva os cabeçalhos de segurança e o correlationId do pedido; o nonce, a CSP e o
 * correlationId também vão no pedido repassado (o Next tira dele o nonce, e os logs, o id).
 */
export async function proxy(request: NextRequest) {
    const { APP_URL, AUTH_CLIENT_ID, AUTH_ISSUER } = serverEnv();
    const nonce = btoa(crypto.randomUUID());
    // Sempre novo: um id vindo de fora não entra nos logs.
    const correlationId = crypto.randomUUID();
    const headers = securityHeaders({
        nonce,
        production: process.env.NODE_ENV === 'production',
        authOrigin: new URL(AUTH_ISSUER).origin,
    });

    const respond = (response: NextResponse) => {
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
        response.headers.set(CORRELATION_HEADER, correlationId);
        return response;
    };

    const rule = rateLimitFor(request);
    if (rule) {
        const { allowed, retryAfterSeconds } = await hitRateLimit(
            `web-nodu:rl:${rule.scope}:${clientIp(request.headers)}`,
            rule.limit,
            rule.windowSeconds,
            correlationId,
        );
        if (!allowed) {
            const init = { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } };
            // O cliente do Next só repassa a mensagem de uma Server Action que falha com
            // `text/plain` exato (o error.tsx a reconhece); qualquer outro formato vira erro genérico.
            if (request.headers.has('next-action')) {
                return respond(
                    new NextResponse(TOO_MANY_REQUESTS_MESSAGE, {
                        ...init,
                        headers: { ...init.headers, 'Content-Type': 'text/plain' },
                    }),
                );
            }
            return respond(
                isPageNavigation(request)
                    ? new NextResponse(tooManyRequestsHtml(nonce), {
                          ...init,
                          headers: { ...init.headers, 'Content-Type': 'text/html; charset=utf-8' },
                      })
                    : NextResponse.json(
                          { code: 'TOO_MANY_REQUESTS', message: TOO_MANY_REQUESTS_MESSAGE },
                          init,
                      ),
            );
        }
    }

    if (
        !isPublic(request.nextUrl.pathname) &&
        !request.cookies.get(sessionCookieName(APP_URL, AUTH_CLIENT_ID))
    ) {
        return respond(NextResponse.redirect(new URL(loginFor(request), APP_URL)));
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-nonce', nonce);
    requestHeaders.set(CORRELATION_HEADER, correlationId);
    requestHeaders.set('Content-Security-Policy', headers['Content-Security-Policy']);
    return respond(NextResponse.next({ request: { headers: requestHeaders } }));
}

export const config = {
    matcher: ['/((?!_next/static|_next/image).*)'],
};
