/**
 * Testes da escolha do painel atual.
 *
 * @module current-panel.test
 * @author presencia.com.br
 */
import { describe, expect, it, vi } from 'vitest';

vi.mock('./panels', async original => {
    const actual = await original<typeof import('./panels')>();
    const extra = { title: 'Entregas', href: '/passagens', icon: actual.PANELS[0].icon };
    return {
        ...actual,
        PANELS: actual.PANELS.map(panel =>
            panel.key === 'traffic' ? panel : { ...panel, items: [...panel.items, extra] },
        ),
    };
});

const { currentPanel, owningPanel, PANEL_COOKIE } = await import('./current-panel');

describe('owningPanel', () => {
    it('/comercial/leads é sales', () => {
        expect(owningPanel('/comercial/leads', ['sales', 'operations'])).toBe('sales');
    });

    it('/passagens em dois painéis liberados é null', () => {
        expect(owningPanel('/passagens', ['sales', 'operations'])).toBeNull();
    });

    it('/passagens com um só dos donos liberado é dele', () => {
        expect(owningPanel('/passagens', ['operations', 'traffic'])).toBe('operations');
    });

    it('/inicio é null', () => {
        expect(owningPanel('/inicio', ['sales'])).toBeNull();
    });

    it('rota de painel não liberado é null', () => {
        expect(owningPanel('/trafego', ['sales'])).toBeNull();
    });
});

describe('currentPanel', () => {
    it('o cookie se chama nodu-panel', () => {
        expect(PANEL_COOKIE).toBe('nodu-panel');
    });

    it('rota de um painel vence o cookie', () => {
        expect(currentPanel('/operacional', ['sales', 'operations'], 'sales')).toBe('operations');
    });

    it('rota de vários ou de nenhum usa o cookie válido', () => {
        expect(currentPanel('/passagens', ['sales', 'operations'], 'operations')).toBe(
            'operations',
        );
        expect(currentPanel('/inicio', ['sales', 'traffic'], 'traffic')).toBe('traffic');
    });

    it('cookie inválido ou de painel não liberado vale o primeiro liberado na ordem', () => {
        expect(currentPanel('/inicio', ['operations', 'traffic'], 'lixo')).toBe('operations');
        expect(currentPanel('/inicio', ['operations', 'traffic'], 'sales')).toBe('operations');
        expect(currentPanel('/inicio', ['traffic', 'sales'], undefined)).toBe('sales');
    });

    it('sem painel liberado é null', () => {
        expect(currentPanel('/inicio', [], 'sales')).toBeNull();
    });
});
