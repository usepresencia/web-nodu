/**
 * Testes da configuração do Next.js.
 *
 * @module next-config.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';

describe('next.config', () => {
    it('aceita corpo de até 25 MB nas Server Actions (anexos)', () => {
        expect(nextConfig.experimental?.serverActions?.bodySizeLimit).toBe('25mb');
        // O proxy casa com o POST das Server Actions e corta o corpo no limite dele (padrão 10 MB).
        expect(nextConfig.experimental?.proxyClientMaxBodySize).toBe('25mb');
    });
});
