/**
 * Testes dos schemas das regras de prazo e do catálogo de eventos.
 *
 * @module deadline-rules.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import {
    deadlineEventsSchema,
    deadlineRuleSchema,
    deadlineRulesSchema,
    type DeadlineEvent,
    type DeadlineRule,
} from './deadline-rules';

const rule: DeadlineRule = {
    id: '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d5e',
    name: 'Primeiro contato',
    event: 'handoff_new',
    eventLabel: 'Novo repasse',
    offset: 4,
    unit: 'business_hours',
    role: 'strategy',
    active: true,
    version: 1,
    archivedAt: null,
    exampleDueAt: '2026-12-18T12:00:00.000Z',
};

const event: DeadlineEvent = {
    code: 'handoff_new',
    label: 'Novo repasse',
    units: ['business_hours', 'business_days'],
};

describe('deadlineRulesSchema', () => {
    it('aceita a lista de GET /deadline-rules', () => {
        expect(deadlineRulesSchema.parse({ rules: [rule] })).toEqual({ rules: [rule] });
    });

    it('recusa unidade desconhecida', () => {
        expect(deadlineRuleSchema.safeParse({ ...rule, unit: 'weeks' }).success).toBe(false);
    });

    it('recusa regra sem o exemplo de prazo', () => {
        expect(deadlineRuleSchema.safeParse({ ...rule, exampleDueAt: undefined }).success).toBe(
            false,
        );
    });
});

describe('deadlineEventsSchema', () => {
    it('aceita o catálogo de GET /deadline-rules/events', () => {
        expect(deadlineEventsSchema.parse({ events: [event] })).toEqual({ events: [event] });
    });

    it('recusa evento sem as unidades', () => {
        expect(
            deadlineEventsSchema.safeParse({ events: [{ code: 'x', label: 'X' }] }).success,
        ).toBe(false);
    });
});
