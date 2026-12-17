/**
 * Schemas da resposta de `GET /config` e da marca da empresa.
 *
 * @module settings
 * @author presencia.com.br
 */
import { z } from 'zod';

/** Marca da empresa: nome da agência e contato que aparecem nos materiais. */
export const brandSchema = z.object({ agency: z.string(), contact: z.string() });

const state = <S extends z.ZodType>(value: S) => z.object({ value, version: z.number().int() });

/** Resposta de `GET /config`: valor efetivo (com o padrão aplicado) e versão de cada chave. */
export const settingsSchema = z.object({
    brand: state(brandSchema),
    publication_checklist: state(z.array(z.object({ id: z.string(), name: z.string() }))),
    business_hours: state(z.object({ start: z.string(), end: z.string() })),
});

/** Configurações da empresa, já validadas. */
export type Settings = z.infer<typeof settingsSchema>;
