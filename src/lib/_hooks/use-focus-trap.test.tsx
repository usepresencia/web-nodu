/**
 * Testes do ciclo de contenção do foco.
 *
 * @module use-focus-trap.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { useFocusTrap } from './use-focus-trap';

function Fixture({ active, empty = false }: { active: boolean; empty?: boolean }) {
    const ref = useRef<HTMLDivElement>(null);
    useFocusTrap(ref, active);
    return (
        <div ref={ref}>
            {!empty && (
                <>
                    <button>Primeiro</button>
                    <a href="/ultimo">Último</a>
                </>
            )}
        </div>
    );
}

describe('useFocusTrap', () => {
    it('ativa e remove a contenção, inclusive ao desmontar', () => {
        const { rerender, unmount } = render(<Fixture active={false} />);
        const first = screen.getByRole('button');
        const last = screen.getByRole('link');
        last.focus();
        expect(fireEvent.keyDown(document, { key: 'Tab' })).toBe(true);
        rerender(<Fixture active />);
        expect(fireEvent.keyDown(document, { key: 'Tab' })).toBe(false);
        expect(document.activeElement).toBe(first);
        fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
        expect(document.activeElement).toBe(last);
        rerender(<Fixture active={false} />);
        expect(fireEvent.keyDown(document, { key: 'Tab' })).toBe(true);
        rerender(<Fixture active />);
        unmount();
        expect(fireEvent.keyDown(document, { key: 'Tab' })).toBe(true);
    });
    it('não consome Tab em um contêiner vazio', () => {
        render(<Fixture active empty />);
        expect(fireEvent.keyDown(document, { key: 'Tab' })).toBe(true);
        expect(fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })).toBe(true);
    });
});
