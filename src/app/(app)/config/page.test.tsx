/**
 * Testes da raiz de /config, que leva cada papel à sua primeira aba.
 *
 * @module page.test
 * @author presencia.com.br
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const redirect = vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
});
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('next/navigation', () => ({ redirect }));

const { default: ConfigRoot } = await import('./page');

describe('/config', () => {
    afterEach(() => vi.clearAllMocks());

    it('o Proprietário vai para Usuários', async () => {
        requireRoles.mockResolvedValue({ roles: ['owner'] });
        await expect(ConfigRoot()).rejects.toThrow('NEXT_REDIRECT:/config/usuarios');
        expect(requireRoles).toHaveBeenCalledWith('owner', 'strategy');
    });

    it('o Estratégico vai para o Registro', async () => {
        requireRoles.mockResolvedValue({ roles: ['strategy'] });
        await expect(ConfigRoot()).rejects.toThrow('NEXT_REDIRECT:/config/registro');
    });

    it('sales recebe o mesmo 404 das telas atuais', async () => {
        requireRoles.mockRejectedValue(new Error('NEXT_NOT_FOUND'));
        await expect(ConfigRoot()).rejects.toThrow('NEXT_NOT_FOUND');
        expect(redirect).not.toHaveBeenCalled();
    });
});
