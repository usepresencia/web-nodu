/**
 * Testes das abas e subpartes da tela de configurações.
 *
 * @module config-tabs.test
 * @author presencia.com.br
 */
import { makeMe } from '@/lib/test/make-me';
import { describe, expect, it } from 'vitest';
import {
    CONFIG_TABS,
    resolveSection,
    sectionHref,
    visibleConfigSections,
    visibleTabs,
} from './config-tabs';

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
        expect(visibleTabs(makeMe(['owner'])).map(item => item.label)).toEqual([
            'Usuários',
            'Produtos',
            'Empresa',
            'Checklist',
            'Calendário',
            'Registro',
        ]);
    });

    it('o Estratégico vê só o Registro', () => {
        expect(visibleTabs(makeMe(['strategy'])).map(item => item.key)).toEqual(['registro']);
    });

    it('Comercial e Tráfego pago não veem aba nenhuma', () => {
        expect(visibleTabs(makeMe(['sales']))).toEqual([]);
        expect(visibleTabs(makeMe(['performance']))).toEqual([]);
    });
});

describe('visibleConfigSections', () => {
    it('Alterações só aparece para o Proprietário', () => {
        const registro = tab('registro');
        expect(visibleConfigSections(registro, makeMe(['owner'])).map(s => s.key)).toEqual([
            'acessos',
            'alteracoes',
        ]);
        expect(visibleConfigSections(registro, makeMe(['strategy'])).map(s => s.key)).toEqual([
            'acessos',
        ]);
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
