/**
 * Testes do token da sessão atual.
 *
 * @module current-session.test
 * @author presencia.com.br
 */
import { WebAuthError } from '@usepresencia/auth/web';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const getAccessToken = vi.fn();
const redirect = vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
});
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('next/headers', () => ({
    cookies: async () => ({ get: () => ({ value: 'sid' }) }),
}));
vi.mock('./web-auth', () => ({
    webAuth: () => ({ getAccessToken, sessionCookieName: 'web-nodu-session' }),
}));

const { accessToken } = await import('./current-session');

describe('accessToken', () => {
    beforeEach(() => {
        getAccessToken.mockReset();
    });

    it('entrega o token da sessão do cookie', async () => {
        getAccessToken.mockResolvedValue('tok');
        await expect(accessToken()).resolves.toBe('tok');
        expect(getAccessToken).toHaveBeenCalledWith('sid');
    });

    it('sessão encerrada leva à página de sessão expirada', async () => {
        getAccessToken.mockRejectedValue(new WebAuthError('SESSION_ENDED'));
        await expect(accessToken()).rejects.toThrow('REDIRECT:/sessao-expirada');
    });

    it('login indisponível vira ApiError 503', async () => {
        getAccessToken.mockRejectedValue(new WebAuthError('AUTH_UNAVAILABLE'));
        await expect(accessToken()).rejects.toMatchObject({
            status: 503,
            code: 'AUTH_UNAVAILABLE',
            message: 'Não foi possível falar com o login central. Tente de novo.',
        });
    });
});
