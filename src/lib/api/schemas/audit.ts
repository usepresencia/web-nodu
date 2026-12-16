/**
 * Schemas das respostas das rotas do registro do sistema da api-nodu.
 *
 * @module audit
 * @author presencia.com.br
 */
import { z } from 'zod';

const person = z.object({ id: z.string(), name: z.string() });

/** Alteração registrada; `before` e `after` seguem crus (`after` é nulo numa exclusão). */
export const changeSchema = z.object({
    id: z.string(),
    createdAt: z.string(),
    actor: person.nullable(),
    origin: z.string(),
    entity: z.string(),
    entityId: z.string(),
    action: z.string(),
    before: z.record(z.string(), z.unknown()).nullable(),
    after: z.record(z.string(), z.unknown()).nullable(),
});

/** Acesso registrado. */
export const accessSchema = z.object({
    id: z.string(),
    occurredAt: z.string(),
    kind: z.string(),
    who: z.string(),
    profile: person.nullable(),
    city: z.string().nullable(),
    region: z.string().nullable(),
    country: z.string().nullable(),
    device: z.string(),
    ipPrefix: z.string().nullable(),
});

/** Resposta de `GET /audit/changes`. */
export const changesSchema = z.array(changeSchema);

/** Resposta de `GET /audit/accesses`. */
export const accessesSchema = z.array(accessSchema);

/** Alteração registrada, já validada. */
export type Change = z.infer<typeof changeSchema>;

/** Acesso registrado, já validado. */
export type Access = z.infer<typeof accessSchema>;
