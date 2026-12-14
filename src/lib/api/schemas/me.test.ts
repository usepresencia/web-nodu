/**
 * Testes do schema do próprio perfil.
 *
 * @module me.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { meSchema } from './me';

const me = {
    id: '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d5e',
    email: 'ana@presencia.com.br',
    name: 'Ana',
    roles: ['strategy'],
    panels: { sales: 'read', operations: 'full', traffic: 'read' },
    financial: true,
    hiddenScreens: [],
    workspace: { id: 'presencia', name: 'Presencia' },
};

describe('meSchema', () => {
    it('aceita o perfil devolvido pela API', () => {
        expect(meSchema.parse(me)).toEqual(me);
    });

    it('aceita perfil sem papéis e com todos os painéis nulos', () => {
        const empty = {
            ...me,
            roles: [],
            panels: { sales: null, operations: null, traffic: null },
        };
        expect(meSchema.safeParse(empty).success).toBe(true);
    });

    it('recusa papel desconhecido', () => {
        expect(meSchema.safeParse({ ...me, roles: ['root'] }).success).toBe(false);
    });

    it('recusa perfil sem a empresa da NODU', () => {
        expect(meSchema.safeParse({ ...me, workspace: undefined }).success).toBe(false);
    });
});
