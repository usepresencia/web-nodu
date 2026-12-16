/**
 * Testes da página raiz do painel Operacional.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const requirePanel = vi.fn();
vi.mock('@/lib/auth/require-panel', () => ({ requirePanel }));

const { default: Page, metadata } = await import('./page');

describe('Painel Operacional', () => {
    it('RN-002: exige o painel operations e mostra o estado vazio', async () => {
        render(await Page());
        expect(requirePanel).toHaveBeenCalledWith('operations');
        expect(screen.getByRole('heading', { level: 1, name: 'Operacional' })).toBeTruthy();
        expect(
            screen.getByText('O painel Operacional chega na próxima etapa da NODU.'),
        ).toBeTruthy();
        expect(metadata.title).toBe('Operacional');
    });
});
