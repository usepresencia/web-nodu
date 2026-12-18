/**
 * Contador de tentativas por janela fixa, no Redis.
 *
 * @module rate-limit
 * @author presencia.com.br
 */
import { logError } from '@/lib/log';
import { redis } from '@/lib/redis';
import 'server-only';

/** Resultado do limite e prazo para nova tentativa. */
export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

/**
 * Conta uma tentativa na chave, numa transação `MULTI`: `INCR`, `EXPIRE ... NX` (só a primeira
 * tentativa da janela define o prazo; exige Redis 7) e `TTL`. Redis fora do ar: deixa passar e registra o erro (com o `correlationId` do pedido, se vier).
 */
export async function hitRateLimit(
    key: string,
    limit: number,
    windowSeconds: number,
    correlationId?: string,
): Promise<RateLimitResult> {
    try {
        const replies = await redis()
            .multi()
            .incr(key)
            .expire(key, windowSeconds, 'NX')
            .ttl(key)
            .exec();
        // Erro de comando dentro do MULTI vem como `[erro, null]`: é falha do Redis, não contagem zero.
        if (replies?.some(([commandError]) => commandError)) throw new Error('comando recusado');
        const count = Number(replies?.[0]?.[1]);
        const ttl = Number(replies?.[2]?.[1]);
        if (!Number.isFinite(count) || !Number.isFinite(ttl)) throw new Error('resposta inválida');
        return count > limit
            ? { allowed: false, retryAfterSeconds: Math.max(1, ttl) }
            : { allowed: true, retryAfterSeconds: 0 };
    } catch (error) {
        logError('Limite de tentativas indisponível', { correlationId, error });
        return { allowed: true, retryAfterSeconds: 0 };
    }
}
