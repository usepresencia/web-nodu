/**
 * Testes do nome do cookie de sessão.
 *
 * @module session-cookie-name.test
 * @author presencia.com.br
 */
import { createWebAuth } from '@usepresencia/auth/web';
import { memoryStore } from '@usepresencia/auth/web/testing';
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

    it.each(['https://nodu.presencia.com.br', 'http://localhost:3000'])(
        'é o mesmo nome que o SDK grava em %s',
        appUrl => {
            const auth = createWebAuth({
                issuer: 'https://auth.web.presencia.com.br',
                clientId: 'web-nodu',
                clientSecret: 'segredo',
                redirectUri: `${appUrl}/api/auth/callback`,
                postLogoutRedirectUri: appUrl,
                resource: 'urn:presencia:api-nodu',
                scope: 'api',
                store: memoryStore(),
            });
            expect(sessionCookieName(appUrl, 'web-nodu')).toBe(auth.sessionCookieName);
        },
    );
});
