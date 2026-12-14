/**
 * Testes do campo de texto do design system.
 *
 * @module input.test
 * @vitest-environment jsdom
 * @author presencia.com.br
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from './input';

describe('Input', () => {
    it('é um campo de texto com o estilo padrão', () => {
        render(<Input aria-label="Nome" name="name" />);
        const input = screen.getByRole('textbox', { name: 'Nome' });
        expect(input.className).toContain('border-input');
    });

    it('a classe recebida vence a padrão', () => {
        render(<Input aria-label="Nome" className="h-12" />);
        const { className } = screen.getByRole('textbox', { name: 'Nome' });
        expect(className).toContain('h-12');
        expect(className).not.toContain('h-10');
    });
});
