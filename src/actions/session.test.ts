/**
 * Testes da ação de sair.
 *
 * @module session.test
 * @author presencia.com.br
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const logout = vi.fn();
const setCookie = vi.fn();
const redirect = vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
});
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/web-auth', () => ({
    webAuth: () => ({ logout, sessionCookieName: 'web-nodu-session' }),
}));
vi.mock('next/headers', () => ({
    cookies: async () => ({ get: () => ({ value: 'sid' }), set: setCookie }),
}));
vi.mock('next/navigation', () => ({ redirect }));

const { logoutAction } = await import('./session');

describe('logoutAction', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    it('RF-002: grava o cookie de saída e vai ao logout do login central', async () => {
        logout.mockResolvedValue({
            url: 'https://auth.example/logout',
            cookie: { name: 'web-nodu-session', value: '', options: { maxAge: 0 } },
        });
        await expect(logoutAction()).rejects.toThrow('REDIRECT:https://auth.example/logout');
        expect(logout).toHaveBeenCalledWith('sid');
        expect(setCookie).toHaveBeenCalledWith('web-nodu-session', '', { maxAge: 0 });
    });

    it('falha ao sair leva a /erro-de-acesso?motivo=saida', async () => {
        logout.mockRejectedValue(new Error('fora do ar'));
        await expect(logoutAction()).rejects.toThrow('REDIRECT:/erro-de-acesso?motivo=saida');
    });
});
