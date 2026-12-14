/**
 * Rota de retorno do login central: abre a sessão.
 *
 * @module route
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { requestApi, toApiError } from '@/lib/api/client';
import { ACCESS_NOT_GRANTED, EMAIL_NOT_VERIFIED } from '@/lib/api/errors';
import {
    ACCESS_DENIED_PATH,
    accessErrorPath,
    authProductsUrl,
    CONFIRM_EMAIL_PATH,
    safeReturnTo,
} from '@/lib/auth/paths';
import { webAuth } from '@/lib/auth/web-auth';
import { WebAuthError } from '@usepresencia/auth/web';
import { NextResponse, type NextRequest } from 'next/server';

function failurePath(error: unknown): string {
    const code = error instanceof WebAuthError ? error.code : undefined;
    if (code === 'LOGIN_INVALID') return accessErrorPath('login');
    if (code === 'ACCESS_DENIED') return ACCESS_DENIED_PATH;
    console.error(`Falha ao concluir o login: ${(error as Error).name}`);
    return accessErrorPath('indisponivel');
}

const MAX_IP = 64;
const MAX_USER_AGENT = 512;

/**
 * Dados da requisição que a api-nodu guarda com o login; o que faltar é omitido. O IP é o primeiro
 * valor de `x-forwarded-for` (o Traefik sobrescreve o que vem de origem não confiável) e serve só
 * como informação do registro: nenhuma decisão de acesso depende dele.
 */
function accessOrigin(request: NextRequest): { ip?: string; userAgent?: string } {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    const userAgent = request.headers.get('user-agent');
    return {
        ...(ip ? { ip: ip.slice(0, MAX_IP) } : {}),
        ...(userAgent ? { userAgent: userAgent.slice(0, MAX_USER_AGENT) } : {}),
    };
}

/**
 * Registra na api-nodu o login de quem acabou de entrar (IP e navegador), o que também confirma o
 * acesso, cria o perfil e grava o membro da NODU que a tela de produtos do auth lê. Devolve se o
 * acesso foi negado ou o e-mail ainda não foi confirmado (página de destino). Só isso muda o
 * destino: qualquer outra falha é registrada pelo nome do erro e ignorada, e a pessoa segue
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
        if (code === ACCESS_NOT_GRANTED) return ACCESS_DENIED_PATH;
        return code === EMAIL_NOT_VERIFIED ? CONFIRM_EMAIL_PATH : null;
    } catch (error) {
        console.error(`Falha ao registrar o login: ${(error as Error).name}`);
        return null;
    }
}

/** Caminho pedido antes do login, se for interno e não for a raiz do site. */
const requestedPath = (returnTo: string | undefined) =>
    returnTo === '/' ? undefined : safeReturnTo(returnTo);

/**
 * Conclui o login, grava os cookies da sessão e registra o login na api-nodu. Acesso não liberado e
 * e-mail não confirmado vencem o caminho pedido e vão às suas páginas; senão volta para a página
 * pedida ou, sem uma, para a tela de produtos do login central, onde a pessoa escolhe a empresa.
 */
export async function GET(request: NextRequest) {
    const { APP_URL: appUrl, AUTH_ISSUER } = serverEnv();
    try {
        const { sessionId, cookies, returnTo } = await webAuth().finishLogin({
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
        return response;
    } catch (error) {
        return NextResponse.redirect(appUrl + failurePath(error));
    }
}
