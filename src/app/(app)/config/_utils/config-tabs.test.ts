/**
 * Testes das abas e subpartes da tela de configurações.
 *
 * @module config-tabs.test
 * @author presencia.com.br
 */
import type { Me, Role } from '@/lib/api/schemas/me';
import { describe, expect, it } from 'vitest';
import { CONFIG_TABS, resolveSection, sectionHref, visibleTabs } from './config-tabs';

const COMPANY = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

const me = (roles: Role[]): Me => ({
    id: '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d5e',
    email: 'ana@presencia.com.br',
    name: 'Ana',
    roles,
    panels: { sales: null, operations: null, traffic: null },
    financial: false,
    hiddenScreens: [],
    workspace: { id: COMPANY, name: 'Presencia' },
    workspaces: [{ id: COMPANY, name: 'Presencia' }],
    brand: { agency: 'Presencia', contact: '' },
});

const tab = (key: string) => CONFIG_TABS.find(candidate => candidate.key === key)!;

describe('CONFIG_TABS', () => {
    it('tem as seis abas na ordem, com as subpartes do desenho', () => {
        expect(
            CONFIG_TABS.map(item => [item.key, item.sections.map(section => section.label)]),
        ).toEqual([
            ['usuarios', ['Pessoas', 'Arquivadas']],
            ['produtos', ['PULSO', 'PROVA', 'Avulsos', 'Versões']],
            ['empresa', ['Identidade', 'Versões']],
            ['checklist', ['Itens', 'Versões']],
            ['calendario', ['Feriados', 'Expediente', 'Regras de prazo', 'Versões']],
            ['registro', ['Acessos', 'Alterações']],
        ]);
    });
});

describe('visibleTabs', () => {
    it('o Proprietário vê as seis abas na ordem', () => {
        expect(visibleTabs(me(['owner'])).map(item => item.label)).toEqual([
            'Usuários',
            'Produtos',
            'Empresa',
            'Checklist',
            'Calendário',
            'Registro',
        ]);
    });

    it('o Estratégico vê só o Registro', () => {
        expect(visibleTabs(me(['strategy'])).map(item => item.key)).toEqual(['registro']);
    });

    it('Comercial e Tráfego pago não veem aba nenhuma', () => {
        expect(visibleTabs(me(['sales']))).toEqual([]);
        expect(visibleTabs(me(['performance']))).toEqual([]);
    });
});

describe('resolveSection', () => {
    it('devolve a subparte pedida', () => {
        expect(resolveSection(tab('produtos').sections, 'avulsos').label).toBe('Avulsos');
    });

    it('?secao= desconhecida ou ausente cai na primeira subparte', () => {
        expect(resolveSection(tab('produtos').sections, 'qualquer').key).toBe('pulso');
        expect(resolveSection(tab('calendario').sections, undefined).key).toBe('feriados');
    });
});

describe('sectionHref', () => {
    it('usa ?secao= na rota da aba', () => {
        expect(sectionHref(tab('produtos'), tab('produtos').sections[1]!)).toBe(
            '/config/produtos?secao=prova',
        );
    });

    it('Arquivadas e Alterações apontam para o que já existe', () => {
        expect(sectionHref(tab('usuarios'), tab('usuarios').sections[1]!)).toBe(
            '/config/usuarios/arquivadas',
        );
        expect(sectionHref(tab('registro'), tab('registro').sections[1]!)).toBe(
            '/config/registro?aba=alteracoes',
        );
    });
});
