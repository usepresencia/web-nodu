/**
 * Testes do checkbox do design system.
 *
 * @module checkbox.test
 * @vitest-environment jsdom
 * @author presencia.com.br
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Checkbox } from './checkbox';

describe('Checkbox', () => {
    it('Checkbox marcado envia o valor no formulário', () => {
        render(
            <form data-testid="form">
                <Checkbox name="roles" value="admin" defaultChecked aria-label="Administrador" />
                <Checkbox name="roles" value="sales" aria-label="Vendas" />
            </form>,
        );
        const data = new FormData(screen.getByTestId('form') as HTMLFormElement);
        expect(data.getAll('roles')).toEqual(['admin']);
    });

    it('é uma caixa de seleção nativa com a classe recebida', () => {
        render(<Checkbox aria-label="Ativo" className="size-6" />);
        const box = screen.getByRole('checkbox', { name: 'Ativo' });
        expect(box.getAttribute('type')).toBe('checkbox');
        expect(box.className).toContain('size-6');
    });
});
