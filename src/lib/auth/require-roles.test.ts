/**
 * Testes da exigência de papel nas páginas.
 *
 * @module require-roles.test
 * @author presencia.com.br
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const notFound = vi.fn(() => {
    throw new Error('NOT_FOUND');
});
const requireSession = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ notFound }));
vi.mock('./session', () => ({ requireSession }));

const { requireRoles } = await import('./require-roles');

describe('requireRoles', () => {
    beforeEach(() => {
        notFound.mockClear();
        requireSession.mockReset();
    });

    it('requireRoles responde 404 para quem não tem o papel', async () => {
        requireSession.mockResolvedValue({ roles: ['sales'] });
        await expect(requireRoles('admin')).rejects.toThrow('NOT_FOUND');
        expect(notFound).toHaveBeenCalled();
    });

    it('devolve o perfil de quem tem um dos papéis', async () => {
        const me = { roles: ['strategy', 'admin'] };
        requireSession.mockResolvedValue(me);
        await expect(requireRoles('admin', 'performance')).resolves.toBe(me);
        expect(notFound).not.toHaveBeenCalled();
    });
});
