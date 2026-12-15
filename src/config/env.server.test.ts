/**
 * Testes das variáveis de ambiente do servidor.
 *
 * @module env.server.test
 * @author presencia.com.br
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { serverEnv } from './env.server';

vi.mock('server-only', () => ({}));

const VALID = {
    APP_URL: 'http://localhost:3000/',
    AUTH_ISSUER: 'https://auth.web.presencia.com.br',
    AUTH_CLIENT_ID: 'web-nodu',
    AUTH_CLIENT_SECRET: 'segredo-do-client',
    REDIS_URL: 'redis://localhost:6380/0',
    SESSION_KEY: 'chave-de-sessao-com-32-bytes-base64=',
    NODU_API_URL: 'http://localhost:3333/api/v1/',
    NODU_WORKSPACE_ID: 'presencia',
};

describe('serverEnv', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('lê as variáveis e tira a barra final dos endereços', () => {
        Object.entries(VALID).forEach(([key, value]) => vi.stubEnv(key, value));
        expect(serverEnv()).toMatchObject({
            APP_URL: 'http://localhost:3000',
            NODU_API_URL: 'http://localhost:3333/api/v1',
            AUTH_CLIENT_ID: 'web-nodu',
        });
    });

    it('recusa NODU_WORKSPACE_ID com caracteres fora do id do workspace', () => {
        Object.entries(VALID).forEach(([key, value]) => vi.stubEnv(key, value));
        vi.stubEnv('NODU_WORKSPACE_ID', 'a/b');
        expect(() => serverEnv()).toThrow('Ambiente inválido: NODU_WORKSPACE_ID');
    });

    it('RNF-002: recusa variável ausente citando o nome, sem vazar valores', () => {
        Object.entries(VALID).forEach(([key, value]) => vi.stubEnv(key, value));
        vi.stubEnv('APP_URL', '');
        let message = '';
        try {
            serverEnv();
        } catch (error) {
            message = (error as Error).message;
        }
        expect(message).toContain('APP_URL');
        expect(message).not.toContain('segredo-do-client');
    });
});
