/**
 * Schemas das respostas das rotas de feriados.
 *
 * @module holidays
 * @author presencia.com.br
 */
import { z } from 'zod';

/** Feriado nacional (sem `id`) ou da empresa. */
export const holidaySchema = z.object({
    id: z.string().nullable(),
    date: z.string(),
    name: z.string(),
    national: z.boolean(),
    archivedAt: z.string().nullable(),
});

/** Resposta de `GET /holidays`. */
export const holidaysSchema = z.object({ holidays: z.array(holidaySchema) });

/** Feriado já validado. */
export type Holiday = z.infer<typeof holidaySchema>;
