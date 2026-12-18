/**
 * Montagem de requisições JSON.
 *
 * @module json-request
 * @author presencia.com.br
 */
/** Monta método, corpo e cabeçalhos JSON sem cache. */
export function jsonRequestInit(
    method: string,
    body: unknown,
    headers: Record<string, string>,
): RequestInit {
    return {
        method,
        headers: {
            ...headers,
            Accept: 'application/json',
            ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        cache: 'no-store',
    };
}
