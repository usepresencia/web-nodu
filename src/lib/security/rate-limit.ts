/**
 * Contador de tentativas por janela fixa, no Redis.
 *
 * @module rate-limit
 * @author presencia.com.br
 */
import { redis } from '@/lib/redis';
import 'server-only';

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

/**
 * Conta uma tentativa na chave, numa transação `MULTI`: `INCR`, `EXPIRE ... NX` (só a primeira
 * tentativa da janela define o prazo; exige Redis 7) e `TTL`. Redis fora do ar: deixa passar.
 */
export async function hitRateLimit(
    key: string,
    limit: number,
    windowSeconds: number,
): Promise<RateLimitResult> {
    try {
        const replies = await redis()
            .multi()
            .incr(key)
            .expire(key, windowSeconds, 'NX')
            .ttl(key)
            .exec();
        const count = Number(replies?.[0]?.[1]);
        const ttl = Number(replies?.[2]?.[1]);
        if (!Number.isFinite(count) || !Number.isFinite(ttl)) throw new Error('resposta inválida');
        return count > limit
            ? { allowed: false, retryAfterSeconds: Math.max(1, ttl) }
            : { allowed: true, retryAfterSeconds: 0 };
    } catch (error) {
        console.error(
            `Limite de tentativas indisponível: ${error instanceof Error ? error.name : 'erro'}`,
        );
        return { allowed: true, retryAfterSeconds: 0 };
    }
}
