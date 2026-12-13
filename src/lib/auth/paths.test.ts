/**
 * Testes dos caminhos de login e de acesso.
 *
 * @module paths.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { accessErrorPath, isSafeInternalPath, loginPath, sessionEndedPath } from './paths';

describe('paths', () => {
    it('monta o login com o caminho de volta', () => {
        expect(loginPath()).toBe('/api/auth/login');
        expect(loginPath('/operacional?x=1')).toBe(
            '/api/auth/login?returnTo=%2Foperacional%3Fx%3D1',
        );
    });

    it('monta a página de sessão encerrada com o caminho de volta', () => {
        expect(sessionEndedPath('/inicio')).toBe('/sessao-expirada?returnTo=%2Finicio');
    });

    it('monta a página de erro de acesso pelo motivo', () => {
        expect(accessErrorPath('indisponivel')).toBe('/erro-de-acesso?motivo=indisponivel');
    });

    it.each(['/inicio', '/inicio?x=1', '/c/abc'])('aceita caminho interno %s', path => {
        expect(isSafeInternalPath(path)).toBe(true);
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
    ])('recusa %j', path => {
        expect(isSafeInternalPath(path)).toBe(false);
    });
});
