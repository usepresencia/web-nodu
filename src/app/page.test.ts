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
const sessionProfile = vi.fn();
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@/lib/auth/session', () => ({ requireSession, sessionProfile }));

const { default: RootPage } = await import('./page');

const CURRENT = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const OTHER = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';

const open = (empresa?: string) =>
    RootPage({ searchParams: Promise.resolve(empresa === undefined ? {} : { empresa }) });

describe('Raiz do site', () => {
    beforeEach(() => {
        redirect.mockClear();
        const me = { workspace: { id: CURRENT, name: 'Presencia' } };
        requireSession.mockReset().mockResolvedValue(me);
        sessionProfile.mockReset().mockResolvedValue(me);
    });

    it('sem empresa vai ao início', async () => {
        await expect(open()).rejects.toThrow('REDIRECT:/inicio');
    });

    it('com a empresa da sessão vai ao início', async () => {
        await expect(open(CURRENT)).rejects.toThrow('REDIRECT:/inicio');
    });

    it('com a empresa da sessão em maiúsculas vai ao início', async () => {
        await expect(open(CURRENT.toUpperCase())).rejects.toThrow('REDIRECT:/inicio');
    });

    it('com outra empresa inicia um novo login com ela', async () => {
        await expect(open(OTHER)).rejects.toThrow(
            `REDIRECT:/api/auth/login?empresa=${OTHER}&returnTo=%2Finicio`,
        );
    });

    it('com empresa inválida ignora e vai ao início', async () => {
        await expect(open('lixo')).rejects.toThrow('REDIRECT:/inicio');
    });

    it('com sessão sem acesso liberado e outra empresa inicia um novo login com ela', async () => {
        sessionProfile.mockResolvedValue(null);
        requireSession.mockRejectedValue(new Error('REDIRECT:/acesso-negado'));
        await expect(open(OTHER)).rejects.toThrow(
            `REDIRECT:/api/auth/login?empresa=${OTHER}&returnTo=%2Finicio`,
        );
    });
});
