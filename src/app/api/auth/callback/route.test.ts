/**
 * Testes da rota de retorno do login.
 *
 * @module route.test
 * @author presencia.com.br
 */
import { WebAuthError } from '@usepresencia/auth/web';
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const finishLogin = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/web-auth', () => ({ webAuth: () => ({ finishLogin }) }));
vi.mock('@/config/env.server', () => ({ serverEnv: () => ({ APP_URL: 'http://localhost:3000' }) }));

const { GET } = await import('./route');

const callback = () =>
    GET(new NextRequest('http://localhost:3000/api/auth/callback?code=c&state=s'));

describe('GET /api/auth/callback', () => {
    beforeEach(() => {
        finishLogin.mockReset();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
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

    it('retorno sem returnTo seguro vai para /inicio', async () => {
        finishLogin.mockResolvedValue({ returnTo: '//exemplo.com', cookies: [] });
        const response = await callback();
        expect(response.headers.get('location')).toBe('http://localhost:3000/inicio');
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
