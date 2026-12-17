/**
 * Testes da Content-Security-Policy.
 *
 * @module lib/security/csp.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { buildCsp } from './csp';

const base = { nonce: 'abc123', isDev: false, authOrigin: 'https://auth.web.presencia.com.br' };
const directive = (csp: string, name: string) =>
    csp.split('; ').find(part => part.startsWith(`${name} `));

describe('buildCsp', () => {
    it('produção: diretivas fixas e nonce nos scripts e estilos', () => {
        const csp = buildCsp(base);
        expect(directive(csp, 'default-src')).toBe("default-src 'self'");
        expect(directive(csp, 'script-src')).toBe(
            "script-src 'self' 'nonce-abc123' 'strict-dynamic'",
        );
        expect(directive(csp, 'style-src')).toBe("style-src 'self' 'nonce-abc123'");
        expect(directive(csp, 'img-src')).toBe("img-src 'self' data:");
        expect(directive(csp, 'font-src')).toBe("font-src 'self'");
        expect(directive(csp, 'connect-src')).toBe("connect-src 'self'");
        expect(directive(csp, 'frame-ancestors')).toBe("frame-ancestors 'self'");
        expect(directive(csp, 'base-uri')).toBe("base-uri 'self'");
        expect(directive(csp, 'object-src')).toBe("object-src 'none'");
    });

    it('atributos style="..." são liberados em dev e produção', () => {
        for (const isDev of [false, true]) {
            expect(directive(buildCsp({ ...base, isDev }), 'style-src-attr')).toBe(
                "style-src-attr 'unsafe-inline'",
            );
        }
    });

    it('form-action aceita a origem do login central', () => {
        expect(directive(buildCsp(base), 'form-action')).toBe(
            "form-action 'self' https://auth.web.presencia.com.br",
        );
    });

    it('unsafe-eval, unsafe-inline e ws: só em dev', () => {
        const prod = buildCsp(base);
        expect(prod).not.toContain('unsafe-eval');
        expect(directive(prod, 'style-src')).not.toContain('unsafe-inline');
        expect(prod).not.toContain('ws:');

        const dev = buildCsp({ ...base, isDev: true });
        expect(directive(dev, 'script-src')).toContain("'unsafe-eval'");
        expect(directive(dev, 'style-src')).toBe("style-src 'self' 'unsafe-inline'");
        expect(directive(dev, 'connect-src')).toBe("connect-src 'self' ws:");
    });

    it('o nonce muda a política', () => {
        expect(buildCsp({ ...base, nonce: 'outro' })).toContain("'nonce-outro'");
        expect(buildCsp({ ...base, nonce: 'outro' })).not.toContain('abc123');
    });
});
