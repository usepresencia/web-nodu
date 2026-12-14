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
    roles: ['admin'],
    active: true,
    archivedAt: null,
    hiddenScreens: ['financial'],
    pending: false,
};

describe('schemas de usuários', () => {
    it('aceita uma pessoa da equipe', () => {
        expect(userSchema.parse(user)).toEqual(user);
    });

    it('aceita a lista com a contagem de ativos', () => {
        const list = { users: [user], activeCount: 1 };
        expect(usersSchema.parse(list)).toEqual(list);
    });

    it('recusa papel desconhecido', () => {
        expect(userSchema.safeParse({ ...user, roles: ['dono'] }).success).toBe(false);
    });
});
