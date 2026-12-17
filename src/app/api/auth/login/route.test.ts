/**
 * Testes da rota que inicia o login.
 *
 * @module route.test
 * @author presencia.com.br
 */
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const startLogin = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/web-auth', () => ({ webAuth: () => ({ startLogin }) }));
vi.mock('@/config/env.server', () => ({ serverEnv: () => ({ APP_URL: 'http://localhost:3000' }) }));

const { GET } = await import('./route');

const COMPANY = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const REMEMBERED = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
const started = {
    url: 'https://auth.example/authorize',
    cookie: { name: 'tx', value: 'abc', options: {} },
};

describe('GET /api/auth/login', () => {
    beforeEach(() => {
        startLogin.mockReset();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    it('RF-001: redireciona ao login central e grava o cookie da transação', async () => {
        startLogin.mockResolvedValue({
            url: 'https://auth.example/authorize?x=1',
            cookie: { name: 'tx', value: 'abc', options: { httpOnly: true, path: '/' } },
        });
        const response = await GET(
            new NextRequest('http://localhost:3000/api/auth/login?returnTo=%2Foperacional'),
        );
        expect(startLogin).toHaveBeenCalledWith({ returnTo: '/operacional', tenant: undefined });
        expect(response.headers.get('location')).toBe('https://auth.example/authorize?x=1');
        expect(response.cookies.get('tx')?.value).toBe('abc');
    });

    it('falha ao iniciar o login: a linha de log leva o correlationId do pedido', async () => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        startLogin.mockRejectedValue(new Error('boom'));
        await GET(
            new NextRequest('http://localhost:3000/api/auth/login', {
                headers: { 'x-correlation-id': 'req-12345678' },
            }),
        );
        expect(JSON.parse(String(log.mock.calls[0]?.[0]))).toMatchObject({
            correlationId: 'req-12345678',
        });
    });

    it('descarta returnTo externo', async () => {
        startLogin.mockResolvedValue({
            url: 'https://auth.example/authorize',
            cookie: { name: 'tx', value: 'abc', options: {} },
        });
        await GET(
            new NextRequest('http://localhost:3000/api/auth/login?returnTo=%2F%2Fexemplo.com'),
        );
        expect(startLogin).toHaveBeenCalledWith({ returnTo: undefined, tenant: undefined });
    });

    it('usa a empresa da query', async () => {
        startLogin.mockResolvedValue(started);
        await GET(
            new NextRequest(`http://localhost:3000/api/auth/login?empresa=${COMPANY}`, {
                headers: { cookie: `nodu-tenant=${REMEMBERED}` },
            }),
        );
        expect(startLogin).toHaveBeenCalledWith({ returnTo: undefined, tenant: COMPANY });
    });

    it('sem empresa na query usa o cookie nodu-tenant', async () => {
        startLogin.mockResolvedValue(started);
        await GET(
            new NextRequest('http://localhost:3000/api/auth/login', {
                headers: { cookie: `nodu-tenant=${REMEMBERED}` },
            }),
        );
        expect(startLogin).toHaveBeenCalledWith({ returnTo: undefined, tenant: REMEMBERED });
    });

    it('ignora empresa inválida na query e no cookie', async () => {
        startLogin.mockResolvedValue(started);
        await GET(
            new NextRequest('http://localhost:3000/api/auth/login?empresa=lixo', {
                headers: { cookie: 'nodu-tenant=outro-lixo' },
            }),
        );
        expect(startLogin).toHaveBeenCalledWith({ returnTo: undefined, tenant: undefined });
    });

    it('falha ao iniciar o login leva a /erro-de-acesso?motivo=indisponivel', async () => {
        startLogin.mockRejectedValue(new Error('fora do ar'));
        const response = await GET(new NextRequest('http://localhost:3000/api/auth/login'));
        expect(response.headers.get('location')).toBe(
            'http://localhost:3000/erro-de-acesso?motivo=indisponivel',
        );
    });
});
