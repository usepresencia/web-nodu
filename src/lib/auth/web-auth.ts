/**
 * Instância única do login central no servidor do web.
 *
 * @module web-auth
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { createWebAuth, redisStore, type WebAuth } from '@usepresencia/auth/web';
import { Redis } from 'ioredis';
import 'server-only';

let instance: WebAuth | undefined;

function create(): WebAuth {
    const env = serverEnv();
    const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1, commandTimeout: 3000 });
    redis.on('error', error => console.error(`Redis indisponível: ${error.name}`));

    return createWebAuth({
        issuer: env.AUTH_ISSUER,
        clientId: env.AUTH_CLIENT_ID,
        clientSecret: env.AUTH_CLIENT_SECRET,
        redirectUri: `${env.APP_URL}/api/auth/callback`,
        postLogoutRedirectUri: env.APP_URL,
        resource: 'urn:presencia:api-nodu',
        scope: 'api',
        store: redisStore(redis, { prefix: 'web-nodu:', encryptionKey: env.SESSION_KEY }),
    });
}

/** Login e sessão da NODU; a mesma instância em todo o processo. */
export function webAuth(): WebAuth {
    instance ??= create();
    return instance;
}
