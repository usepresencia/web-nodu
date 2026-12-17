/**
 * Testes do contador de tentativas.
 *
 * @module rate-limit.test
 * @author presencia.com.br
 */
import { fakeRedis } from '@/lib/test/fake-redis';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const client = vi.hoisted(() => ({ current: undefined as unknown }));
vi.mock('@/lib/redis', () => ({ redis: () => client.current }));

const { hitRateLimit } = await import('./rate-limit');

afterEach(() => vi.restoreAllMocks());

describe('hitRateLimit', () => {
    it('permite até o limite e bloqueia a chamada seguinte com os segundos até a janela abrir', async () => {
        client.current = fakeRedis();
        for (let i = 0; i < 3; i++) {
            expect((await hitRateLimit('k', 3, 60)).allowed).toBe(true);
        }
        expect(await hitRateLimit('k', 3, 60)).toEqual({ allowed: false, retryAfterSeconds: 60 });
    });

    it('chaves diferentes têm contadores separados', async () => {
        client.current = fakeRedis();
        await hitRateLimit('a', 1, 60);
        expect((await hitRateLimit('a', 1, 60)).allowed).toBe(false);
        expect((await hitRateLimit('b', 1, 60)).allowed).toBe(true);
    });

    it('Redis falhando: deixa passar e registra o erro sem dados do pedido', async () => {
        client.current = fakeRedis({ fail: true });
        const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        expect(await hitRateLimit('chave-secreta', 1, 60)).toEqual({
            allowed: true,
            retryAfterSeconds: 0,
        });
        expect(error).toHaveBeenCalledTimes(1);
        expect(String(error.mock.calls[0]?.[0])).not.toContain('chave-secreta');
    });
});
