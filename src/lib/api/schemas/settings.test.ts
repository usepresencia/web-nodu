/**
 * Testes do schema das configurações da empresa.
 *
 * @module settings.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { settingsSchema, type Settings } from './settings';

const settings: Settings = {
    brand: { value: { agency: 'Presencia', contact: '' }, version: 0 },
    publication_checklist: {
        value: [{ id: 'dominio', name: 'Domínio apontado e site no ar' }],
        version: 2,
    },
    business_hours: { value: { start: '08:00', end: '18:00' }, version: 1 },
};

describe('settingsSchema', () => {
    it('aceita a resposta de GET /config', () => {
        expect(settingsSchema.parse(settings)).toEqual(settings);
    });

    it('recusa resposta sem uma das chaves', () => {
        expect(settingsSchema.safeParse({ ...settings, brand: undefined }).success).toBe(false);
    });

    it('recusa chave sem a versão', () => {
        expect(
            settingsSchema.safeParse({ ...settings, brand: { value: settings.brand.value } })
                .success,
        ).toBe(false);
    });
});
