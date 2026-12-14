/**
 * Testes da página de e-mail ainda não confirmado.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/session', () => ({ logoutAction: vi.fn() }));

const { default: ConfirmEmailPage } = await import('./page');

describe('Página de confirmar e-mail', () => {
    it('RF-008: explica o passo "Esqueci minha senha" e permite sair', () => {
        render(<ConfirmEmailPage />);
        expect(
            screen.getByRole('heading', { name: 'Confirme seu e-mail para entrar' }),
        ).toBeTruthy();
        expect(
            screen.getByText(
                'Use “Esqueci minha senha” no login para confirmar o e-mail e definir a senha. Depois, entre de novo.',
            ),
        ).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Sair e voltar ao login' })).toBeTruthy();
        expect(screen.queryByRole('link')).toBeNull();
    });
});
