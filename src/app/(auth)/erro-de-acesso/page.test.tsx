/**
 * Testes da página de erro de acesso.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/session', () => ({ logoutAction: vi.fn() }));

const { default: AccessErrorPage } = await import('./page');

const renderWith = async (motivo?: string) =>
    render(await AccessErrorPage({ searchParams: Promise.resolve({ motivo }) }));

describe('Página de erro de acesso', () => {
    it('mostra a indisponibilidade com o botão de entrar de novo', async () => {
        await renderWith('indisponivel');
        expect(screen.getByRole('heading', { name: 'A NODU está indisponível' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Entrar de novo' })).toBeTruthy();
        expect(screen.queryByRole('link')).toBeNull();
    });

    it('mostra a falha ao sair', async () => {
        await renderWith('saida');
        expect(
            screen.getByText('Sua sessão continua aberta. Tente sair de novo em instantes.'),
        ).toBeTruthy();
    });

    it('motivo desconhecido mostra o texto de login inválido', async () => {
        await renderWith('qualquer');
        expect(screen.getByRole('heading', { name: 'Não foi possível entrar' })).toBeTruthy();
        expect(screen.getByText('O pedido de acesso expirou ou já foi usado.')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Entrar de novo' })).toBeTruthy();
    });
});
