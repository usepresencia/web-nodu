/**
 * Testes da página Início.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const requireSession = vi.fn();
vi.mock('@/lib/auth/session', () => ({ requireSession }));

const { default: HomePage } = await import('./page');

const me = (panels: Record<string, 'full' | 'read' | null>, roles: string[] = []) => ({
    id: '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d5e',
    email: 'ana@presencia.com.br',
    name: 'Ana Paula Souza',
    roles,
    panels,
    financial: false,
    hiddenScreens: [],
    workspace: { id: 'presencia', name: 'Presencia' },
});

describe('Página Início', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-12-16T13:00:00Z'));
    });
    afterEach(() => {
        vi.useRealTimers();
    });

    it('RF-013: cumprimenta pelo primeiro nome com a hora de Brasília', async () => {
        requireSession.mockResolvedValue(me({ sales: 'read', operations: null, traffic: null }));
        render(await HomePage());
        expect(screen.getByRole('heading', { level: 1, name: 'Bom dia, Ana!' })).toBeTruthy();
        expect(screen.getByText('quarta-feira, 16 de dezembro')).toBeTruthy();
        expect(
            screen.getByText(
                'Seu espaço de trabalho: tratamento de leads, operação dos clientes e tráfego pago em um lugar só.',
            ),
        ).toBeTruthy();
    });

    it('RF-013: mostra um cartão por painel liberado com a descrição e o link para a raiz', async () => {
        requireSession.mockResolvedValue(me({ sales: 'read', operations: 'full', traffic: null }));
        render(await HomePage());
        expect(screen.getByRole('heading', { level: 2, name: 'Seus painéis' })).toBeTruthy();
        expect(screen.getByRole('link', { name: /Comercial/ }).getAttribute('href')).toBe(
            '/comercial',
        );
        expect(screen.getByRole('link', { name: /Operacional/ }).getAttribute('href')).toBe(
            '/operacional',
        );
        expect(screen.getByText('Leads, funil, exames P e U, propostas e passagem.')).toBeTruthy();
        expect(screen.queryByText('Tráfego pago')).toBeNull();
    });

    it('RF-013: sem painel mostra o estado vazio', async () => {
        requireSession.mockResolvedValue(me({ sales: null, operations: null, traffic: null }));
        render(await HomePage());
        expect(
            screen.getByText(
                'Seu acesso ainda não foi liberado. Fale com o responsável pelo acesso.',
            ),
        ).toBeTruthy();
    });

    it('não tem mais o botão Sair nem os links de configuração', async () => {
        requireSession.mockResolvedValue(
            me({ sales: 'full', operations: null, traffic: null }, ['owner']),
        );
        render(await HomePage());
        expect(screen.queryByRole('button', { name: 'Sair' })).toBeNull();
        expect(screen.queryByRole('link', { name: 'Usuários e acessos' })).toBeNull();
        expect(screen.queryByRole('link', { name: 'Registro do sistema' })).toBeNull();
    });
});
