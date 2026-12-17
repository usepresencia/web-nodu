/**
 * Testes do estado do dropdown.
 *
 * @module use-dropdown.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDropdown } from './use-dropdown';

/** Dropdown mínimo: botão, um link dentro e um botão fora do contêiner. */
function Harness({ active = true }: { active?: boolean }) {
    const { expanded, listId, button, container, toggle, closeOnEscape } = useDropdown(active);
    return (
        <>
            <div ref={container} onKeyDown={closeOnEscape}>
                <button ref={button} type="button" aria-expanded={expanded} onClick={toggle}>
                    Abrir
                </button>
                {expanded && (
                    <ul id={listId}>
                        <li>
                            <a href="#dentro">Dentro</a>
                        </li>
                    </ul>
                )}
            </div>
            <button type="button">Fora</button>
        </>
    );
}

const opener = () => screen.getByRole('button', { name: 'Abrir' });

describe('useDropdown', () => {
    it('Escape fecha e devolve o foco ao botão', () => {
        render(<Harness />);
        fireEvent.click(opener());
        const link = screen.getByRole('link', { name: 'Dentro' });
        link.focus();
        fireEvent.keyDown(link, { key: 'Escape' });
        expect(opener().getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(opener());
    });

    it('clique fora fecha', () => {
        render(<Harness />);
        fireEvent.click(opener());
        fireEvent.pointerDown(screen.getByRole('button', { name: 'Fora' }));
        expect(opener().getAttribute('aria-expanded')).toBe('false');
    });

    it('clique dentro não fecha', () => {
        render(<Harness />);
        fireEvent.click(opener());
        fireEvent.pointerDown(screen.getByRole('link', { name: 'Dentro' }));
        expect(opener().getAttribute('aria-expanded')).toBe('true');
    });

    it('Tab que leva o foco para fora fecha', () => {
        render(<Harness />);
        fireEvent.click(opener());
        const link = screen.getByRole('link', { name: 'Dentro' });
        link.focus();
        fireEvent.focusOut(link, { relatedTarget: screen.getByRole('button', { name: 'Fora' }) });
        expect(opener().getAttribute('aria-expanded')).toBe('false');
    });

    it('foco que continua dentro não fecha', () => {
        render(<Harness />);
        fireEvent.click(opener());
        fireEvent.focusOut(opener(), {
            relatedTarget: screen.getByRole('link', { name: 'Dentro' }),
        });
        expect(opener().getAttribute('aria-expanded')).toBe('true');
    });

    it('barra recolhida (inativo) fica fechado', () => {
        const { rerender } = render(<Harness />);
        fireEvent.click(opener());
        expect(opener().getAttribute('aria-expanded')).toBe('true');
        rerender(<Harness active={false} />);
        expect(opener().getAttribute('aria-expanded')).toBe('false');
        fireEvent.click(opener());
        expect(opener().getAttribute('aria-expanded')).toBe('false');
    });
});
