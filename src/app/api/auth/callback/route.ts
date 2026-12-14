/**
 * Rota de retorno do login central: abre a sessão.
 *
 * @module route
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import {
    ACCESS_DENIED_PATH,
    accessErrorPath,
    authProductsUrl,
    isSafeInternalPath,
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

/**
 * Confirma na api-nodu o acesso de quem acabou de entrar, o que também cria o perfil e grava o
 * membro da NODU que a tela de produtos do auth lê. Só o acesso negado muda o destino: com a API
 * fora do ar, a pessoa segue para a tela de produtos.
 */
async function accessDenied(sessionId: string): Promise<boolean> {
    try {
        const response = await fetch(`${serverEnv().NODU_API_URL}/me`, {
            headers: {
                Authorization: `Bearer ${await webAuth().getAccessToken(sessionId)}`,
                Accept: 'application/json',
            },
            cache: 'no-store',
        });
        if (response.status !== 403) return false;
        const body = (await response.json().catch(() => ({}))) as { code?: unknown };
        return body.code === 'ACCESS_NOT_GRANTED';
    } catch (error) {
        console.error(`Falha ao confirmar o acesso depois do login: ${(error as Error).name}`);
        return false;
    }
}

/** Caminho pedido antes do login, se for interno e não for a raiz do site. */
const requestedPath = (returnTo: string | undefined) =>
    returnTo && returnTo !== '/' && isSafeInternalPath(returnTo) ? returnTo : undefined;

/**
 * Conclui o login e grava os cookies da sessão. Volta para a página pedida; sem uma, vai à tela
 * de produtos do login central, onde a pessoa escolhe a empresa e abre a NODU.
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
        const destination = requested
            ? new URL(requested, appUrl)
            : (await accessDenied(sessionId))
              ? new URL(ACCESS_DENIED_PATH, appUrl)
              : authProductsUrl(AUTH_ISSUER);
        const response = NextResponse.redirect(destination);
        cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        return response;
    } catch (error) {
        return NextResponse.redirect(appUrl + failurePath(error));
    }
}
