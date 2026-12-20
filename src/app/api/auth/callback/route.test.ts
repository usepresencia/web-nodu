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
const COMPANY = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

const callback = (headers: Record<string, string> = {}) =>
    GET(new NextRequest('http://localhost:3000/api/auth/callback?code=c&state=s', { headers }));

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

    it('RF-026: registra o login com o último IP de x-forwarded-for (o do proxy da borda) e o user-agent', async () => {
        finishLogin.mockResolvedValue({
            sessionId: 'sid',
            cookies: [{ name: 'web-nodu-session', value: 'sid', options: { httpOnly: true } }],
        });
        const response = await callback({
            'x-forwarded-for': ' 10.0.0.1 , 203.0.113.7 ',
            'user-agent': 'Mozilla/5.0 teste',
        });
        expect(getAccessToken).toHaveBeenCalledWith('sid');
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toBe('http://api.test/api/v1/accesses');
        expect(init.method).toBe('POST');
        expect(JSON.parse(init.body as string)).toEqual({
            ip: '203.0.113.7',
            userAgent: 'Mozilla/5.0 teste',
        });
        expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
        expect(response.headers.get('location')).toBe(PRODUCTS);
        expect(response.cookies.get('web-nodu-session')?.value).toBe('sid');
    });

    it('RF-026: registra o login também quando há caminho pedido', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', returnTo: '/operacional', cookies: [] });
        const response = await callback();
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(response.headers.get('location')).toBe('http://localhost:3000/operacional');
    });

    it('RF-026: omite IP e user-agent ausentes e corta os valores nos limites da API', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', cookies: [] });
        await callback({ 'x-forwarded-for': ' ' });
        expect(
            JSON.parse((fetchMock.mock.calls[0] as [string, RequestInit])[1].body as string),
        ).toEqual({});
        fetchMock.mockClear();
        await callback({ 'x-forwarded-for': 'a'.repeat(100), 'user-agent': 'b'.repeat(600) });
        expect(
            JSON.parse((fetchMock.mock.calls[0] as [string, RequestInit])[1].body as string),
        ).toEqual({ ip: 'a'.repeat(64), userAgent: 'b'.repeat(512) });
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

    it('acesso não liberado continua levando a /acesso-negado, com ou sem caminho pedido', async () => {
        fetchMock.mockImplementation(() =>
            Promise.resolve(reply(403, { code: 'ACCESS_NOT_GRANTED' })),
        );
        finishLogin.mockResolvedValue({ sessionId: 'sid', cookies: [] });
        expect((await callback()).headers.get('location')).toBe(
            'http://localhost:3000/acesso-negado',
        );
        finishLogin.mockResolvedValue({ sessionId: 'sid', returnTo: '/operacional', cookies: [] });
        expect((await callback()).headers.get('location')).toBe(
            'http://localhost:3000/acesso-negado',
        );
    });

    it('o antigo EMAIL_NOT_VERIFIED não tem mais página própria: segue o destino normal', async () => {
        fetchMock.mockImplementation(() =>
            Promise.resolve(reply(403, { code: 'EMAIL_NOT_VERIFIED' })),
        );
        finishLogin.mockResolvedValue({ sessionId: 'sid', cookies: [] });
        expect((await callback()).headers.get('location')).toBe(PRODUCTS);
    });

    it('RN-036: user-agent sozinho é enviado sem IP', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', cookies: [] });
        await callback({ 'user-agent': 'Mozilla/5.0 teste' });
        expect(
            JSON.parse((fetchMock.mock.calls[0] as [string, RequestInit])[1].body as string),
        ).toEqual({ userAgent: 'Mozilla/5.0 teste' });
    });

    it('RN-036: 401 no registro também não muda o destino', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', cookies: [] });
        fetchMock.mockResolvedValue(reply(401, { code: 'UNAUTHORIZED' }));
        expect((await callback()).headers.get('location')).toBe(PRODUCTS);
    });

    it('RN-036: falha no registro não muda o destino', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', cookies: [] });
        fetchMock.mockRejectedValue(new TypeError('fetch failed'));
        expect((await callback()).headers.get('location')).toBe(PRODUCTS);
        fetchMock.mockResolvedValue(reply(500, { code: 'INTERNAL' }));
        expect((await callback()).headers.get('location')).toBe(PRODUCTS);
        finishLogin.mockResolvedValue({ sessionId: 'sid', returnTo: '/operacional', cookies: [] });
        expect((await callback()).headers.get('location')).toBe(
            'http://localhost:3000/operacional',
        );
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

    it('grava o nodu-tenant com a empresa do login', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', tenant: COMPANY, cookies: [] });
        const response = await callback();
        const cookie = response.cookies.get('nodu-tenant');
        expect(cookie).toMatchObject({ value: COMPANY, path: '/', maxAge: 31536000 });
        expect(cookie?.sameSite).toBe('lax');
    });

    it('sem empresa no login não mexe no nodu-tenant', async () => {
        finishLogin.mockResolvedValue({ sessionId: 'sid', cookies: [] });
        const response = await callback();
        expect(response.cookies.get('nodu-tenant')).toBeUndefined();
    });

    it('TENANT_REQUIRED leva à tela de produtos', async () => {
        finishLogin.mockRejectedValue(new WebAuthError('TENANT_REQUIRED'));
        const response = await callback();
        expect(response.headers.get('location')).toBe(PRODUCTS);
    });

    it('ACCESS_DENIED com empresa apaga o nodu-tenant e leva à tela de produtos', async () => {
        finishLogin.mockRejectedValue(new WebAuthError('ACCESS_DENIED', COMPANY));
        const response = await callback({ cookie: `nodu-tenant=${COMPANY.toUpperCase()}` });
        expect(response.headers.get('location')).toBe(PRODUCTS);
        expect(response.cookies.get('nodu-tenant')).toMatchObject({ value: '' });
    });

    it('ACCESS_DENIED com empresa mantém o nodu-tenant de outra empresa', async () => {
        finishLogin.mockRejectedValue(new WebAuthError('ACCESS_DENIED', COMPANY));
        const other = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
        const response = await callback({ cookie: `nodu-tenant=${other}` });
        expect(response.headers.get('location')).toBe(PRODUCTS);
        expect(response.cookies.get('nodu-tenant')).toBeUndefined();
    });

    it('outra falha leva a motivo=indisponivel', async () => {
        finishLogin.mockRejectedValue(new Error('redis'));
        const response = await callback();
        expect(response.headers.get('location')).toBe(
            'http://localhost:3000/erro-de-acesso?motivo=indisponivel',
        );
    });
});
