/**
 * Testes da raiz do site, aonde a tela de produtos do login central leva com `?empresa=`.
 *
 * @module page.test
 * @author presencia.com.br
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const redirect = vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
});
const requireSession = vi.fn();
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@/lib/auth/session', () => ({ requireSession }));

const { default: RootPage } = await import('./page');

const open = (empresa?: string) =>
    RootPage({ searchParams: Promise.resolve(empresa === undefined ? {} : { empresa }) });

describe('Raiz do site', () => {
    beforeEach(() => {
        requireSession.mockReset().mockResolvedValue({
            workspace: { id: 'presencia', name: 'Presencia' },
        });
    });

    it('sem empresa vai ao início', async () => {
        await expect(open()).rejects.toThrow('REDIRECT:/inicio');
    });

    it('com a empresa da NODU vai ao início', async () => {
        await expect(open('presencia')).rejects.toThrow('REDIRECT:/inicio');
    });

    it('com outra empresa avisa que ela não tem a NODU', async () => {
        await expect(open('outra-empresa')).rejects.toThrow('REDIRECT:/sem-ambiente');
    });
});
