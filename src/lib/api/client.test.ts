/**
 * Testes do cliente da api-nodu no servidor.
 *
 * @module client.test
 * @author presencia.com.br
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const redirect = vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
});
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@/config/env.server', () => ({
    serverEnv: () => ({ NODU_API_URL: 'http://api.test/api/v1' }),
}));
vi.mock('@/lib/auth/current-session', () => ({
    accessToken: async () => 'tok',
    sessionEndedFromHere: async () => '/sessao-expirada?returnTo=%2Finicio',
}));

const { apiFetch } = await import('./client');
const { ApiError } = await import('./errors');

const fetchMock = vi.fn();
const reply = (status: number, body?: unknown) =>
    new Response(body === undefined ? null : JSON.stringify(body), { status });

describe('apiFetch', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
        fetchMock.mockReset();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('RNF-002: chama a API no servidor com o token da sessão', async () => {
        fetchMock.mockResolvedValue(reply(200, { ok: true }));
        await expect(apiFetch('/me', z.object({ ok: z.boolean() }))).resolves.toEqual({ ok: true });
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toBe('http://api.test/api/v1/me');
        expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
    });

    it('envia corpo JSON nas escritas', async () => {
        fetchMock.mockResolvedValue(reply(200, { ok: true }));
        await apiFetch('/me', z.object({ ok: z.boolean() }), {
            method: 'PATCH',
            body: { name: 'Ana' },
        });
        const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(init.method).toBe('PATCH');
        expect(init.body).toBe('{"name":"Ana"}');
    });

    it('401 leva à página de sessão encerrada', async () => {
        fetchMock.mockResolvedValue(reply(401, { code: 'UNAUTHORIZED' }));
        await expect(apiFetch('/me', z.unknown())).rejects.toThrow(
            'REDIRECT:/sessao-expirada?returnTo=%2Finicio',
        );
    });

    it('erro da API vira ApiError com código, mensagem e erros por campo', async () => {
        fetchMock.mockResolvedValue(
            reply(400, {
                code: 'PROFILE_NAME_INVALID',
                message: 'Nome inválido',
                errors: { name: ['x'] },
            }),
        );
        await expect(apiFetch('/me', z.unknown())).rejects.toMatchObject({
            status: 400,
            code: 'PROFILE_NAME_INVALID',
            message: 'Nome inválido',
            fieldErrors: { name: ['x'] },
        });
    });

    it('resposta fora do contrato vira ApiError 502', async () => {
        fetchMock.mockResolvedValue(reply(200, { ok: 'sim' }));
        const error = await apiFetch('/me', z.object({ ok: z.boolean() })).catch((e: unknown) => e);
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({ status: 502, code: 'INVALID_RESPONSE' });
    });
});
