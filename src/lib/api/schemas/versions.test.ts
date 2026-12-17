/**
 * Testes do schema do histórico de versões.
 *
 * @module versions.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { restoredSchema, versionsSchema, type VersionItem } from './versions';

const initial: VersionItem = {
    version: 0,
    value: { start: '08:00', end: '18:00' },
    restoredFrom: null,
    createdAt: null,
    authorName: null,
};

const restored: VersionItem = {
    version: 2,
    value: { start: '09:00', end: '18:00' },
    restoredFrom: 1,
    createdAt: '2026-12-17T12:00:00.000Z',
    authorName: 'Ana',
};

describe('versionsSchema', () => {
    it('aceita o padrão (versão 0) e uma restauração', () => {
        const body = { versions: [restored, initial] };
        expect(versionsSchema.parse(body)).toEqual(body);
    });

    it('recusa versão sem número', () => {
        expect(
            versionsSchema.safeParse({ versions: [{ ...restored, version: undefined }] }).success,
        ).toBe(false);
    });
});

describe('restoredSchema', () => {
    it('aceita a versão devolvida por POST .../restore', () => {
        expect(restoredSchema.parse({ version: 3 })).toEqual({ version: 3 });
    });

    it.each([{}, { version: '3' }, { version: 1.5 }, { version: null }])('recusa %j', body => {
        expect(restoredSchema.safeParse(body).success).toBe(false);
    });
});
