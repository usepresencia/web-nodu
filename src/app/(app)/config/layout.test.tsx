/**
 * Testes do layout de /config: só Proprietário e Estratégico entram.
 *
 * @module layout.test
 * @author presencia.com.br
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));

const { default: ConfigLayout } = await import('./layout');

describe('layout de /config', () => {
    afterEach(() => vi.clearAllMocks());

    it('exige Proprietário ou Estratégico e devolve os filhos', async () => {
        requireRoles.mockResolvedValue({ roles: ['owner'] });
        const children = 'conteúdo';
        expect(await ConfigLayout({ children })).toBe(children);
        expect(requireRoles).toHaveBeenCalledWith('owner', 'strategy');
    });

    it('sales recebe 404 (papel sem acesso)', async () => {
        requireRoles.mockRejectedValue(new Error('NEXT_NOT_FOUND'));
        await expect(ConfigLayout({ children: null })).rejects.toThrow('NEXT_NOT_FOUND');
    });
});
