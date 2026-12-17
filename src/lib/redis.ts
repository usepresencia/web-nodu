/**
 * Cliente Redis do servidor do web: um por processo, usado pela sessão e pelo limite de tentativas.
 *
 * @module redis
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { logError } from '@/lib/log';
import { Redis } from 'ioredis';
import 'server-only';

let instance: Redis | undefined;

/** Cliente Redis do processo; criado na primeira chamada. */
export function redis(): Redis {
    if (!instance) {
        instance = new Redis(serverEnv().REDIS_URL, {
            maxRetriesPerRequest: 1,
            commandTimeout: 3000,
        });
        instance.on('error', error => logError('Redis indisponível', { error }));
    }
    return instance;
}
