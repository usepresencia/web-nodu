/**
 * Validação do ambiente do servidor na subida.
 *
 * @module instrumentation
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';

/** Valida as variáveis do servidor quando o Next sobe no runtime Node. */
export function register(): void {
    if (process.env.NEXT_RUNTIME === 'nodejs') serverEnv();
}
