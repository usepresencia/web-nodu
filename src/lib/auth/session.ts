/**
 * Sessão exigida pelas páginas da área logada.
 *
 * @module session
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { ACCESS_NOT_GRANTED, ApiError, EMAIL_NOT_VERIFIED } from '@/lib/api/errors';
import { meSchema, type Me } from '@/lib/api/schemas/me';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import 'server-only';
import { ACCESS_DENIED_PATH, CONFIRM_EMAIL_PATH } from './paths';

/**
 * Confirma a sessão na api-nodu a cada requisição e devolve o próprio perfil.
 * Acesso não liberado leva à página de acesso negado; e-mail não verificado, à de confirmação.
 */
export const requireSession = cache(async (): Promise<Me> => {
    try {
        return await apiFetch('/me', meSchema);
    } catch (error) {
        if (error instanceof ApiError && error.code === ACCESS_NOT_GRANTED) {
            redirect(ACCESS_DENIED_PATH);
        }
        if (error instanceof ApiError && error.code === EMAIL_NOT_VERIFIED) {
            redirect(CONFIRM_EMAIL_PATH);
        }
        throw error;
    }
});
