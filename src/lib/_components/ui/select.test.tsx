/**
 * Testes da lista de escolha do design system.
 *
 * @module select.test
 * @vitest-environment jsdom
 * @author presencia.com.br
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Select } from './select';

describe('Select', () => {
    it('é uma lista de escolha com o estilo do campo de texto', () => {
        render(
            <Select aria-label="Papel" name="role" defaultValue="b">
                <option value="a">A</option>
                <option value="b">B</option>
            </Select>,
        );
        const select = screen.getByRole('combobox', { name: 'Papel' }) as HTMLSelectElement;
        expect(select.className).toContain('border-input');
        expect(select.value).toBe('b');
    });

    it('a classe recebida vence a padrão', () => {
        render(<Select aria-label="Papel" className="h-12" />);
        const { className } = screen.getByRole('combobox', { name: 'Papel' });
        expect(className).toContain('h-12');
        expect(className).not.toContain('h-10');
    });
});
