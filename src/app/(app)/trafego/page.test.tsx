/**
 * Testes da página raiz do painel Tráfego pago.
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

describe('Painel Tráfego pago', () => {
    it('RN-002: exige o painel traffic e mostra o estado vazio', async () => {
        render(await Page());
        expect(requirePanel).toHaveBeenCalledWith('traffic');
        expect(screen.getByRole('heading', { level: 1, name: 'Tráfego pago' })).toBeTruthy();
        expect(
            screen.getByText('O painel Tráfego pago chega na próxima etapa da NODU.'),
        ).toBeTruthy();
        expect(metadata.title).toBe('Tráfego pago');
    });
});
