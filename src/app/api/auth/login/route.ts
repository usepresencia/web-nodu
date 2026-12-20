/**
 * Rota que inicia o login no login central.
 *
 * @module route
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { accessErrorPath, safeReturnTo } from '@/lib/auth/paths';
import { TENANT_COOKIE, tenantId } from '@/lib/auth/tenant-cookie';
import { webAuth } from '@/lib/auth/web-auth';
import { correlationIdOf } from '@/lib/correlation';
import { logError } from '@/lib/log';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Redireciona ao login central levando o caminho interno de volta, se houver, e a empresa: a de
 * `empresa` na query ou, sem ela, a última usada (cookie `nodu-tenant`).
 */
export async function GET(request: NextRequest) {
    const returnTo = safeReturnTo(request.nextUrl.searchParams.get('returnTo') ?? undefined);
    const tenant =
        tenantId(request.nextUrl.searchParams.get('empresa') ?? undefined) ??
        tenantId(request.cookies.get(TENANT_COOKIE)?.value);
    try {
        const { url, cookie } = await webAuth().startLogin({ returnTo, tenant });
        const response = NextResponse.redirect(url);
        response.cookies.set(cookie.name, cookie.value, cookie.options);
        return response;
    } catch (error) {
        logError('Falha ao iniciar o login', {
            route: '/api/auth/login',
            correlationId: correlationIdOf(request.headers),
            error,
        });
        return NextResponse.redirect(serverEnv().APP_URL + accessErrorPath('indisponivel'));
    }
}
