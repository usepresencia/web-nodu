/**
 * Testes do Avatar.
 *
 * @module avatar.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from './avatar';

describe('Avatar', () => {
    it('mostra as iniciais escondidas do leitor de tela', () => {
        render(<Avatar name="Ana Souza" />);
        const avatar = screen.getByText('AS');
        expect(avatar.getAttribute('aria-hidden')).toBe('true');
    });

    it('na barra usa o fundo da barra e o tamanho pequeno', () => {
        render(<Avatar name="Ana" variant="sidebar" size="sm" />);
        expect(screen.getByText('A').className).toMatch(
            /bg-sidebar-muted.*size-8|size-8.*bg-sidebar-muted/,
        );
    });
});
