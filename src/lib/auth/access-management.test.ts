/**
 * Testes do cliente da API de gestão de acesso do login central.
 *
 * @module access-management.test
 * @author presencia.com.br
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/config/env.server', () => ({
    serverEnv: () => ({
        AUTH_ISSUER: 'http://auth.test',
        AUTH_CLIENT_ID: 'web-nodu',
        AUTH_CLIENT_SECRET: 'se:gredo',
    }),
}));
vi.mock('@/lib/correlation', () => ({
    CORRELATION_HEADER: 'x-correlation-id',
    currentCorrelationId: async () => 'req-auth-123',
}));
const requireSession = vi.fn();
vi.mock('@/lib/auth/session', () => ({ requireSession }));

const { accessManagement } = await import('./access-management');
const { AUTH_UNAVAILABLE_MESSAGE } = await import('@/lib/api/errors');
const { ApiError } = await import('@/lib/api/errors');

const fetchMock = vi.fn();
const reply = (status: number, body?: unknown) =>
    new Response(body === undefined ? null : JSON.stringify(body), { status });
const callOf = (index = 0) => {
    const [url, init] = fetchMock.mock.calls[index] as [string, RequestInit];
    return { url, init, headers: init.headers as Record<string, string> };
};

/** Empresa da sessão, recebida do chamador. */
const COMPANY = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

const INVITATION_ID = '1a1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d55';

const invitation = {
    id: 'inv-1',
    workspaceId: COMPANY,
    productId: 'nodu',
    email: 'bia@presencia.com.br',
    name: 'Bia',
    role: 'sales',
    status: 'pending',
    expiresAt: '2026-12-22T12:00:00.000Z',
    expired: false,
    lastSentAt: '2026-12-15T12:00:00.000Z',
    invitedByIdentityId: 'id-owner',
};

