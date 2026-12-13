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
        expect(startLogin).toHaveBeenCalledWith({ returnTo: '/operacional' });
        expect(response.headers.get('location')).toBe('https://auth.example/authorize?x=1');
        expect(response.cookies.get('tx')?.value).toBe('abc');
    });

    it('descarta returnTo externo', async () => {
        startLogin.mockResolvedValue({
            url: 'https://auth.example/authorize',
            cookie: { name: 'tx', value: 'abc', options: {} },
        });
        await GET(
            new NextRequest('http://localhost:3000/api/auth/login?returnTo=%2F%2Fexemplo.com'),
        );
        expect(startLogin).toHaveBeenCalledWith({ returnTo: undefined });
    });

    it('falha ao iniciar o login leva a /erro-de-acesso?motivo=indisponivel', async () => {
        startLogin.mockRejectedValue(new Error('fora do ar'));
        const response = await GET(new NextRequest('http://localhost:3000/api/auth/login'));
        expect(response.headers.get('location')).toBe(
            'http://localhost:3000/erro-de-acesso?motivo=indisponivel',
        );
    });
});
