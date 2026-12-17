/**
 * Testes dos textos que o histórico mostra para o expediente e as regras de prazo.
 *
 * @module version-values.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { formatBusinessHoursValue, formatDeadlineRuleValue } from './version-values';

describe('formatBusinessHoursValue', () => {
    it('mostra o início e o fim', () => {
        expect(formatBusinessHoursValue({ start: '08:00', end: '18:00' })).toBe('08:00 às 18:00');
    });

    it('valor de outro formato não é reconhecido', () => {
        expect(formatBusinessHoursValue({ start: 8 })).toBe('Valor não reconhecido.');
    });
});

describe('formatDeadlineRuleValue', () => {
    const rule = { name: 'Passagem', offset: 2, unit: 'business_hours', role: 'strategy' };

    it('mostra nome, prazo, papel e o uso', () => {
        expect(formatDeadlineRuleValue({ ...rule, active: true })).toBe(
            'Passagem\n2 horas úteis, Estratégico\nEm uso',
        );
        expect(formatDeadlineRuleValue({ ...rule, active: false })).toContain('Fora de uso');
    });

    it('valor de outro formato não é reconhecido', () => {
        expect(formatDeadlineRuleValue('x')).toBe('Valor não reconhecido.');
    });
});
