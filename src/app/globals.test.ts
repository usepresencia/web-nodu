/**
 * Testes do tema: os tokens semânticos têm os valores do arquivo NODU Design System do Penpot.
 *
 * @module globals.test
 * @author presencia.com.br
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const css = readFileSync(fileURLToPath(new URL('./globals.css', import.meta.url)), 'utf8');

/** Valor declarado de uma variável CSS, ou undefined. */
const declared = (name: string) =>
    new RegExp(`--${name}:\\s*([^;]+);`).exec(css)?.[1]?.trim().toLowerCase();

/** Segue as referências `var(--x)` de `--color-<token>` até chegar a um valor literal. */
function resolveColor(token: string): string | undefined {
    let value = declared(`color-${token}`);
    for (let depth = 0; value?.startsWith('var(') && depth < 5; depth += 1) {
        value = declared(value.slice('var(--'.length, -1));
    }
    return value;
}

describe('Tema NODU', () => {
    it.each([
        ['card', '#f9f7ef'],
        ['popover', '#f9f7ef'],
        ['muted', '#c5c2af'],
        ['secondary', '#c5c2af'],
        ['muted-foreground', '#6b6b65'],
        ['border', '#bdbaa8'],
        ['input', '#bdbaa8'],
        ['ring', '#636b2f'],
        ['accent-foreground', '#27292b'],
        ['sidebar-primary', '#ede8d0'],
        ['sidebar-primary-foreground', '#27292b'],
        ['sidebar-muted', '#3d3f41'],
        ['sidebar-border', '#3d3f41'],
        ['destructive-foreground', '#f9f7ef'],
    ])('o token %s tem o valor do Penpot', (token, hex) => {
        expect(resolveColor(token)).toBe(hex);
    });

    it('o conteúdo vai até 1600px', () => {
        expect(css).toMatch(/--container-content:\s*1600px/);
    });
});
