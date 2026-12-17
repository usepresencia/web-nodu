/**
 * Testes da tradução das linhas do registro em frases em português.
 *
 * @module audit-sentence.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { auditSentence, changedFields } from './audit-sentence';

describe('Tradução das alterações do registro', () => {
    it('RN-035: ignora mudança que é só ruído técnico', () => {
        expect(
            auditSentence({
                entity: 'profiles',
                action: 'update',
                before: { updatedAt: 'a', id: 1 },
                after: { updatedAt: 'b', id: 1 },
            }),
        ).toBeNull();
    });

    it('RF-025: conta a mudança em português com o nome', () => {
        expect(
            auditSentence({
                entity: 'profiles',
                action: 'update',
                before: { name: 'Ana', active: true },
                after: { name: 'Ana', active: false },
            }),
        ).toEqual({ sentence: 'alterou um usuário “Ana”', detail: 'ativo: true → false' });
    });

    it('RF-025: criação mostra o nome', () => {
        expect(
            auditSentence({
                entity: 'profiles',
                action: 'insert',
                before: null,
                after: { name: 'Ana' },
            }),
        ).toEqual({ sentence: 'criou um usuário “Ana”', detail: '' });
    });

    it('RNF-014: corta o nome em 60 caracteres e omite as aspas sem nome', () => {
        const r = auditSentence({
            entity: 'profiles',
            action: 'insert',
            before: null,
            after: { name: 'x'.repeat(80) },
        });
        expect(r?.sentence).toBe(`criou um usuário “${'x'.repeat(60)}”`);
        expect(
            auditSentence({ entity: 'profiles', action: 'insert', before: null, after: {} })
                ?.sentence,
        ).toBe('criou um usuário');
    });

    it('RNF-014: entidade desconhecida usa o próprio nome', () => {
        expect(
            auditSentence({ entity: 'outra_coisa', action: 'insert', before: null, after: {} })
                ?.sentence,
        ).toBe('criou outra coisa');
    });

    it('RNF-014: mostra vazio, alterado e preenchido', () => {
        const r = auditSentence({
            entity: 'profiles',
            action: 'update',
            before: { name: 'Ana', archivedAt: null, roles: ['sales'], email: 'a@x.com' },
            after: {
                name: 'Ana',
                archivedAt: '2026-12-14T10:00:00.000Z',
                roles: ['owner'],
                email: '',
            },
        });
        expect(r?.detail).toBe(
            'arquivamento: vazio → preenchido; papéis: alterado → alterado; e-mail: a@x.com → vazio',
        );
    });

    it('RNF-014: mostra até 3 campos com rótulo e corta o texto em 60', () => {
        const r = auditSentence({
            entity: 'profiles',
            action: 'update',
            before: { name: 'a', email: 'b', active: true, hiddenScreens: [] },
            after: { name: 'z'.repeat(70), email: 'c', active: false, hiddenScreens: ['x'] },
        });
        expect(r?.detail).toBe(`nome: a → ${'z'.repeat(60)}; e-mail: b → c; ativo: true → false`);
    });

    it('RNF-014: sem campos com rótulo mostra até 2 técnicos', () => {
        const r = auditSentence({
            entity: 'profiles',
            action: 'update',
            before: { a_b: 1, c: 2, d: 3 },
            after: { a_b: 2, c: 3, d: 4 },
        });
        expect(r?.detail).toBe('a b: 1 → 2; c: 2 → 3');
    });

    it('RN-035: ignora mudança só em updatedAt, authSub e firebaseUid', () => {
        expect(
            auditSentence({
                entity: 'profiles',
                action: 'update',
                before: { updatedAt: 'a', authSub: 'x', firebaseUid: 'u1' },
                after: { updatedAt: 'b', authSub: 'y', firebaseUid: 'u2' },
            }),
        ).toBeNull();
    });

    it('RNF-014: remoção vira "removeu" com o nome', () => {
        expect(
            auditSentence({
                entity: 'profiles',
                action: 'delete',
                before: { name: 'Ana' },
                after: {},
            }),
        ).toEqual({ sentence: 'removeu um usuário “Ana”', detail: '' });
    });

    it('RNF-014: campos alterados vazio sem os dois lados', () => {
        expect(changedFields(null, { a: 1 })).toEqual([]);
    });

    it('RNF-014: marca como técnico o campo sem rótulo', () => {
        expect(changedFields({ name: 'a', foo: 1 }, { name: 'b', foo: 2 })).toEqual([
            { field: 'nome', from: 'a', to: 'b', technical: false },
            { field: 'foo', from: '1', to: '2', technical: true },
        ]);
    });

    describe('changedFields: bordas', () => {
        it('campo que só existe no antes aparece como esvaziado', () => {
            expect(changedFields({ name: 'Ana', apelido: 'Aninha' }, { name: 'Ana' })).toEqual([
                { field: 'apelido', from: 'Aninha', to: 'vazio', technical: true },
            ]);
        });

        it('valores iguais, inclusive vetores, não contam como mudança', () => {
            expect(
                changedFields(
                    { roles: ['sales'], active: true },
                    { roles: ['sales'], active: true },
                ),
            ).toEqual([]);
        });
    });
    describe('entidades das configurações', () => {
        it('produto: nome e preço em reais, nunca em centavos', () => {
            expect(
                auditSentence({
                    entity: 'product',
                    action: 'update',
                    before: { code: 'visao', name: 'Visão', priceCents: null, active: true },
                    after: { code: 'visao', name: 'Visão', priceCents: 150000, active: true },
                }),
            ).toEqual({
                sentence: 'alterou o produto “Visão”',
                detail: 'preço: sem preço → R$\u00a01.500,00',
            });
        });

        it('configuração: rótulo da chave e "padrão" quando volta a seguir o padrão', () => {
            expect(
                auditSentence({
                    entity: 'config',
                    action: 'update',
                    before: { key: 'brand', value: { agency: 'Aurora', contact: '' } },
                    after: { key: 'brand', value: null },
                }),
            ).toEqual({
                sentence: 'alterou a configuração “identidade”',
                detail: 'valor: agência: Aurora, contato: vazio → padrão',
            });
            expect(
                auditSentence({
                    entity: 'config',
                    action: 'insert',
                    before: null,
                    after: { key: 'business_hours', value: { start: '09:00', end: '18:00' } },
                })?.sentence,
            ).toBe('criou a configuração “expediente”');
            expect(
                auditSentence({
                    entity: 'config',
                    action: 'insert',
                    before: null,
                    after: { key: 'publication_checklist', value: [] },
                })?.sentence,
            ).toBe('criou a configuração “checklist de publicação”');
        });

        it('valor objeto: mostra o que mudou na marca, no expediente e no checklist', () => {
            const detail = (key: string, before: unknown, after: unknown) =>
                auditSentence({
                    entity: 'config',
                    action: 'update',
                    before: { key, value: before },
                    after: { key, value: after },
                })?.detail;
            expect(
                detail(
                    'brand',
                    { agency: 'Aurora', contact: 'a@x.com' },
                    { agency: 'Aurora Digital', contact: 'a@x.com' },
                ),
            ).toBe('agência: Aurora → Aurora Digital');
            expect(
                detail(
                    'business_hours',
                    { start: '09:00', end: '18:00' },
                    { start: '08:00', end: '18:00' },
                ),
            ).toBe('início: 09:00 → 08:00');
            expect(
                detail(
                    'publication_checklist',
                    [{ id: 'a', name: 'Briefing' }],
                    [
                        { id: 'a', name: 'Briefing' },
                        { id: 'b', name: 'Arte' },
                    ],
                ),
            ).toBe('itens: Briefing → Briefing, Arte');
        });

        it('checklist longo mostra os itens inteiros que cabem e "e mais N"', () => {
            const items = ['a'.repeat(25), 'b'.repeat(25), 'c'.repeat(25)].map((name, i) => ({
                id: String(i),
                name,
            }));
            const detail = auditSentence({
                entity: 'config',
                action: 'update',
                before: { key: 'publication_checklist', value: [{ id: 'x', name: 'Antes' }] },
                after: { key: 'publication_checklist', value: items },
            })?.detail;
            expect(detail).toBe(`itens: Antes → ${'a'.repeat(25)}, ${'b'.repeat(25)}, e mais 1`);
        });

        it.each([
            [
                'brand',
                { agency: 'Aurora', contact: 'a@x.com' },
                'agência: Aurora, contato: a@x.com',
            ],
            ['business_hours', { start: '09:00', end: '18:00' }, 'início: 09:00, fim: 18:00'],
            [
                'publication_checklist',
                [
                    { id: 'a', name: 'Briefing' },
                    { id: 'b', name: 'Arte' },
                ],
                'Briefing, Arte',
            ],
        ])('%s: do padrão para o valor e de volta mostra o valor gravado', (key, value, text) => {
            const detail = (before: unknown, after: unknown) =>
                auditSentence({
                    entity: 'config',
                    action: 'update',
                    before: { key, value: before },
                    after: { key, value: after },
                })?.detail;
            expect(detail(null, value)).toBe(`valor: padrão → ${text}`);
            expect(detail(value, null)).toBe(`valor: ${text} → padrão`);
        });

        it('rótulos dos campos evento e código', () => {
            expect(changedFields({ event: 'a', code: 'x' }, { event: 'b', code: 'y' })).toEqual([
                { field: 'evento', from: 'a', to: 'b', technical: false },
                { field: 'código', from: 'x', to: 'y', technical: false },
            ]);
        });

        it('feriado: inclusão com o nome e data em dia/mês/ano', () => {
            expect(
                auditSentence({
                    entity: 'holiday',
                    action: 'insert',
                    before: null,
                    after: { date: '2026-03-19', name: 'Aniversário da cidade', archivedAt: null },
                }),
            ).toEqual({ sentence: 'criou um feriado “Aniversário da cidade”', detail: '' });
            expect(
                auditSentence({
                    entity: 'holiday',
                    action: 'update',
                    before: { date: '2026-03-19', name: 'Aniversário', archivedAt: null },
                    after: { date: '2026-03-20', name: 'Aniversário', archivedAt: null },
                })?.detail,
            ).toBe('data: 19/03/2026 → 20/03/2026');
        });

        it('regra de prazo: prazo, unidade e papel em português', () => {
            expect(
                auditSentence({
                    entity: 'deadline_rule',
                    action: 'update',
                    before: {
                        name: 'Campanha parada',
                        event: 'campaign_stalled',
                        offset: 1,
                        unit: 'business_hours',
                        role: 'performance',
                    },
                    after: {
                        name: 'Campanha parada',
                        event: 'campaign_stalled',
                        offset: 2,
                        unit: 'business_days',
                        role: 'strategy',
                    },
                }),
            ).toEqual({
                sentence: 'alterou a regra de prazo “Campanha parada”',
                detail: 'prazo: 1 → 2; unidade: Horas úteis → Dias úteis; papel: Tráfego pago → Estratégico',
            });
        });
    });
});
