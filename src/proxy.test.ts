/**
 * Testes do proxy de sessão.
 *
 * @module proxy.test
 * @author presencia.com.br
 */
import { fakeRedis } from '@/lib/test/fake-redis';
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const serverEnv = vi.fn(() => ({
    APP_URL: 'http://localhost:3000',
    AUTH_CLIENT_ID: 'web-nodu',
    AUTH_ISSUER: 'http://localhost:3340',
}));
vi.mock('@/config/env.server', () => ({ serverEnv }));

const client = vi.hoisted(() => ({ current: undefined as unknown }));
vi.mock('@/lib/redis', () => ({ redis: () => client.current }));

const { proxy } = await import('./proxy');

beforeEach(() => {
    client.current = fakeRedis();
});

const visit = (path: string, withSession = false, headers: Record<string, string> = {}) => {
    const request = new NextRequest(`http://localhost:3000${path}`, { headers });
    if (withSession) request.cookies.set('web-nodu-session', 'sid');
    return proxy(request);
};

describe('proxy', () => {
    it('RF-005: rota interna sem sessão vai para o login levando o caminho', async () => {
        const response = await visit('/operacional?x=1');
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
    ])('deixa passar %s sem sessão', async path => {
        expect((await visit(path)).headers.get('location')).toBeNull();
    });

    it('/confirmar-email deixou de ser pública: sem sessão vai ao login', async () => {
        expect((await visit('/confirmar-email')).headers.get('location')).not.toBeNull();
    });

    it('rota pública não exige cookie nem lê o cookie de sessão', async () => {
        const response = await visit('/api/health');
        expect(response.headers.get('location')).toBeNull();
    });

    it('resposta, redirecionamento ao login e rota pública levam os cabeçalhos de segurança', async () => {
        for (const response of [
            await visit('/inicio', true),
            await visit('/operacional'),
            await visit('/api/health'),
        ]) {
            const csp = response.headers.get('Content-Security-Policy') ?? '';
            expect(csp).toContain("form-action 'self' http://localhost:3340");
            expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
            expect(response.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
            expect(response.headers.get('Strict-Transport-Security')).toBeNull();
        }
    });

    it('repassa o nonce e a CSP no pedido para o Next aplicar nos scripts', async () => {
        const response = await visit('/inicio', true);
        const csp = response.headers.get('Content-Security-Policy') ?? '';
        const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
        expect(nonce).toBeTruthy();
        expect(response.headers.get('x-middleware-request-x-nonce')).toBe(nonce);
        expect(response.headers.get('x-middleware-request-content-security-policy')).toBe(csp);
    });

    it('grava um correlationId UUID novo no pedido repassado e na resposta, ignorando o de fora', async () => {
        const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
        const response = await visit('/inicio', true, { 'x-correlation-id': 'forjado-12345678' });
        const forwarded = response.headers.get('x-middleware-request-x-correlation-id');
        expect(forwarded).toMatch(uuid);
        expect(forwarded).not.toBe('forjado-12345678');
        expect(response.headers.get('x-correlation-id')).toBe(forwarded);
        const next = await visit('/inicio', true);
        expect(next.headers.get('x-correlation-id')).not.toBe(forwarded);
    });

    it('cada pedido recebe um nonce diferente', async () => {
        const nonceOf = (response: Response) =>
            /'nonce-([^']+)'/.exec(response.headers.get('Content-Security-Policy') ?? '')?.[1];
        const first = nonceOf(await visit('/inicio', true));
        expect(first).not.toBe(nonceOf(await visit('/inicio', true)));
    });

    it('o portal ainda não existe e pede login', async () => {
        expect((await visit('/c/abc')).headers.get('location')).toBe(
            'http://localhost:3000/api/auth/login?returnTo=%2Fc%2Fabc',
        );
    });

    it('caminho que começa com // não vira returnTo', async () => {
        expect((await visit('//exemplo.com')).headers.get('location')).toBe(
            'http://localhost:3000/api/auth/login',
        );
    });

    it('raiz com ?empresa= sem sessão inicia login com tenant', async () => {
        const company = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
        expect((await visit(`/?empresa=${company.toUpperCase()}`)).headers.get('location')).toBe(
            `http://localhost:3000/api/auth/login?empresa=${company}&returnTo=%2Finicio`,
        );
    });

    it('raiz com ?empresa= inválida sem sessão vai ao login sem tenant', async () => {
        expect((await visit('/?empresa=presencia')).headers.get('location')).toBe(
            'http://localhost:3000/api/auth/login?returnTo=%2F%3Fempresa%3Dpresencia',
        );
    });

    it('raiz com ?empresa= e com sessão segue para a página', async () => {
        const response = await visit('/?empresa=0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b', true);
        expect(response.headers.get('location')).toBeNull();
    });

    it('com o cookie de sessão a página segue', async () => {
        const response = await visit('/inicio?aba=1', true);
        expect(response.headers.get('location')).toBeNull();
    });

    describe('limite de tentativas por IP', () => {
        const ip = (address: string) => ({ 'x-forwarded-for': address });
        const calls = async (n: number, path: string, headers: Record<string, string>) => {
            let last: Response | undefined;
            for (let i = 0; i < n; i++) last = await visit(path, true, headers);
            return last as Response;
        };

        it('RNF-005: a 31ª chamada a /api/auth/login do mesmo IP recebe 429 com a mensagem exata e os cabeçalhos', async () => {
            expect((await calls(30, '/api/auth/login', ip('9.9.9.9'))).status).toBe(200);
            const response = await visit('/api/auth/login', false, ip('9.9.9.9'));
            expect(response.status).toBe(429);
            expect(Number(response.headers.get('Retry-After'))).toBe(60);
            expect(await response.json()).toEqual({
                code: 'TOO_MANY_REQUESTS',
                message: 'Muitas tentativas. Aguarde um pouco e tente de novo.',
            });
            expect(response.headers.get('Content-Security-Policy')).toContain("'nonce-");
            expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
        });

        it('a chave leva o escopo e o IP', async () => {
            await visit('/api/auth/login', false, ip('9.9.9.9'));
            await visit('/inicio', true, { ...ip('8.8.8.8'), 'next-action': 'abc' });
            const keys = [...(client.current as ReturnType<typeof fakeRedis>).counts.keys()];
            expect(keys).toEqual(['web-nodu:rl:login:9.9.9.9', 'web-nodu:rl:action:8.8.8.8']);
        });

        it('outro IP não é afetado', async () => {
            await calls(31, '/api/auth/login', ip('9.9.9.9'));
            expect((await visit('/api/auth/login', false, ip('7.7.7.7'))).status).toBe(200);
        });

        it('/api/auth/callback nunca é limitado', async () => {
            expect((await calls(200, '/api/auth/callback', ip('9.9.9.9'))).status).toBe(200);
        });

        it('Server Action (next-action) é limitada a 120 por minuto', async () => {
            const headers = { ...ip('9.9.9.9'), 'next-action': 'abc' };
            expect((await calls(120, '/inicio', headers)).status).toBe(200);
            expect((await visit('/inicio', true, headers)).status).toBe(429);
        });

        it('login e Server Actions não consomem o limite um do outro', async () => {
            await calls(31, '/api/auth/login', ip('9.9.9.9'));
            const response = await visit('/inicio', true, { ...ip('9.9.9.9'), 'next-action': 'a' });
            expect(response.status).toBe(200);
        });

        it('pedido comum não conta', async () => {
            await calls(200, '/inicio', ip('9.9.9.9'));
            expect((client.current as ReturnType<typeof fakeRedis>).counts.size).toBe(0);
        });

        it('com o Redis falhando o pedido passa e o erro é registrado', async () => {
            client.current = fakeRedis({ fail: true });
            const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
            const response = await calls(40, '/api/auth/login', ip('9.9.9.9'));
            expect(response.status).toBe(200);
            expect(error).toHaveBeenCalled();
            error.mockRestore();
        });
    });
});
