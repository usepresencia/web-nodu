/**
 * Testes do campo de texto de várias linhas do design system.
 *
 * @module textarea.test
 * @vitest-environment jsdom
 * @author presencia.com.br
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Textarea } from './textarea';

describe('Textarea', () => {
    it('é um campo de várias linhas com o estilo padrão', () => {
        render(<Textarea aria-label="Itens" name="text" />);
        expect(screen.getByRole('textbox', { name: 'Itens' }).className).toContain('border-input');
    });

    it('a classe recebida vence a padrão', () => {
        render(<Textarea aria-label="Itens" className="min-h-64" />);
        const { className } = screen.getByRole('textbox', { name: 'Itens' });
        expect(className).toContain('min-h-64');
        expect(className).not.toContain('min-h-32');
    });
});
