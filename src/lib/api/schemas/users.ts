/**
 * Schemas das respostas das rotas de usuários da api-nodu.
 *
 * @module users
 * @author presencia.com.br
 */
import { z } from 'zod';
import { roleSchema, screenSchema } from './me';

/** Pessoa da equipe como a administração a enxerga. */
export const userSchema = z.object({
    id: z.uuid(),
    email: z.string(),
    name: z.string(),
    roles: z.array(roleSchema),
    active: z.boolean(),
    archivedAt: z.string().nullable(),
    hiddenScreens: z.array(screenSchema),
    /** A pessoa no login central; nulo para quem ainda não entrou depois da troca de login. */
    identityId: z.uuid().nullable(),
});

/** Resposta de `GET /users`: as pessoas e quantas estão ativas. */
export const usersSchema = z.object({
    users: z.array(userSchema),
    activeCount: z.number().int(),
});

/** Tipo validado de User. */
export type User = z.infer<typeof userSchema>;
