/**
 * Proxy de sessão: manda ao login quem abre a área logada sem o cookie de sessão.
 *
 * @module proxy
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { isSafeInternalPath, loginPath, REQUEST_PATH_HEADER } from '@/lib/auth/paths';
import { sessionCookieName } from '@/lib/auth/session-cookie-name';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_PREFIXES = [
    '/api/auth/',
    '/api/health',
    '/sessao-expirada',
    '/erro-de-acesso',
    '/acesso-negado',
    '/c/',
    '/brand/',
    '/robots.txt',
    '/icon.svg',
    '/favicon.ico',
];

const isPublic = (pathname: string) => PUBLIC_PREFIXES.some(prefix => pathname.startsWith(prefix));

/**
 * Checagem otimista de sessão (só a presença do cookie); quem autoriza é a api-nodu.
 * Grava o caminho pedido no cabeçalho `x-nodu-path` para as páginas do servidor.
 */
export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    const requested = pathname + search;
    const { APP_URL, AUTH_CLIENT_ID } = serverEnv();

    if (!isPublic(pathname) && !request.cookies.get(sessionCookieName(APP_URL, AUTH_CLIENT_ID))) {
        const returnTo = isSafeInternalPath(requested) ? requested : undefined;
        return NextResponse.redirect(new URL(loginPath(returnTo), APP_URL));
    }

    const headers = new Headers(request.headers);
    headers.set(REQUEST_PATH_HEADER, requested);
    return NextResponse.next({ request: { headers } });
}

export const config = {
    matcher: ['/((?!_next/static|_next/image).*)'],
};
