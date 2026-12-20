/**
 * Rota de retorno do login central: abre a sessão.
 *
 * @module route
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { loginFailureRedirect } from '@/lib/auth/login-failure';
import { authProductsUrl, CALLBACK_PATH, safeReturnTo } from '@/lib/auth/paths';
import { recordLogin } from '@/lib/auth/record-login';
import { TENANT_COOKIE, tenantCookieOptions, tenantId } from '@/lib/auth/tenant-cookie';
import { webAuth } from '@/lib/auth/web-auth';
import { correlationIdOf } from '@/lib/correlation';
import { NextResponse, type NextRequest } from 'next/server';

/** Caminho pedido antes do login, se for interno e não for a raiz do site. */
const requestedPath = (returnTo: string | undefined) =>
    returnTo === '/' ? undefined : safeReturnTo(returnTo);

/**
 * Conclui o login, grava os cookies da sessão e registra o login na api-nodu. Acesso não liberado
 * vence o caminho pedido e vai à sua página; senão volta para a página
 * pedida ou, sem uma, para a tela de produtos do login central, onde a pessoa escolhe a empresa.
 */
export async function GET(request: NextRequest) {
    const { APP_URL: appUrl, AUTH_ISSUER } = serverEnv();
    try {
        const { sessionId, cookies, returnTo, tenant } = await webAuth().finishLogin({
            callbackUrl: `${appUrl}${CALLBACK_PATH}${request.nextUrl.search}`,
            cookies: Object.fromEntries(
                request.cookies.getAll().map(({ name, value }) => [name, value]),
            ),
        });
        const requested = requestedPath(returnTo);
        const blocked = await recordLogin(sessionId, request);
        const destination = blocked
            ? new URL(blocked, appUrl)
            : requested
              ? new URL(requested, appUrl)
              : authProductsUrl(AUTH_ISSUER);
        const response = NextResponse.redirect(destination);
        cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        if (tenant) response.cookies.set(TENANT_COOKIE, tenant, tenantCookieOptions());
        return response;
    } catch (error) {
        return loginFailureRedirect(
            error,
            appUrl,
            authProductsUrl(AUTH_ISSUER),
            tenantId(request.cookies.get(TENANT_COOKIE)?.value),
            correlationIdOf(request.headers),
        );
    }
}
