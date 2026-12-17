/**
 * Schemas das respostas das rotas de regras de prazo.
 *
 * @module deadline-rules
 * @author presencia.com.br
 */
import { z } from 'zod';
import { roleSchema } from './me';

const unitSchema = z.enum(['business_hours', 'business_days', 'calendar_days']);

/** Regra de prazo com o rótulo do evento e um exemplo de vencimento. */
export const deadlineRuleSchema = z.object({
    id: z.string(),
    name: z.string(),
    event: z.string(),
    eventLabel: z.string(),
    offset: z.number().int(),
    unit: unitSchema,
    role: roleSchema,
    active: z.boolean(),
    version: z.number().int(),
    archivedAt: z.string().nullable(),
    exampleDueAt: z.string(),
});

/** Valor versionado de uma regra: tudo o que o proprietário edita. */
export const deadlineRuleValueSchema = deadlineRuleSchema.pick({
    name: true,
    offset: true,
    unit: true,
    role: true,
    active: true,
});

const deadlineEventSchema = z.object({
    code: z.string(),
    label: z.string(),
    units: z.array(unitSchema),
});

/** Resposta de `GET /deadline-rules`. */
export const deadlineRulesSchema = z.object({ rules: z.array(deadlineRuleSchema) });

/** Resposta de `GET /deadline-rules/events`. */
export const deadlineEventsSchema = z.object({ events: z.array(deadlineEventSchema) });

/** Unidade em que um prazo é contado. */
export type DeadlineUnit = z.infer<typeof unitSchema>;

/** Regra de prazo já validada. */
export type DeadlineRule = z.infer<typeof deadlineRuleSchema>;

/** Evento do catálogo de prazos, já validado. */
export type DeadlineEvent = z.infer<typeof deadlineEventSchema>;
