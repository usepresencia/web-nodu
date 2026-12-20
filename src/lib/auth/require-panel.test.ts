/**
 * Testes da exigência de painel nas páginas.
 *
 * @module require-panel.test
 * @author presencia.com.br
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const redirect = vi.fn((path: string) => {
    throw new Error(`REDIRECT ${path}`);
});
const requireSession = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('./session', () => ({ requireSession }));

const { requirePanel } = await import('./require-panel');

describe('requirePanel', () => {
    beforeEach(() => {
        redirect.mockClear();
        requireSession.mockReset();
    });

    it('RN-002: sem nível no painel volta para /inicio', async () => {
        requireSession.mockResolvedValue({
            panels: { sales: null, operations: 'full', traffic: null },
        });
        await expect(requirePanel('sales')).rejects.toThrow('REDIRECT /inicio');
    });

    it('com nível devolve o perfil', async () => {
        const me = { panels: { sales: 'read', operations: null, traffic: null } };
        requireSession.mockResolvedValue(me);
        await expect(requirePanel('sales')).resolves.toBe(me);
        expect(redirect).not.toHaveBeenCalled();
    });
});
