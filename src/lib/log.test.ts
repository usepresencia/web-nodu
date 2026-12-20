/**
 * Testes do log de erro em JSON.
 *
 * @module log.test
 * @author presencia.com.br
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { logError } from './log';

describe('logError', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });
    afterEach(() => vi.restoreAllMocks());

    const line = () => {
        expect(console.error).toHaveBeenCalledTimes(1);
        return vi.mocked(console.error).mock.calls[0]?.[0] as string;
    };

    it('escreve uma linha JSON com nível, mensagem, rota, correlação e nome do erro', () => {
        logError('Falha ao iniciar o login', {
            route: '/api/auth/login',
            correlationId: 'abc-123',
            error: new TypeError('token=segredo'),
        });
        expect(JSON.parse(line())).toEqual({
            level: 'error',
            message: 'Falha ao iniciar o login',
            route: '/api/auth/login',
            correlationId: 'abc-123',
            errorName: 'TypeError',
        });
    });

    it('nunca escreve a mensagem, a pilha nem dados do erro', () => {
        const error = new Error('cookie=sessao-secreta Bearer tok');
        logError('Falha', { error });
        const text = line();
        expect(text).not.toContain('sessao-secreta');
        expect(text).not.toContain('Bearer');
        expect(text).not.toContain('stack');
        expect(text).not.toContain(' at ');
    });

    it('sem erro (undefined ou null) não grava errorName', () => {
        logError('A', { error: undefined });
        expect(JSON.parse(line())).toEqual({ level: 'error', message: 'A' });
        vi.mocked(console.error).mockClear();
        logError('B', { error: null });
        expect(JSON.parse(line())).toEqual({ level: 'error', message: 'B' });
    });

    it('grava o digest quando há', () => {
        logError('Falha', { digest: 'd-123' });
        expect(JSON.parse(line())).toEqual({ level: 'error', message: 'Falha', digest: 'd-123' });
    });

    it('erro que não é Error vira o typeof e sem contexto só há nível e mensagem', () => {
        logError('A', { error: 'texto' });
        expect(JSON.parse(line())).toEqual({ level: 'error', message: 'A', errorName: 'string' });
        vi.mocked(console.error).mockClear();
        logError('B');
        expect(JSON.parse(line())).toEqual({ level: 'error', message: 'B' });
    });
});
