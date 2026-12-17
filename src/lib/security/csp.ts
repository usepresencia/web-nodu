/**
 * Content-Security-Policy com nonce por pedido.
 *
 * @module lib/security/csp
 * @author presencia.com.br
 */

type CspInput = { nonce: string; isDev: boolean; authOrigin: string };

/**
 * Monta a política do pedido. `style-src-attr` libera atributos `style` do HTML do servidor (o nonce
 * não vale para atributos). `unsafe-eval`, `unsafe-inline` e `ws:` só em dev (React e HMR);
 * `form-action` inclui a origem do login central, para onde o login redireciona.
 */
export function buildCsp({ nonce, isDev, authOrigin }: CspInput): string {
    const script = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"];
    if (isDev) script.push("'unsafe-eval'");
    const style = isDev ? ["'self'", "'unsafe-inline'"] : ["'self'", `'nonce-${nonce}'`];
    const connect = isDev ? ["'self'", 'ws:'] : ["'self'"];

    return [
        "default-src 'self'",
        `script-src ${script.join(' ')}`,
        `style-src ${style.join(' ')}`,
        "style-src-attr 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        `connect-src ${connect.join(' ')}`,
        "frame-ancestors 'self'",
        `form-action 'self' ${authOrigin}`,
        "base-uri 'self'",
        "object-src 'none'",
    ].join('; ');
}