describe('accessManagement', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
        fetchMock.mockReset();
        requireSession.mockReset();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('chama o auth com a credencial do client e o token da pessoa', async () => {
        fetchMock.mockResolvedValue(reply(200, { members: [], invitations: [invitation] }));
        const result = await accessManagement('tok', COMPANY).listMembers();
        const { url, init, headers } = callOf();
        expect(url).toBe(`http://auth.test/access/workspaces/${COMPANY}/products/nodu/members`);
        expect(init.method).toBe('GET');
        expect(headers.Authorization).toBe(
            `Basic ${Buffer.from('web-nodu:se%3Agredo').toString('base64')}`,
        );
        expect(headers['X-Actor-Token']).toBe('tok');
        expect(headers['x-correlation-id']).toBe('req-auth-123');
        expect(headers.Accept).toBe('application/json');
        expect(headers['Content-Type']).toBeUndefined();
        expect(init.body).toBeUndefined();
        expect(init.signal).toBeInstanceOf(AbortSignal);
        expect(init.cache).toBe('no-store');
        expect(result.invitations[0]).toMatchObject({ id: 'inv-1', role: 'sales' });
    });

    it('usa a empresa recebida e não consulta a sessão', async () => {
        const other = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
        fetchMock.mockResolvedValue(reply(200, { members: [], invitations: [] }));
        await accessManagement('tok', other).listMembers();
        expect(callOf().url).toBe(
            `http://auth.test/access/workspaces/${other}/products/nodu/members`,
        );
        expect(requireSession).not.toHaveBeenCalled();
    });

    it('convida com e-mail, nome e papel e devolve se o e-mail saiu', async () => {
        fetchMock.mockResolvedValue(reply(201, { ...invitation, emailSent: false }));
        const result = await accessManagement('tok', COMPANY).invite({
            email: 'bia@presencia.com.br',
            name: 'Bia',
            role: 'sales',
        });
        const { url, init } = callOf();
        expect(url).toBe(`http://auth.test/access/workspaces/${COMPANY}/products/nodu/invitations`);
        expect(init.method).toBe('POST');
        expect(JSON.parse(init.body as string)).toEqual({
            email: 'bia@presencia.com.br',
            name: 'Bia',
            role: 'sales',
        });
        expect(result.emailSent).toBe(false);
    });

    it('reenvia, cancela e muda o vínculo pelas rotas do auth', async () => {
        fetchMock
            .mockResolvedValueOnce(reply(200, { ...invitation, emailSent: true }))
            .mockResolvedValueOnce(reply(204))
            .mockResolvedValueOnce(
                reply(200, {
                    identityId: 'id-1',
                    firebaseUid: null,
                    email: null,
                    name: null,
                    role: 'strategy',
                    status: 'disabled',
                }),
            );
        const auth = accessManagement('tok', COMPANY);
        await auth.resend(INVITATION_ID);
        await auth.cancel(INVITATION_ID);
        await auth.changeMember('id-1', { role: 'strategy', status: 'disabled' });
        expect(callOf(0)).toMatchObject({
            url: `http://auth.test/access/invitations/${INVITATION_ID}/resend`,
            init: { method: 'POST' },
        });
        expect(callOf(1)).toMatchObject({
            url: `http://auth.test/access/invitations/${INVITATION_ID}`,
            init: { method: 'DELETE' },
        });
        expect(callOf(2).url).toBe(
            `http://auth.test/access/workspaces/${COMPANY}/products/nodu/members/id-1`,
        );
        expect(callOf(2).init.method).toBe('PATCH');
        expect(JSON.parse(callOf(2).init.body as string)).toEqual({
            role: 'strategy',
            status: 'disabled',
        });
    });

    it('auth que aceita a conexão e não responde vira indisponível em 5 s', async () => {
        vi.useFakeTimers();
        try {
            fetchMock.mockImplementation(
                (_url: string, init: RequestInit) =>
                    new Promise((_resolve, reject) =>
                        init.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
                    ),
            );
            vi.spyOn(console, 'error').mockImplementation(() => undefined);
            const pending = accessManagement('tok', COMPANY).listMembers();
            const outcome = expect(pending).rejects.toMatchObject({
                status: 503,
                code: 'AUTH_UNAVAILABLE',
                message: AUTH_UNAVAILABLE_MESSAGE,
            });
            await vi.advanceTimersByTimeAsync(4_999);
            expect(fetchMock.mock.calls[0]![1].signal.aborted).toBe(false);
            await vi.advanceTimersByTimeAsync(1);
            await outcome;
        } finally {
            vi.useRealTimers();
        }
    });

    it('mantém o prazo até terminar o corpo e limpa o timer', async () => {
        vi.useFakeTimers();
        try {
            fetchMock.mockImplementation(async (_url: string, init: RequestInit) => ({
                ok: true,
                status: 200,
                json: () =>
                    new Promise((_resolve, reject) =>
                        init.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
                    ),
            }));
            const pending = accessManagement('tok', COMPANY).listMembers();
            const outcome = expect(pending).rejects.toMatchObject({
                code: 'AUTH_UNAVAILABLE',
                status: 503,
            });
            await vi.advanceTimersByTimeAsync(5000);
            await outcome;
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            vi.useRealTimers();
        }
    });

    it('recusa do auth vira ApiError com o código e a mensagem dele', async () => {
        fetchMock.mockResolvedValue(
            reply(409, {
                statusCode: 409,
                code: 'LAST_OWNER',
                message: 'O workspace precisa manter pelo menos um proprietário ativo.',
            }),
        );
        const error = await accessManagement('tok', COMPANY)
            .changeMember('id-1', { status: 'disabled' })
            .catch((caught: unknown) => caught);
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({
            status: 409,
            code: 'LAST_OWNER',
            message: 'O workspace precisa manter pelo menos um proprietário ativo.',
        });
    });

    it('503 do auth com mensagem própria mantém a mensagem', async () => {
        fetchMock.mockResolvedValue(
            reply(503, {
                code: 'INVITATION_EMAIL_UNAVAILABLE',
                message: 'Não foi possível enviar o convite por e-mail agora.',
            }),
        );
        await expect(
            accessManagement('tok', COMPANY).invite({ email: 'a@b.com', name: 'A', role: 'sales' }),
        ).rejects.toMatchObject({
            code: 'INVITATION_EMAIL_UNAVAILABLE',
            message: 'Não foi possível enviar o convite por e-mail agora.',
        });
    });

    it.each([
        ['falha de rede', () => fetchMock.mockRejectedValue(new TypeError('fetch failed'))],
        ['erro 500', () => fetchMock.mockResolvedValue(reply(500, { code: 'INTERNAL_ERROR' }))],
        ['resposta fora do contrato', () => fetchMock.mockResolvedValue(reply(200, { x: 1 }))],
    ])('%s vira AUTH_UNAVAILABLE com mensagem para a tela', async (_name, arrange) => {
        arrange();
        await expect(accessManagement('tok', COMPANY).listMembers()).rejects.toMatchObject({
            code: 'AUTH_UNAVAILABLE',
            message: AUTH_UNAVAILABLE_MESSAGE,
        });
        expect(AUTH_UNAVAILABLE_MESSAGE).toBe(
            'Não foi possível falar com o login central. Tente de novo.',
        );
    });
});
