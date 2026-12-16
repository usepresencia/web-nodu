/**
 * Testes do proxy de sessão.
 *
 * @module proxy.test
 * @author presencia.com.br
 */
import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const serverEnv = vi.fn(() => ({ APP_URL: 'http://localhost:3000', AUTH_CLIENT_ID: 'web-nodu' }));
vi.mock('@/config/env.server', () => ({ serverEnv }));

const { proxy } = await import('./proxy');

const visit = (path: string, withSession = false) => {
    const request = new NextRequest(`http://localhost:3000${path}`);
    if (withSession) request.cookies.set('web-nodu-session', 'sid');
    return proxy(request);
};

describe('proxy', () => {
    it('RF-005: rota interna sem sessão vai para o login levando o caminho', () => {
        const response = visit('/operacional?x=1');
        expect(response.headers.get('location')).toBe(
            'http://localhost:3000/api/auth/login?returnTo=%2Foperacional%3Fx%3D1',
        );
    });

    it.each([
        '/api/auth/login',
        '/api/auth/callback',
        '/api/health',
        '/sessao-expirada',
        '/acesso-negado',
        '/erro-de-acesso',
        '/brand/logo.svg',
    ])('deixa passar %s sem sessão', path => {
        expect(visit(path).headers.get('location')).toBeNull();
    });

    it('/confirmar-email deixou de ser pública: sem sessão vai ao login', () => {
        expect(visit('/confirmar-email').headers.get('location')).not.toBeNull();
    });

    it('rota pública não depende do ambiente', () => {
        serverEnv.mockClear();
        expect(visit('/api/health').headers.get('location')).toBeNull();
        expect(serverEnv).not.toHaveBeenCalled();
    });

    it('o portal ainda não existe e pede login', () => {
        expect(visit('/c/abc').headers.get('location')).toBe(
            'http://localhost:3000/api/auth/login?returnTo=%2Fc%2Fabc',
        );
    });

    it('caminho que começa com // não vira returnTo', () => {
        expect(visit('//exemplo.com').headers.get('location')).toBe(
            'http://localhost:3000/api/auth/login',
        );
    });

    it('raiz com ?empresa= sem sessão inicia login com tenant', () => {
        const company = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
        expect(visit(`/?empresa=${company.toUpperCase()}`).headers.get('location')).toBe(
            `http://localhost:3000/api/auth/login?empresa=${company}&returnTo=%2Finicio`,
        );
    });

    it('raiz com ?empresa= inválida sem sessão vai ao login sem tenant', () => {
        expect(visit('/?empresa=presencia').headers.get('location')).toBe(
            'http://localhost:3000/api/auth/login?returnTo=%2F%3Fempresa%3Dpresencia',
        );
    });

    it('raiz com ?empresa= e com sessão segue para a página', () => {
        const response = visit('/?empresa=0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b', true);
        expect(response.headers.get('location')).toBeNull();
    });

    it('com o cookie de sessão a página segue e recebe o caminho pedido', () => {
        const response = visit('/inicio?aba=1', true);
        expect(response.headers.get('location')).toBeNull();
        expect(response.headers.get('x-middleware-request-x-nodu-path')).toBe('/inicio?aba=1');
    });
});
