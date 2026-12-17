/**
 * Testes do acesso ao correlationId do pedido.
 *
 * @module correlation.test
 * @author presencia.com.br
 */
import { describe, expect, it, vi } from 'vitest';

const headers = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers }));

const { correlationIdOf, currentCorrelationId } = await import('./correlation');

describe('correlationIdOf', () => {
    it('lê o x-correlation-id; sem ele, undefined', () => {
        expect(correlationIdOf(new Headers({ 'x-correlation-id': 'abc-12345678' }))).toBe(
            'abc-12345678',
        );
        expect(correlationIdOf(new Headers())).toBeUndefined();
    });
});

describe('currentCorrelationId', () => {
    it('lê o id do pedido em andamento', async () => {
        headers.mockResolvedValue(new Headers({ 'x-correlation-id': 'req-12345678' }));
        await expect(currentCorrelationId()).resolves.toBe('req-12345678');
    });

    it('fora de um pedido, undefined sem lançar', async () => {
        headers.mockRejectedValue(new Error('fora do escopo do pedido'));
        await expect(currentCorrelationId()).resolves.toBeUndefined();
    });
});
