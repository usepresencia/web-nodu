/**
 * Variáveis de ambiente só do servidor, validadas com zod.
 *
 * @module env.server
 * @author presencia.com.br
 */
import 'server-only';
import { z } from 'zod';

const withoutSlash = (url: string) => url.replace(/\/+$/, '');

const serverEnvSchema = z.object({
    APP_URL: z.url().transform(withoutSlash),
    AUTH_ISSUER: z.url(),
    AUTH_CLIENT_ID: z.string().min(1),
    AUTH_CLIENT_SECRET: z.string().min(1),
    REDIS_URL: z.url(),
    SESSION_KEY: z.string().min(32),
    NODU_API_URL: z.url().transform(withoutSlash),
    /** Workspace da agência no login central (o mesmo `NODU_WORKSPACE_ID` da api-nodu). */
    NODU_WORKSPACE_ID: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
});

/** Variáveis do servidor já validadas. */
export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Lê e valida as variáveis do servidor.
 *
 * @throws Error `Ambiente inválido: <variáveis>`, só com os nomes, nunca com os valores
 */
export function serverEnv(): ServerEnv {
    const parsed = serverEnvSchema.safeParse(process.env);
    if (!parsed.success) {
        const names = [...new Set(parsed.error.issues.map(issue => issue.path.join('.')))];
        throw new Error(`Ambiente inválido: ${names.join(', ')}`);
    }
    return parsed.data;
}
