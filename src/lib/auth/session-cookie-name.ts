/**
 * Nome do cookie de sessão gravado pelo pacote de login.
 *
 * @module session-cookie-name
 * @author presencia.com.br
 */

/** Nome do cookie de sessão: `__Host-` em HTTPS, seguido do client e de `-session`. */
export function sessionCookieName(appUrl: string, clientId: string): string {
    const prefix = appUrl.startsWith('https://') ? '__Host-' : '';
    return `${prefix}${clientId}-session`;
}
