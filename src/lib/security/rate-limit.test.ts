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

    it('Redis falhando: o registro leva o correlationId recebido', async () => {
        client.current = fakeRedis({ fail: true });
        const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        await hitRateLimit('k', 1, 60, 'corr-123');
        expect(JSON.parse(String(error.mock.calls[0]?.[0]))).toMatchObject({
            correlationId: 'corr-123',
        });
    });

    it('o segundo hit dentro da janela não renova o prazo (EXPIRE ... NX)', async () => {
        const fake = fakeRedis();
        client.current = fake;
        await hitRateLimit('k', 5, 60);
        fake.ttls.set('k', 10); // a janela já correu 50 s
        await hitRateLimit('k', 5, 60);
        expect(fake.ttls.get('k')).toBe(10);
    });

    it('erro de comando dentro do MULTI: deixa passar e registra o erro', async () => {
        client.current = {
            multi: () => {
                const chain = {
                    incr: () => chain,
                    expire: () => chain,
                    ttl: () => chain,
                    exec: () =>
                        Promise.resolve([
                            [new Error('WRONGTYPE detalhe interno'), null],
                            [null, 0],
                            [null, -1],
                        ]),
                };
                return chain;
            },
        };
        const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        expect(await hitRateLimit('k', 1, 60)).toEqual({ allowed: true, retryAfterSeconds: 0 });
        expect(error).toHaveBeenCalledTimes(1);
        expect(String(error.mock.calls[0]?.[0])).not.toContain('WRONGTYPE');
    });
});
