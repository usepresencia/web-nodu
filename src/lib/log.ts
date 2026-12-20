/**
 * Log de erro em uma linha JSON (RNF-013). Seguro para o navegador: não importa nada de Node.
 * Nunca escreve a mensagem nem a pilha do erro, cookie, token ou corpo de pedido; do erro só vai o nome.
 *
 * @module log
 * @author presencia.com.br
 */

/** Dados que acompanham o evento. */
export interface LogContext {
    correlationId?: string;
    route?: string;
    /** Identificador opaco do erro de renderização gerado pelo Next (não contém dados do erro). */
    digest?: string;
    error?: unknown;
}

/** Registra um erro como uma linha JSON com `level`, `message` e, quando houver, `route`, `correlationId`, `digest` e `errorName`. */
export function logError(message: string, context: LogContext = {}): void {
    const { correlationId, route, digest, error } = context;
    const line = {
        level: 'error',
        message,
        ...(route ? { route } : {}),
        ...(correlationId ? { correlationId } : {}),
        ...(digest ? { digest } : {}),
        ...(error === undefined || error === null
            ? {}
            : { errorName: error instanceof Error ? error.name : typeof error }),
    };
    console.error(JSON.stringify(line));
}
