/**
 * Busca de pessoas nas listas da API.
 * @module users
 * @author presencia.com.br
 */
import 'server-only';
import { apiFetch } from './client';
import { usersSchema } from './schemas/users';
/** Busca uma pessoa na lista solicitada. */
export async function findUser(id: string, { archived }: { archived: boolean }) {
    const { users } = await apiFetch(`/users?archived=${archived}`, usersSchema);
    return users.find(user => user.id === id);
}
