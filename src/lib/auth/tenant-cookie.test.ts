/**
 * Testes do cookie com a última empresa usada.
 *
 * @module tenant-cookie.test
 * @author presencia.com.br
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TENANT_COOKIE, tenantCookieOptions, tenantId } from './tenant-cookie';

const COMPANY = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

describe('tenant-cookie', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('o cookie se chama nodu-tenant, só do servidor, por um ano em todo o site', () => {
        vi.stubEnv('NODE_ENV', 'development');
        expect(TENANT_COOKIE).toBe('nodu-tenant');
        expect(tenantCookieOptions()).toEqual({
            path: '/',
            maxAge: 31536000,
            sameSite: 'lax',
            httpOnly: true,
            secure: false,
        });
    });

    it('em produção o cookie é secure', () => {
        vi.stubEnv('NODE_ENV', 'production');
        expect(tenantCookieOptions().secure).toBe(true);
    });

    it('só aceita UUID v4', () => {
        expect(tenantId(COMPANY)).toBe(COMPANY);
        expect(tenantId('presencia')).toBeUndefined();
        expect(tenantId('')).toBeUndefined();
        expect(tenantId(undefined)).toBeUndefined();
    });

    it('devolve o id em minúsculas', () => {
        expect(tenantId(COMPANY.toUpperCase())).toBe(COMPANY);
    });
});
