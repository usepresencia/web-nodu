/**
 * Testes da rota de retorno do login.
 *
 * @module route.test
 * @author presencia.com.br
 */
import { WebAuthError } from '@usepresencia/auth/web';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const finishLogin = vi.fn();
const getAccessToken = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/web-auth', () => ({ webAuth: () => ({ finishLogin, getAccessToken }) }));
vi.mock('@/config/env.server', () => ({
    serverEnv: () => ({
        APP_URL: 'http://localhost:3000',
        AUTH_ISSUER: 'http://localhost:3340',
        NODU_API_URL: 'http://api.test/api/v1',
    }),
}));

const { GET } = await import('./route');

const fetchMock = vi.fn();
const reply = (status: number, body?: unknown) =>
    new Response(body === undefined ? null : JSON.stringify(body), { status });
const PRODUCTS = 'http://localhost:3340/produtos';

const callback = () =>
    GET(new NextRequest('http://localhost:3000/api/auth/callback?code=c&state=s'));

describe('GET /api/auth/callback', () => {
    beforeEach(() => {
        finishLogin.mockReset();
        getAccessToken.mockReset().mockResolvedValue('tok');
        fetchMock.mockReset().mockResolvedValue(reply(200, {}));
        vi.stubGlobal('fetch', fetchMock);
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('RF-001: grava os cookies da sessão e volta para o caminho pedido', async () => {
        finishLogin.mockResolvedValue({
            returnTo: '/operacional',
            cookies: [{ name: 'web-nodu-session', value: 'sid', options: { httpOnly: true } }],
        });
        const response = await callback();
        expect(finishLogin).toHaveBeenCalledWith(
            expect.objectContaining({
                callbackUrl: 'http://localhost:3000/api/auth/callback?code=c&state=s',
            }),
        );
        expect(response.headers.get('location')).toBe('http://localhost:3000/operacional');
        expect(response.cookies.get('web-nodu-session')?.value).toBe('sid');
    });

    it('sem caminho pedido, confirma o acesso na api-nodu e vai à tela de produtos do auth', async () => {
        finishLogin.mockResolvedValue({
            sessionId: 'sid',
            cookies: [{ name: 'web-nodu-session', value: 'sid', options: { httpOnly: true } }],
        });
        const response = await callback();
        expect(getAccessToken).toHaveBeenCalledWith('sid');
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toBe('http://api.test/api/v1/me');
        expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
        expect(response.headers.get('location')).toBe(PRODUCTS);
        expect(response.cookies.get('web-nodu-session')?.value).toBe('sid');
    });

    it('a raiz do site também vai à tela de produtos do auth', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', returnTo: '/', cookies: [] });
        const response = await callback();
        expect(response.headers.get('location')).toBe(PRODUCTS);
    });

    it('a raiz com a empresa escolhida na tela de produtos segue para a NODU', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', returnTo: '/?empresa=e1', cookies: [] });
        const response = await callback();
        expect(response.headers.get('location')).toBe('http://localhost:3000/?empresa=e1');
    });

    it('caminho inseguro é ignorado e vai à tela de produtos do auth', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', returnTo: '//exemplo.com', cookies: [] });
        const response = await callback();
        expect(response.headers.get('location')).toBe(PRODUCTS);
    });

    it('acesso não liberado na api-nodu leva a /acesso-negado', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', cookies: [] });
        fetchMock.mockResolvedValue(reply(403, { code: 'ACCESS_NOT_GRANTED' }));
        const response = await callback();
        expect(response.headers.get('location')).toBe('http://localhost:3000/acesso-negado');
    });

    it('api-nodu indisponível não impede a ida à tela de produtos', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', cookies: [] });
        fetchMock.mockRejectedValue(new TypeError('fetch failed'));
        const response = await callback();
        expect(response.headers.get('location')).toBe(PRODUCTS);
    });

    it('LOGIN_INVALID leva a motivo=login', async () => {
        finishLogin.mockRejectedValue(new WebAuthError('LOGIN_INVALID'));
        const response = await callback();
        expect(response.headers.get('location')).toBe(
            'http://localhost:3000/erro-de-acesso?motivo=login',
        );
    });

    it('ACCESS_DENIED leva a /acesso-negado', async () => {
        finishLogin.mockRejectedValue(new WebAuthError('ACCESS_DENIED'));
        const response = await callback();
        expect(response.headers.get('location')).toBe('http://localhost:3000/acesso-negado');
    });

    it('outra falha leva a motivo=indisponivel', async () => {
        finishLogin.mockRejectedValue(new Error('redis'));
        const response = await callback();
        expect(response.headers.get('location')).toBe(
            'http://localhost:3000/erro-de-acesso?motivo=indisponivel',
        );
    });
});
