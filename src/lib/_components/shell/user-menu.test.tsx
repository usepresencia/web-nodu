/**
 * Testes do rodapé da barra com a pessoa e o Sair.
 *
 * @module user-menu.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const status = { pending: false };
vi.mock('react-dom', async original => ({
    ...(await original<typeof import('react-dom')>()),
    useFormStatus: () => status,
}));
vi.mock('@/actions/session', () => ({ logoutAction: vi.fn() }));

const { UserMenu } = await import('./user-menu');

describe('UserMenu', () => {
    beforeEach(() => {
        status.pending = false;
    });

    it('mostra o nome sem link e o botão Sair', () => {
        const { container } = render(<UserMenu name="Ana Souza" />);
        expect(screen.getByText('Ana Souza')).toBeTruthy();
        expect(container.querySelector('a')).toBeNull();
        const button = screen.getByRole('button', { name: 'Sair' });
        expect(button.hasAttribute('disabled')).toBe(false);
    });

    it('Sair fica desativado com "Saindo..." enquanto envia', () => {
        status.pending = true;
        render(<UserMenu name="Ana Souza" />);
        const button = screen.getByRole('button', { name: 'Saindo...' });
        expect(button.hasAttribute('disabled')).toBe(true);
    });
});
