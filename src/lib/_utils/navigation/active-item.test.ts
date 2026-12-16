/**
 * Testes do item ativo, com a navegação de exemplo do legado.
 *
 * @module active-item.test
 * @author presencia.com.br
 */
import { House } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { findActiveItem, panelOwnsPath } from './active-item';
import { PANELS, SETTINGS_SECTION, type NavItem, type Panel } from './panels';

const item = (title: string, href: string, extra: Partial<NavItem> = {}): NavItem => ({
    title,
    href,
    icon: House,
    ...extra,
});

const panel = item('Painel', '/comercial', { exact: true });
const leads = item('Leads', '/comercial/leads', {
    aliases: ['/comercial/a', '/comercial/b', '/comercial/lead'],
});
const deliveries = item('Entregas', '/passagens');
const sample = [panel, leads, deliveries];

const sales: Panel = { ...PANELS[0], items: sample };

describe('findActiveItem', () => {
    it('RF-014: o Painel exato não acende em /comercial/leads', () => {
        expect(findActiveItem(sample, '/comercial/leads')).toBe(leads);
        expect(findActiveItem([panel], '/comercial/leads')).toBeUndefined();
    });

    it('RF-014: o Painel exato acende na própria rota', () => {
        expect(findActiveItem(sample, '/comercial')).toBe(panel);
    });

    it('RF-014: Leads acende em /comercial/leads/123', () => {
        expect(findActiveItem(sample, '/comercial/leads/123')).toBe(leads);
    });

    it('RF-014: o alias /comercial/lead acende Leads', () => {
        expect(findActiveItem(sample, '/comercial/lead/9')).toBe(leads);
    });

    it('vence o prefixo mais longo', () => {
        const parent = item('Comercial', '/comercial');
        expect(findActiveItem([parent, leads], '/comercial/leads/1')).toBe(leads);
    });

    it('/comercialx não casa com /comercial', () => {
        expect(findActiveItem([item('Comercial', '/comercial')], '/comercialx')).toBeUndefined();
    });

    it('/config/usuarios/arquivadas acende Usuários e acessos', () => {
        expect(findActiveItem(SETTINGS_SECTION.items, '/config/usuarios/arquivadas')?.title).toBe(
            'Usuários e acessos',
        );
    });
});

describe('panelOwnsPath', () => {
    it('a raiz do painel é dona de tudo abaixo dela', () => {
        expect(panelOwnsPath(PANELS[0], '/comercial/leads')).toBe(true);
        expect(panelOwnsPath(PANELS[0], '/comercial')).toBe(true);
    });

    it('não é dona de rota parecida nem de outra rota', () => {
        expect(panelOwnsPath(PANELS[0], '/comercialx')).toBe(false);
        expect(panelOwnsPath(PANELS[0], '/inicio')).toBe(false);
    });

    it('é dona pelos aliases', () => {
        expect(panelOwnsPath(sales, '/comercial/a/1')).toBe(true);
        expect(panelOwnsPath(sales, '/passagens/2')).toBe(true);
    });
});
