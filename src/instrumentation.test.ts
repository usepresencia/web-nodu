/**
 * Testes da validação do ambiente na subida do servidor.
 *
 * @module instrumentation.test
 * @author presencia.com.br
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { register } = await import('./instrumentation');

describe('register', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('recusa subir o servidor Node com variável inválida', () => {
        vi.stubEnv('NEXT_RUNTIME', 'nodejs');
        vi.stubEnv('APP_URL', '');
        expect(() => register()).toThrow(/Ambiente inválido: .*APP_URL/);
    });

    it('não valida no runtime edge', () => {
        vi.stubEnv('NEXT_RUNTIME', 'edge');
        vi.stubEnv('APP_URL', '');
        expect(() => register()).not.toThrow();
    });
});
