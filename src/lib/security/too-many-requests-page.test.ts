/**
 * Testes da página estática do 429.
 *
 * @module lib/security/too-many-requests-page.test
 * @author presencia.com.br
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tooManyRequestsHtml } from './too-many-requests-page';

const css = readFileSync('src/app/globals.css', 'utf8');
const token = (name: string) => new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css)?.[1];

describe('tooManyRequestsHtml', () => {
    it('as cores repetidas na página batem com o tema (beige, graphite, graphite-muted)', () => {
        const html = tooManyRequestsHtml('n');
        for (const name of ['beige', 'graphite', 'graphite-muted']) {
            const value = token(name);
            expect(value, `--${name} em globals.css`).toBeTruthy();
            expect(html).toContain(value);
        }
    });
});
