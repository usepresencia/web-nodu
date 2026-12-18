/**
 * Redis em memória para testes do limite: imita MULTI/INCR/EXPIRE/TTL, ou falha em todo comando.
 *
 * @module fake-redis
 * @author presencia.com.br
 */

type Result = [Error | null, number];

/** Redis em memória para testes. */
export function fakeRedis(options: { fail?: boolean } = {}) {
    const counts = new Map<string, number>();
    const ttls = new Map<string, number>();

    const multi = () => {
        const commands: Array<() => number> = [];
        const chain = {
            incr(key: string) {
                commands.push(() => {
                    const next = (counts.get(key) ?? 0) + 1;
                    counts.set(key, next);
                    return next;
                });
                return chain;
            },
            expire(key: string, seconds: number, mode?: string) {
                commands.push(() => {
                    if (mode === 'NX' && ttls.has(key)) return 0;
                    ttls.set(key, seconds);
                    return 1;
                });
                return chain;
            },
            ttl(key: string) {
                commands.push(() => ttls.get(key) ?? -2);
                return chain;
            },
            exec(): Promise<Result[] | null> {
                if (options.fail) return Promise.reject(new Error('redis fora do ar'));
                return Promise.resolve(commands.map((run): Result => [null, run()]));
            },
        };
        return chain;
    };

    return { multi, counts, ttls };
}
