/**
 * Sessão exigida pelas páginas da área logada.
 *
 * @module session
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { ACCESS_NOT_GRANTED, ApiError } from '@/lib/api/errors';
import { meSchema, type Me } from '@/lib/api/schemas/me';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import 'server-only';
import { ACCESS_DENIED_PATH } from './paths';

/**
 * Confirma a sessão na api-nodu a cada requisição e devolve o próprio perfil; `null` quando o acesso
 * não está liberado na empresa da sessão.
 */
export const sessionProfile = cache(async (): Promise<Me | null> => {
    try {
        return await apiFetch('/me', meSchema);
    } catch (error) {
        if (error instanceof ApiError && error.code === ACCESS_NOT_GRANTED) return null;
        throw error;
    }
});

/**
 * Confirma a sessão na api-nodu a cada requisição e devolve o próprio perfil.
 * Acesso não liberado leva à página de acesso negado.
 */
export const requireSession = cache(async (): Promise<Me> => {
    const me = await sessionProfile();
    if (!me) redirect(ACCESS_DENIED_PATH);
    return me;
});
