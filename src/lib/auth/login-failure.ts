/**
 * Destinos das falhas de login.
 *
 * @module login-failure
 * @author presencia.com.br
 */
import { logError } from '@/lib/log';
import { WebAuthError } from '@usepresencia/auth/web';
import { NextResponse } from 'next/server';
import { ACCESS_DENIED_PATH, CALLBACK_PATH, accessErrorPath } from './paths';
import { TENANT_COOKIE, tenantId } from './tenant-cookie';
/** Redireciona a falha e remove o cookie da empresa recusada quando coincidente. */
export function loginFailureRedirect(
    error: unknown,
    appUrl: string,
    productsUrl: string,
    lastTenant: string | undefined,
    correlationId: string | undefined,
): NextResponse {
    const code = error instanceof WebAuthError ? error.code : undefined;
    if (code === 'TENANT_REQUIRED') return NextResponse.redirect(productsUrl);
    const denied = code === 'ACCESS_DENIED' ? (error as WebAuthError).tenant : undefined;
    if (denied) {
        const response = NextResponse.redirect(productsUrl);
        if (lastTenant && lastTenant === tenantId(denied)) response.cookies.delete(TENANT_COOKIE);
        return response;
    }
    if (code === 'LOGIN_INVALID') return NextResponse.redirect(appUrl + accessErrorPath('login'));
    if (code === 'ACCESS_DENIED') return NextResponse.redirect(appUrl + ACCESS_DENIED_PATH);
    logError('Falha ao concluir o login', {
        route: CALLBACK_PATH,
        correlationId,
        error,
    });
    return NextResponse.redirect(appUrl + accessErrorPath('indisponivel'));
}
