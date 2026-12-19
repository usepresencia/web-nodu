/**
 * Cookie com a última empresa em que a pessoa entrou, enviada ao login central como `tenant`.
 *
 * @module tenant-cookie
 * @author presencia.com.br
 */
import { ONE_YEAR_SECONDS } from '@/lib/_utils/cookie';
import { z } from 'zod';

/** Cookie com a última empresa usada. */
export const TENANT_COOKIE = 'nodu-tenant';

/** Opções do cookie: só do servidor, `secure` em produção, valendo por um ano em todo o site. */
export const tenantCookieOptions = () =>
    ({
        path: '/',
        maxAge: ONE_YEAR_SECONDS,
        sameSite: 'lax',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
    }) as const;

const tenantSchema = z.uuid({ version: 'v4' });

/** Devolve o valor em minúsculas quando for um id de empresa (UUID v4); senão `undefined`. */
export const tenantId = (value: string | undefined) => {
    const parsed = tenantSchema.safeParse(value);
    return parsed.success ? parsed.data.toLowerCase() : undefined;
};
