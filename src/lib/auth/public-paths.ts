/**
 * Identificação dos caminhos públicos.
 *
 * @module public-paths
 * @author presencia.com.br
 */
import { ACCESS_DENIED_PATH, ACCESS_ERROR_PATH, LOGIN_PATH, SESSION_ENDED_PATH } from './paths';
const PUBLIC_PREFIXES = [
    LOGIN_PATH.slice(0, LOGIN_PATH.lastIndexOf('/') + 1),
    '/api/health',
    SESSION_ENDED_PATH,
    ACCESS_ERROR_PATH,
    ACCESS_DENIED_PATH,
    '/brand/',
    '/robots.txt',
    '/icon.svg',
    '/favicon.ico',
];

/** Identifica caminhos públicos pelos prefixos registrados. */
export const isPublicPath = (pathname: string) =>
    PUBLIC_PREFIXES.some(prefix => pathname.startsWith(prefix));
