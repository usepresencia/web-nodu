/**
 * Utilitários compartilhados de server-action.
 *
 * @module server-action
 * @author presencia.com.br
 */
import { vi } from 'vitest';
/** Server Action de mentira: tem `$$FORM_ACTION` e um `bind` que o preserva, como as referências reais. */
export function serverAction(fn: (...args: unknown[]) => unknown = vi.fn()) {
    return Object.assign(fn, {
        $$FORM_ACTION: () => ({
            action: '/_acao',
            method: 'POST',
            encType: 'multipart/form-data',
            data: null,
        }),
        bind: (_this: unknown, ...bound: unknown[]) =>
            serverAction((...rest: unknown[]) => fn(...bound, ...rest)),
    });
}
