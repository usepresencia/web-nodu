/**
 * Testes das seções da barra que cada pessoa vê.
 *
 * @module visible-sections.test
 * @author presencia.com.br
 */
import type { Me, Role } from '@/lib/api/schemas/me';
import { describe, expect, it } from 'vitest';
import { allowedPanels, visibleSections } from './visible-sections';

const me = (roles: Role[], panels: Partial<Me['panels']> = {}): Me => ({
    id: '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d5e',
    email: 'ana@presencia.com.br',
    name: 'Ana',
    roles,
    panels: { sales: null, operations: null, traffic: null, ...panels },
    financial: false,
    hiddenScreens: [],
    workspace: { id: 'presencia', name: 'Presencia' },
});

const titles = (person: Me, panel: Parameters<typeof visibleSections>[1]) =>
    visibleSections(person, panel).map(section => [
        section.title,
        section.items.map(item => item.title),
    ]);

describe('allowedPanels', () => {
    it('ignora os painéis null e mantém a ordem', () => {
        expect(allowedPanels(me([], { traffic: 'read', sales: 'full' }))).toEqual([
            'sales',
            'traffic',
        ]);
    });
});

describe('visibleSections', () => {
    it('RF-014: Proprietário vê Usuários e acessos e Registro do sistema', () => {
        expect(titles(me(['owner'], { sales: 'full' }), 'sales')).toEqual([
            ['PRINCIPAL', ['Início']],
            ['COMERCIAL', ['Painel']],
            ['CONFIGURAÇÃO', ['Usuários e acessos', 'Registro do sistema']],
        ]);
    });

    it('RF-014: Estratégico vê só o Registro', () => {
        expect(titles(me(['strategy'], { operations: 'full' }), 'operations')).toEqual([
            ['PRINCIPAL', ['Início']],
            ['OPERACIONAL', ['Painel']],
            ['CONFIGURAÇÃO', ['Registro do sistema']],
        ]);
    });

    it('RF-014: Comercial não vê a seção CONFIGURAÇÃO', () => {
        expect(titles(me(['sales'], { sales: 'full' }), 'sales')).toEqual([
            ['PRINCIPAL', ['Início']],
            ['COMERCIAL', ['Painel']],
        ]);
    });

    it('o título da seção do Tráfego pago fica em maiúsculas', () => {
        expect(visibleSections(me(['performance'], { traffic: 'full' }), 'traffic')[1].title).toBe(
            'TRÁFEGO PAGO',
        );
    });

    it('sem painel não há seção de painel', () => {
        expect(titles(me(['sales']), null)).toEqual([['PRINCIPAL', ['Início']]]);
    });
});
