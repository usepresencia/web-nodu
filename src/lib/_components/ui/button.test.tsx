/**
 * Testes do botão do design system.
 *
 * @module button.test
 * @vitest-environment jsdom
 * @author presencia.com.br
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './button';

describe('Button', () => {
    it('é um botão com a variante padrão', () => {
        render(<Button type="submit">Sair</Button>);
        const button = screen.getByRole('button', { name: 'Sair' });
        expect(button.getAttribute('type')).toBe('submit');
        expect(button.className).toContain('bg-primary');
    });

    it('aplica a variante de contorno', () => {
        render(<Button variant="outline">Sair</Button>);
        const { className } = screen.getByRole('button', { name: 'Sair' });
        expect(className).toContain('border-input');
        expect(className).not.toContain('bg-primary');
    });

    it('com asChild vira o elemento filho, como um link', () => {
        render(
            <Button asChild>
                <a href="/inicio">Voltar ao início</a>
            </Button>,
        );
        const link = screen.getByRole('link', { name: 'Voltar ao início' });
        expect(link.getAttribute('href')).toBe('/inicio');
        expect(link.className).toContain('bg-primary');
    });

    it('a classe recebida vence a da variante', () => {
        render(<Button className="h-12">Entrar</Button>);
        const { className } = screen.getByRole('button', { name: 'Entrar' });
        expect(className).toContain('h-12');
        expect(className).not.toContain('h-10');
    });
});
