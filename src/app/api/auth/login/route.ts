/**
 * Rota que inicia o login no login central.
 *
 * @module route
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { accessErrorPath, isSafeInternalPath } from '@/lib/auth/paths';
import { webAuth } from '@/lib/auth/web-auth';
import { NextResponse, type NextRequest } from 'next/server';

/** Redireciona ao login central levando o caminho interno de volta, se houver. */
export async function GET(request: NextRequest) {
    const requested = request.nextUrl.searchParams.get('returnTo') ?? '';
    const returnTo = isSafeInternalPath(requested) ? requested : undefined;
    try {
        const { url, cookie } = await webAuth().startLogin({ returnTo });
        const response = NextResponse.redirect(url);
        response.cookies.set(cookie.name, cookie.value, cookie.options);
        return response;
    } catch (error) {
        console.error(`Falha ao iniciar o login: ${(error as Error).name}`);
        return NextResponse.redirect(serverEnv().APP_URL + accessErrorPath('indisponivel'));
    }
}
