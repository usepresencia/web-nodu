/**
 * Testes dos cabeçalhos de segurança.
 *
 * @module lib/security/security-headers.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { securityHeaders } from './security-headers';

const base = {
    nonce: 'abc',
    isDev: false,
    production: true,
    authOrigin: 'https://auth.web.presencia.com.br',
};

describe('securityHeaders', () => {
    it('traz os cabeçalhos do RNF-003', () => {
        const headers = securityHeaders(base);
        expect(headers['Content-Security-Policy']).toContain("'nonce-abc'");
        expect(headers['X-Content-Type-Options']).toBe('nosniff');
        expect(headers['X-Frame-Options']).toBe('SAMEORIGIN');
        expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
        expect(headers['Permissions-Policy']).toBe('camera=(), microphone=(self), geolocation=()');
        expect(headers['Strict-Transport-Security']).toBe('max-age=31536000; includeSubDomains');
    });

    it('HSTS só em produção', () => {
        expect(securityHeaders({ ...base, production: false })).not.toHaveProperty(
            'Strict-Transport-Security',
        );
    });
});
