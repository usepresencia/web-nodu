/**
 * Testes da página raiz do painel Comercial.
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

describe('Painel Comercial', () => {
    it('RN-002: exige o painel sales e mostra o estado vazio', async () => {
        render(await Page());
        expect(requirePanel).toHaveBeenCalledWith('sales');
        expect(screen.getByRole('heading', { level: 1, name: 'Comercial' })).toBeTruthy();
        expect(screen.getByText('O painel Comercial chega na próxima etapa da NODU.')).toBeTruthy();
        expect(metadata.title).toBe('Comercial');
    });
});
