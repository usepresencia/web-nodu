/**
 * Testes do painel flutuante dos seletores da barra lateral.
 *
 * @module dropdown-panel.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { dropdownItemVariants, DropdownPanel } from './dropdown-panel';

describe('DropdownPanel', () => {
    it('abre como camada sobre o conteúdo, ancorada abaixo do botão, sem empurrar a barra', () => {
        render(
            <DropdownPanel id="lista">
                <li>Item</li>
            </DropdownPanel>,
        );
        const list = screen.getByRole('list');
        expect(list.id).toBe('lista');
        expect(list.className).toMatch(/\babsolute\b/);
        expect(list.className).toMatch(/\btop-full\b/);
        expect(list.className).toMatch(/\bz-20\b/);
        expect(list.className).toMatch(/\boverflow-y-auto\b/);
    });

    it('é um card sem borda, destacado pela sombra de sobreposição sobre a barra escura', () => {
        render(
            <DropdownPanel id="lista">
                <li>Item</li>
            </DropdownPanel>,
        );
        const classes = screen.getByRole('list').className.split(' ');
        for (const token of [
            'bg-popover',
            'text-popover-foreground',
            'rounded-md',
            'p-1',
            'shadow-overlay',
        ]) {
            expect(classes).toContain(token);
        }
        expect(classes.filter(token => token.startsWith('border'))).toEqual([]);
    });

    it('itens ocupam a linha toda, com cantos e o destaque do Kontal ao passar o mouse e no foco', () => {
        const classes = dropdownItemVariants().split(' ');
        for (const token of [
            'block',
            'w-full',
            'rounded-sm',
            'hover:bg-muted',
            'focus-visible:bg-muted',
        ]) {
            expect(classes).toContain(token);
        }
    });
});
