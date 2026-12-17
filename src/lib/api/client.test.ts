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
vi.mock('@/lib/correlation', () => ({
    CORRELATION_HEADER: 'x-correlation-id',
    currentCorrelationId: async () => 'req-12345678',
}));
vi.mock('@/lib/auth/current-session', () => ({
    accessToken: async () => 'tok',
}));

const { apiFetch, apiSend } = await import('./client');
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

    it('envia o correlationId do pedido à api', async () => {
        fetchMock.mockResolvedValue(reply(200, { ok: true }));
        await apiFetch('/me', z.unknown());
        const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect((init.headers as Record<string, string>)['x-correlation-id']).toBe('req-12345678');
    });

    it('401 leva à página de sessão encerrada', async () => {
        fetchMock.mockResolvedValue(reply(401, { code: 'UNAUTHORIZED' }));
        await expect(apiFetch('/me', z.unknown())).rejects.toThrow('REDIRECT:/sessao-expirada');
    });

    it('erro da API vira ApiError com código e mensagem', async () => {
        fetchMock.mockResolvedValue(
            reply(400, { code: 'PROFILE_NAME_INVALID', message: 'Nome inválido' }),
        );
        await expect(apiFetch('/me', z.unknown())).rejects.toMatchObject({
            status: 400,
            code: 'PROFILE_NAME_INVALID',
            message: 'Nome inválido',
        });
    });

    it('resposta fora do contrato vira ApiError 502', async () => {
        fetchMock.mockResolvedValue(reply(200, { ok: 'sim' }));
        const error = await apiFetch('/me', z.object({ ok: z.boolean() })).catch((e: unknown) => e);
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({ status: 502, code: 'INVALID_RESPONSE' });
    });

    it('resposta 2xx que não é JSON vira ApiError 502', async () => {
        fetchMock.mockResolvedValue(new Response('<html>', { status: 200 }));
        await expect(apiFetch('/me', z.unknown())).rejects.toMatchObject({
            status: 502,
            code: 'INVALID_RESPONSE',
        });
    });
});

describe('apiSend', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
        fetchMock.mockReset();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('envia corpo JSON nas escritas', async () => {
        fetchMock.mockResolvedValue(reply(201, { id: '1' }));
        const result = await apiSend('/users', z.object({ id: z.string() }), {
            method: 'POST',
            body: { name: 'Ana' },
        });
        expect(result).toEqual({ id: '1' });
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toBe('http://api.test/api/v1/users');
        expect(init.method).toBe('POST');
        expect(init.body).toBe(JSON.stringify({ name: 'Ana' }));
        const headers = init.headers as Record<string, string>;
        expect(headers['Content-Type']).toBe('application/json');
        expect(headers.Authorization).toBe('Bearer tok');
    });

    it('envia PUT com corpo JSON', async () => {
        fetchMock.mockResolvedValue(reply(200, { version: 2 }));
        await apiSend('/config/brand', z.object({ version: z.number() }), {
            method: 'PUT',
            body: { value: null, version: 1 },
        });
        const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(init.method).toBe('PUT');
        expect(init.body).toBe(JSON.stringify({ value: null, version: 1 }));
    });

    it('aceita 204 sem corpo com z.undefined()', async () => {
        fetchMock.mockResolvedValue(reply(204));
        await expect(
            apiSend('/users/1', z.undefined(), { method: 'PATCH' }),
        ).resolves.toBeUndefined();
        const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(init.body).toBeUndefined();
        expect((init.headers as Record<string, string>)['Content-Type']).toBeUndefined();
    });

    it('401 leva à página de sessão encerrada', async () => {
        fetchMock.mockResolvedValue(reply(401, { code: 'UNAUTHORIZED' }));
        await expect(apiSend('/users', z.unknown(), { method: 'POST' })).rejects.toThrow(
            'REDIRECT:/sessao-expirada',
        );
    });

    it('erro da API vira ApiError com erros por campo', async () => {
        fetchMock.mockResolvedValue(
            reply(400, {
                code: 'VALIDATION_ERROR',
                message: 'Revise as informações.',
                errors: { name: ['Nome curto'], email: ['Inválido', 3] },
            }),
        );
        const error = await apiSend('/users', z.unknown(), { method: 'POST', body: {} }).catch(
            (e: unknown) => e,
        );
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({
            status: 400,
            code: 'VALIDATION_ERROR',
            fieldErrors: { name: ['Nome curto'], email: ['Inválido'] },
        });
    });

    it('2xx vazio que não é 204 vale undefined para z.undefined() e 502 para um objeto', async () => {
        fetchMock.mockResolvedValue(reply(200));
        await expect(
            apiSend('/users/1', z.undefined(), { method: 'PATCH' }),
        ).resolves.toBeUndefined();
        await expect(
            apiSend('/users/1', z.object({ id: z.string() }), { method: 'PATCH' }),
        ).rejects.toMatchObject({ status: 502, code: 'INVALID_RESPONSE' });
    });
});
