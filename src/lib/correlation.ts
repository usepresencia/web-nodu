/**
 * Correlação de logs: o `proxy.ts` grava um id por pedido em `x-correlation-id`; daqui ele é lido
 * para os logs de erro e para a chamada à api-nodu.
 *
 * @module correlation
 * @author presencia.com.br
 */
import { headers } from 'next/headers';
import 'server-only';

/** Cabeçalho que leva o id de correlação (o mesmo que a api-nodu aceita e registra). */
export const CORRELATION_HEADER = 'x-correlation-id';

/** O id de correlação de um pedido com cabeçalhos em mãos (rotas). */
export function correlationIdOf(requestHeaders: Headers): string | undefined {
    return requestHeaders.get(CORRELATION_HEADER) ?? undefined;
}

/** O id do pedido em andamento (Server Components e Actions); `undefined` fora de um pedido. */
export async function currentCorrelationId(): Promise<string | undefined> {
    try {
        return correlationIdOf(await headers());
    } catch {
        return undefined;
    }
}
