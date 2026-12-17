/**
 * Cabeçalhos de segurança das respostas do web (RNF-003).
 *
 * @module lib/security/security-headers
 * @author presencia.com.br
 */
import { buildCsp } from './csp';

type HeadersInput = { nonce: string; isDev: boolean; production: boolean; authOrigin: string };

/** Cabeçalhos de toda resposta; HSTS só em produção, para não prender o localhost em HTTPS. */
export function securityHeaders({
    nonce,
    isDev,
    production,
    authOrigin,
}: HeadersInput): Record<string, string> {
    return {
        'Content-Security-Policy': buildCsp({ nonce, isDev, authOrigin }),
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(self), geolocation=()',
        ...(production && {
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
        }),
    };
}
