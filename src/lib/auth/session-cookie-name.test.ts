/**
 * Testes do nome do cookie de sessão.
 *
 * @module session-cookie-name.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { sessionCookieName } from './session-cookie-name';

describe('sessionCookieName', () => {
    it('usa o prefixo __Host- em HTTPS', () => {
        expect(sessionCookieName('https://nodu.presencia.com.br', 'web-nodu')).toBe(
            '__Host-web-nodu-session',
        );
    });

    it('usa o nome simples sem HTTPS', () => {
        expect(sessionCookieName('http://localhost:3000', 'web-nodu')).toBe('web-nodu-session');
    });
});
