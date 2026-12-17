/**
 * Schemas da resposta de `GET /config` e da marca da empresa.
 *
 * @module settings
 * @author presencia.com.br
 */
import { z } from 'zod';

/** Marca da empresa: nome da agência e contato que aparecem nos materiais. */
export const brandSchema = z.object({ agency: z.string(), contact: z.string() });

/** Itens do checklist de publicação: código estável e nome. */
export const checklistSchema = z.array(z.object({ id: z.string(), name: z.string() }));

/** Expediente da empresa: início e fim do dia útil, `HH:MM`. */
export const businessHoursSchema = z.object({ start: z.string(), end: z.string() });

const state = <S extends z.ZodType>(value: S) => z.object({ value, version: z.number().int() });

/** Resposta de `PUT /config/:key`: o valor gravado e a versão nova. */
export const savedSettingSchema = state(z.unknown());

/** Resposta de `GET /config`: valor efetivo (com o padrão aplicado) e versão de cada chave. */
export const settingsSchema = z.object({
    brand: state(brandSchema),
    publication_checklist: state(checklistSchema),
    business_hours: state(businessHoursSchema),
});

/** Configurações da empresa, já validadas. */
export type Settings = z.infer<typeof settingsSchema>;
