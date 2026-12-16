/**
 * Testes dos schemas das respostas do registro do sistema.
 *
 * @module audit.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { accessesSchema, changesSchema } from './audit';

const change = {
    id: 'c1',
    createdAt: '2026-12-14T10:00:00.000Z',
    actor: { id: 'u1', name: 'Ana' },
    origin: 'web',
    entity: 'profile',
    entityId: 'p1',
    action: 'update',
    before: null,
    after: { name: 'Ana' },
};
const access = {
    id: 'a1',
    occurredAt: '2026-12-14T10:00:00.000Z',
    kind: 'login',
    who: 'ana@nodu.com.br',
    profile: null,
    city: null,
    region: null,
    country: 'BR',
    device: 'Chrome',
    ipPrefix: '189.1.2',
};

describe('schemas do registro do sistema', () => {
    it('aceita a lista de alterações', () => {
        expect(changesSchema.parse([change])).toEqual([change]);
    });

    it('aceita a lista de acessos', () => {
        expect(accessesSchema.parse([access])).toEqual([access]);
    });

    it('aceita alteração com o depois nulo (a api-nodu grava null na exclusão)', () => {
        const removed = { ...change, after: null };
        expect(changesSchema.parse([removed])).toEqual([removed]);
    });

    it('recusa alteração sem o depois', () => {
        const broken = { ...change, after: undefined };
        expect(changesSchema.safeParse([broken]).success).toBe(false);
    });
});
