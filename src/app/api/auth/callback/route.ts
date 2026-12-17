/**
 * Rota de retorno do login central: abre a sessão.
 *
 * @module route
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { requestApi, toApiError } from '@/lib/api/client';
import { ACCESS_NOT_GRANTED } from '@/lib/api/errors';
import {
    ACCESS_DENIED_PATH,
    accessErrorPath,
    authProductsUrl,
    safeReturnTo,
} from '@/lib/auth/paths';
import { TENANT_COOKIE, tenantCookieOptions, tenantId } from '@/lib/auth/tenant-cookie';
import { webAuth } from '@/lib/auth/web-auth';
import { correlationIdOf } from '@/lib/correlation';
import { logError } from '@/lib/log';
import { clientIp } from '@/lib/security/client-ip';
import { WebAuthError } from '@usepresencia/auth/web';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Destino de um login que falhou. Sem empresa escolhida (`TENANT_REQUIRED`) ou com a empresa
 * recusada (`ACCESS_DENIED` com `tenant`, que também apaga o `nodu-tenant` quando ele é a empresa
 * recusada), a pessoa escolhe na tela de produtos; nunca se tenta de novo sozinho, para não entrar
 * em laço.
 */
function failure(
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
        route: '/api/auth/callback',
        correlationId,
        error,
    });
    return NextResponse.redirect(appUrl + accessErrorPath('indisponivel'));
}

const MAX_IP = 64;
const MAX_USER_AGENT = 512;

/**
 * Dados da requisição que a api-nodu guarda com o login; o que faltar é omitido. O IP é o último
 * valor de `x-forwarded-for` (`clientIp()`, o mesmo do limite de tentativas) e serve só como
 * informação do registro: nenhuma decisão de acesso depende dele.
 */
function accessOrigin(request: NextRequest): { ip?: string; userAgent?: string } {
    const address = clientIp(request.headers);
    const ip = address === 'unknown' ? undefined : address;
    const userAgent = request.headers.get('user-agent');
    return {
        ...(ip ? { ip: ip.slice(0, MAX_IP) } : {}),
        ...(userAgent ? { userAgent: userAgent.slice(0, MAX_USER_AGENT) } : {}),
    };
}

/**
 * Registra na api-nodu o login de quem acabou de entrar (IP e navegador), o que também confirma o
 * vínculo com a NODU e cria o perfil. Devolve a página de acesso negado quando a api-nodu recusa.
 * Só isso muda o destino: qualquer outra falha é registrada pelo nome do erro e ignorada, e a pessoa segue
 * normalmente (RN-036).
 */
async function recordLogin(sessionId: string, request: NextRequest): Promise<string | null> {
    try {
        const response = await requestApi('/accesses', await webAuth().getAccessToken(sessionId), {
            method: 'POST',
            body: accessOrigin(request),
        });
        if (response.ok) return null;
        const { code } = await toApiError(response);
        return code === ACCESS_NOT_GRANTED ? ACCESS_DENIED_PATH : null;
    } catch (error) {
        logError('Falha ao registrar o login', {
            route: '/api/auth/callback',
            correlationId: correlationIdOf(request.headers),
            error,
        });
        return null;
    }
}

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
            callbackUrl: `${appUrl}/api/auth/callback${request.nextUrl.search}`,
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
        return failure(
            error,
            appUrl,
            authProductsUrl(AUTH_ISSUER),
            tenantId(request.cookies.get(TENANT_COOKIE)?.value),
            correlationIdOf(request.headers),
        );
    }
}
