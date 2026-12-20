/**
 * Schemas das respostas das rotas de versões das configurações.
 *
 * @module versions
 * @author presencia.com.br
 */
import { z } from 'zod';

const versionItemSchema = z.object({
    version: z.number().int(),
    value: z.unknown(),
    restoredFrom: z.number().int().nullable(),
    createdAt: z.string().nullable(),
    authorName: z.string().nullable(),
});

/** Resposta de `GET /config-versions/:subject`; a versão 0 ("Padrão") vem sem data nem autor. */
export const versionsSchema = z.object({ versions: z.array(versionItemSchema) });

/** Resposta de `POST /config-versions/:subject/:version/restore`: a nova versão gravada. */
export const restoredSchema = z.object({ version: z.number().int() });

/** Item do histórico de versões, já validado. */
export type VersionItem = z.infer<typeof versionItemSchema>;
