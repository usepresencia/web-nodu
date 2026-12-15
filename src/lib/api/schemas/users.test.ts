/**
 * Testes dos schemas das respostas de usuários.
 *
 * @module users.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { userSchema, usersSchema } from './users';

const user = {
    id: '3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b',
    email: 'ana@nodu.com.br',
    name: 'Ana',
    roles: ['owner'],
    active: true,
    archivedAt: null,
    hiddenScreens: ['financial'],
    identityId: '0b1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d99',
};

describe('schemas de usuários', () => {
    it('aceita uma pessoa da equipe', () => {
        expect(userSchema.parse(user)).toEqual(user);
    });

    it('aceita a lista com a contagem de ativos', () => {
        const list = { users: [user], activeCount: 1 };
        expect(usersSchema.parse(list)).toEqual(list);
    });

    it('aceita pessoa sem login no auth (identityId nulo) e descarta o antigo pending', () => {
        const parsed = userSchema.parse({ ...user, identityId: null, pending: true });
        expect(parsed.identityId).toBeNull();
        expect(parsed).not.toHaveProperty('pending');
    });

    it('recusa papel desconhecido', () => {
        expect(userSchema.safeParse({ ...user, roles: ['dono'] }).success).toBe(false);
    });
});
