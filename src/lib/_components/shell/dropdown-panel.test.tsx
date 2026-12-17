/**
 * Testes do painel flutuante dos seletores da barra lateral.
 *
 * @module dropdown-panel.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { dropdownItemClass, DropdownPanel } from './dropdown-panel';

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

    it('tem o desenho de card do dropdown do Kontal: superfície clara, borda, cantos e sombra', () => {
        render(
            <DropdownPanel id="lista">
                <li>Item</li>
            </DropdownPanel>,
        );
        const { className } = screen.getByRole('list');
        for (const token of [
            'bg-popover',
            'text-popover-foreground',
            'border',
            'rounded-md',
            'p-1',
            'shadow-md',
        ]) {
            expect(className.split(' ')).toContain(token);
        }
        expect(className).not.toMatch(/bg-sidebar/);
    });

    it('ocupa a largura do botão quando pedido, como no seletor de setor', () => {
        render(
            <DropdownPanel id="lista" fullWidth>
                <li>Item</li>
            </DropdownPanel>,
        );
        expect(screen.getByRole('list').className).toMatch(/\binset-x-0\b/);
    });

    it('itens ocupam a linha toda, com cantos e o destaque do Kontal ao passar o mouse e no foco', () => {
        const classes = dropdownItemClass.split(' ');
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
