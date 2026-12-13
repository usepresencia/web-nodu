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
    HOME_PATH,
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

/** Conclui o login, grava os cookies da sessão e volta para a página pedida ou para o início. */
export async function GET(request: NextRequest) {
    const appUrl = serverEnv().APP_URL;
    try {
        const { cookies, returnTo } = await webAuth().finishLogin({
            callbackUrl: `${appUrl}/api/auth/callback${request.nextUrl.search}`,
            cookies: Object.fromEntries(
                request.cookies.getAll().map(({ name, value }) => [name, value]),
            ),
        });
        const destination = returnTo && isSafeInternalPath(returnTo) ? returnTo : HOME_PATH;
        const response = NextResponse.redirect(new URL(destination, appUrl));
        cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        return response;
    } catch (error) {
        return NextResponse.redirect(appUrl + failurePath(error));
    }
}
