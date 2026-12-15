/**
 * Testes da página inicial provisória.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const requireSession = vi.fn();
vi.mock('@/lib/auth/session', () => ({ requireSession }));
vi.mock('@/actions/session', () => ({ logoutAction: vi.fn() }));

const { default: HomePage } = await import('./page');

const me = (panels: Record<string, 'full' | 'read' | null>, roles: string[] = []) => ({
    id: '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d5e',
    email: 'ana@presencia.com.br',
    name: 'Ana',
    roles,
    panels,
    financial: false,
    hiddenScreens: [],
    workspace: { id: 'presencia', name: 'Presencia' },
});

describe('Página inicial', () => {
    afterEach(cleanup);

    it('cumprimenta e lista os painéis liberados', async () => {
        requireSession.mockResolvedValue(me({ sales: 'read', operations: 'full', traffic: null }));
        render(await HomePage());
        expect(screen.getByRole('heading', { name: 'Olá, Ana' })).toBeTruthy();
        expect(screen.getByText('Comercial')).toBeTruthy();
        expect(screen.getByText('Operacional')).toBeTruthy();
        expect(screen.queryByText('Tráfego pago')).toBeNull();
        expect(screen.getByRole('button', { name: 'Sair' })).toBeTruthy();
    });

    it('sem painéis mostra o estado vazio', async () => {
        requireSession.mockResolvedValue(me({ sales: null, operations: null, traffic: null }));
        render(await HomePage());
        expect(
            screen.getByText(
                'Seu acesso está ativo, mas ainda não há painéis liberados. Fale com o responsável pelo acesso.',
            ),
        ).toBeTruthy();
    });

    it.each([
        ['owner', ['owner'], true, true],
        ['strategy', ['strategy'], false, true],
        ['sales', ['sales'], false, false],
    ])('RF-010: links de administração para %s', async (_name, roles, users, log) => {
        requireSession.mockResolvedValue(
            me({ sales: null, operations: null, traffic: null }, roles),
        );
        render(await HomePage());
        expect(!!screen.queryByRole('link', { name: 'Usuários e acessos' })).toBe(users);
        expect(!!screen.queryByRole('link', { name: 'Registro do sistema' })).toBe(log);
    });
});
