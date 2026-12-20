/**
 * Proxy de sessão: manda ao login quem abre a área logada sem o cookie de sessão.
 *
 * @module proxy
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { HOME_PATH, loginPath, safeReturnTo, tenantLoginPath } from '@/lib/auth/paths';
import { isPublicPath } from '@/lib/auth/public-paths';
import { sessionCookieName } from '@/lib/auth/session-cookie-name';
import { tenantId } from '@/lib/auth/tenant-cookie';
import { CORRELATION_HEADER } from '@/lib/correlation';
import { clientIp } from '@/lib/security/client-ip';
import { hitRateLimit } from '@/lib/security/rate-limit';
import { rateLimitFor } from '@/lib/security/rate-limit-rules';
import { securityHeaders } from '@/lib/security/security-headers';
import { tooManyRequestsResponse } from '@/lib/security/too-many-requests-response';
import { NextResponse, type NextRequest } from 'next/server';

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
            return respond(tooManyRequestsResponse(request, nonce, retryAfterSeconds));
        }
    }

    if (
        !isPublicPath(request.nextUrl.pathname) &&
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
