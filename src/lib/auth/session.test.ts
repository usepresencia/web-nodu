/**
 * Testes da sessão exigida pelas páginas.
 *
 * @module session.test
 * @author presencia.com.br
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const apiFetch = vi.fn();
const redirect = vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
});
vi.mock('server-only', () => ({}));
vi.mock('react', async importOriginal => ({
    ...(await importOriginal<typeof import('react')>()),
    cache: <T>(fn: T) => fn,
}));
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@/lib/api/client', () => ({ apiFetch }));

const { ApiError } = await import('@/lib/api/errors');
const { requireSession, sessionProfile } = await import('./session');

describe('requireSession', () => {
    beforeEach(() => {
        apiFetch.mockReset();
    });

    it('devolve o perfil da API', async () => {
        apiFetch.mockResolvedValue({ name: 'Ana' });
        await expect(requireSession()).resolves.toEqual({ name: 'Ana' });
        expect(apiFetch).toHaveBeenCalledWith('/me', expect.anything());
    });

    it('RF-006: acesso não liberado leva a /acesso-negado', async () => {
        apiFetch.mockRejectedValue(new ApiError(403, 'ACCESS_NOT_GRANTED', 'x'));
        await expect(requireSession()).rejects.toThrow('REDIRECT:/acesso-negado');
    });

    it('o antigo EMAIL_NOT_VERIFIED sobe sem redirecionar', async () => {
        apiFetch.mockRejectedValue(new ApiError(403, 'EMAIL_NOT_VERIFIED', 'x'));
        await expect(requireSession()).rejects.toMatchObject({ code: 'EMAIL_NOT_VERIFIED' });
    });

    it('outros erros sobem sem redirecionar', async () => {
        apiFetch.mockRejectedValue(new ApiError(503, 'AUTH_UNAVAILABLE', 'x'));
        await expect(requireSession()).rejects.toMatchObject({ code: 'AUTH_UNAVAILABLE' });
    });
});

describe('sessionProfile', () => {
    beforeEach(() => {
        apiFetch.mockReset();
        redirect.mockClear();
    });

    it('devolve o perfil da API', async () => {
        apiFetch.mockResolvedValue({ name: 'Ana' });
        await expect(sessionProfile()).resolves.toEqual({ name: 'Ana' });
    });

    it('acesso não liberado devolve null, sem redirecionar', async () => {
        apiFetch.mockRejectedValue(new ApiError(403, 'ACCESS_NOT_GRANTED', 'x'));
        await expect(sessionProfile()).resolves.toBeNull();
        expect(redirect).not.toHaveBeenCalled();
    });

    it('outros erros sobem', async () => {
        apiFetch.mockRejectedValue(new ApiError(503, 'AUTH_UNAVAILABLE', 'x'));
        await expect(sessionProfile()).rejects.toMatchObject({ code: 'AUTH_UNAVAILABLE' });
    });
});
