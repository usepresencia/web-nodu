/**
 * Testes da ação de sair.
 *
 * @module session.test
 * @author presencia.com.br
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const logout = vi.fn();
const setCookie = vi.fn();
const deleteCookie = vi.fn();
const browserCookies = [
    { name: 'web-nodu-session', value: 'sid' },
    { name: 'web-nodu-tx-a0063821f1fcc9f9', value: 'tx' },
    { name: 'nodu-tenant', value: '581f4c2d-ef6a-40a2-916e-d90740d49a45' },
    { name: '_session', value: 'do-login-central' },
];
const redirect = vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
});
vi.mock('server-only', () => ({}));
vi.mock('@/config/env.server', () => ({ serverEnv: () => ({ AUTH_CLIENT_ID: 'web-nodu' }) }));
vi.mock('@/lib/auth/web-auth', () => ({
    webAuth: () => ({ logout, sessionCookieName: 'web-nodu-session' }),
}));
vi.mock('@/lib/correlation', () => ({ currentCorrelationId: async () => 'corr-logout' }));
vi.mock('next/headers', () => ({
    cookies: async () => ({
        get: () => ({ value: 'sid' }),
        getAll: () => browserCookies,
        set: setCookie,
        delete: deleteCookie,
    }),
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

    it('apaga todos os cookies da NODU, inclusive a última empresa, e deixa os de outros sites', async () => {
        logout.mockResolvedValue({
            url: 'https://auth.example/logout',
            cookie: { name: 'web-nodu-session', value: '', options: { maxAge: 0 } },
        });
        await expect(logoutAction()).rejects.toThrow('REDIRECT:https://auth.example/logout');
        expect(deleteCookie.mock.calls.map(([name]) => name).sort()).toEqual([
            'nodu-tenant',
            'web-nodu-tx-a0063821f1fcc9f9',
        ]);
    });

    it('falha ao sair leva a /erro-de-acesso?motivo=saida', async () => {
        logout.mockRejectedValue(new Error('fora do ar'));
        await expect(logoutAction()).rejects.toThrow('REDIRECT:/erro-de-acesso?motivo=saida');
        expect(JSON.parse(String(vi.mocked(console.error).mock.calls[0]?.[0]))).toMatchObject({
            route: 'logoutAction',
            correlationId: 'corr-logout',
        });
    });
});
