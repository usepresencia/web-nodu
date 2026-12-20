/**
 * IP do cliente a partir do cabeçalho do proxy reverso.
 *
 * @module client-ip
 * @author presencia.com.br
 */

/** Último valor de `x-forwarded-for` (o que o proxy da borda acrescentou); sem ele, `unknown`. */
export function clientIp(headers: Headers): string {
    const last = headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
    return last || 'unknown';
}
