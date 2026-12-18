/**
 * Testes do estado e dos utilitários comuns das Server Actions de escrita.
 *
 * @module require-owner-form.test
 * @author presencia.com.br
 */
import { makeMe } from '@/lib/test/make-me';
import { afterEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const unstable_rethrow = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('next/navigation', () => ({ unstable_rethrow }));
vi.mock('@/lib/correlation', () => ({ currentCorrelationId: async () => 'req-12345678' }));

const { requireOwnerForm } = await import('./require-owner-form');
const formOf = (entries: [string, string | Blob][]) => {
    const form = new FormData();
    for (const [key, value] of entries) form.append(key, value);
    return form;
};

describe('requireOwnerForm', () => {
    afterEach(() => vi.clearAllMocks());

    it('exige o proprietário e deixa passar quando a empresa é a da sessão', async () => {
        const me = makeMe(['owner']);
        requireRoles.mockResolvedValue(me);
        expect(await requireOwnerForm(formOf([['workspaceId', me.workspace.id]]))).toBeNull();
        expect(requireRoles).toHaveBeenCalledWith('owner');
    });

    it('recusa o envio de uma página aberta em outra empresa', async () => {
        requireRoles.mockResolvedValue(makeMe(['owner']));
        expect(await requireOwnerForm(formOf([['workspaceId', 'outra-empresa']]))).toEqual({
            ok: false,
            message: 'A empresa mudou. Recarregue a página.',
        });
    });
});
