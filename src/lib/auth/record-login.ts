/**
 * Registro de acesso após o login.
 *
 * @module record-login
 * @author presencia.com.br
 */
import { requestApi, toApiError } from '@/lib/api/client';
import { ACCESS_NOT_GRANTED } from '@/lib/api/errors';
import { ACCESS_DENIED_PATH, CALLBACK_PATH } from '@/lib/auth/paths';
import { webAuth } from '@/lib/auth/web-auth';
import { correlationIdOf } from '@/lib/correlation';
import { logError } from '@/lib/log';
import { clientIp } from '@/lib/security/client-ip';
import { type NextRequest } from 'next/server';

const MAX_IP = 64;
const MAX_USER_AGENT = 512;

/** Extrai IP e navegador, omitindo ausências e limitando seus tamanhos. */
function accessOrigin(request: NextRequest): { ip?: string; userAgent?: string } {
    const address = clientIp(request.headers);
    const ip = address === 'unknown' ? undefined : address;
    const userAgent = request.headers.get('user-agent');
    return {
        ...(ip ? { ip: ip.slice(0, MAX_IP) } : {}),
        ...(userAgent ? { userAgent: userAgent.slice(0, MAX_USER_AGENT) } : {}),
    };
}

/** Registra o login e devolve o destino de recusa da API, tolerando falhas técnicas. */
export async function recordLogin(sessionId: string, request: NextRequest): Promise<string | null> {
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
            route: CALLBACK_PATH,
            correlationId: correlationIdOf(request.headers),
            error,
        });
        return null;
    }
}
