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
    REQUEST_PATH_HEADER,
    safeReturnTo,
    SESSION_ENDED_PATH,
    tenantLoginPath,
} from '@/lib/auth/paths';
import { sessionCookieName } from '@/lib/auth/session-cookie-name';
import { tenantId } from '@/lib/auth/tenant-cookie';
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
 * Grava o caminho pedido no cabeçalho `x-nodu-path` para as páginas do servidor.
 */
export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    const requested = pathname + search;
    if (!isPublic(pathname)) {
        const { APP_URL, AUTH_CLIENT_ID } = serverEnv();
        if (!request.cookies.get(sessionCookieName(APP_URL, AUTH_CLIENT_ID))) {
            return NextResponse.redirect(new URL(loginFor(request), APP_URL));
        }
    }

    const headers = new Headers(request.headers);
    headers.set(REQUEST_PATH_HEADER, requested);
    return NextResponse.next({ request: { headers } });
}

export const config = {
    matcher: ['/((?!_next/static|_next/image).*)'],
};
