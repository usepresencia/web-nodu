/**
 * Testes dos caminhos de login e de acesso.
 *
 * @module paths.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import {
    accessErrorPath,
    authProductsUrl,
    loginPath,
    safeReturnTo,
    sessionEndedPath,
    tenantLoginPath,
} from './paths';

describe('paths', () => {
    it('monta o login com o caminho de volta', () => {
        expect(loginPath()).toBe('/api/auth/login');
        expect(loginPath('/operacional?x=1')).toBe(
            '/api/auth/login?returnTo=%2Foperacional%3Fx%3D1',
        );
    });

    it('monta o login de uma empresa, com o caminho de volta opcional', () => {
        const id = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
        expect(tenantLoginPath(id)).toBe(`/api/auth/login?empresa=${id}`);
        expect(tenantLoginPath(id, '/inicio')).toBe(
            `/api/auth/login?empresa=${id}&returnTo=%2Finicio`,
        );
    });

    it('monta a página de sessão encerrada com o caminho de volta', () => {
        expect(sessionEndedPath('/inicio')).toBe('/sessao-expirada?returnTo=%2Finicio');
    });

    it('monta a página de erro de acesso pelo motivo', () => {
        expect(accessErrorPath('indisponivel')).toBe('/erro-de-acesso?motivo=indisponivel');
    });

    it('leva à tela de produtos mantendo o caminho do emissor', () => {
        expect(authProductsUrl('http://localhost:3340')).toBe('http://localhost:3340/produtos');
        expect(authProductsUrl('https://x.com/auth/')).toBe('https://x.com/auth/produtos');
    });

    it.each(['/inicio', '/inicio?x=1', '/c/abc'])('aceita caminho interno %s', path => {
        expect(safeReturnTo(path)).toBe(path);
    });

    it.each([
        '//exemplo.com',
        '/\\exemplo.com',
        'https://exemplo.com',
        'inicio',
        '',
        '/\t/exemplo.com',
        '/\n/exemplo.com',
        '/inicio\\..\\exemplo',
        `/${'a'.repeat(2048)}`,
        undefined,
    ])('recusa %j', path => {
        expect(safeReturnTo(path)).toBeUndefined();
    });
});
