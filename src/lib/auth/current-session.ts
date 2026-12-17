/**
 * Sessão do navegador: identificador do cookie e access token no servidor.
 *
 * @module current-session
 * @author presencia.com.br
 */
import { ApiError } from '@/lib/api/errors';
import { WebAuthError } from '@usepresencia/auth/web';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import 'server-only';
import { SESSION_ENDED_PATH } from './paths';
import { webAuth } from './web-auth';

const UNAVAILABLE = 'O login está indisponível no momento. Tente novamente.';

/**
 * Entrega um access token válido da sessão; sem sessão leva à página de sessão encerrada.
 *
 * @throws ApiError 503 se o login central ou o Redis estiverem indisponíveis
 */
export async function accessToken(): Promise<string> {
    const store = await cookies();
    const auth = webAuth();
    const sessionId = store.get(auth.sessionCookieName)?.value;
    try {
        return await auth.getAccessToken(sessionId);
    } catch (error) {
        if (!(error instanceof WebAuthError && error.code === 'SESSION_ENDED')) {
            throw new ApiError(503, 'AUTH_UNAVAILABLE', UNAVAILABLE);
        }
    }
    redirect(SESSION_ENDED_PATH);
}
