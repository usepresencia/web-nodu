/**
 * Testes do schema das configurações da empresa.
 *
 * @module settings.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { savedSettingSchema, settingsSchema, type Settings } from './settings';

const settings: Settings = {
    brand: { value: { agency: 'Presencia', contact: '' }, version: 0, isDefault: true },
    publication_checklist: {
        value: [{ id: 'dominio', name: 'Domínio apontado e site no ar' }],
        version: 2,
        isDefault: false,
    },
    business_hours: { value: { start: '08:00', end: '18:00' }, version: 1, isDefault: false },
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

    it('recusa chave sem dizer se segue o padrão', () => {
        const brand = { value: settings.brand.value, version: settings.brand.version };
        expect(settingsSchema.safeParse({ ...settings, brand }).success).toBe(false);
    });
});

describe('savedSettingSchema', () => {
    it('aceita a resposta de PUT /config/:key', () => {
        expect(savedSettingSchema.parse({ value: { agency: 'A' }, version: 4 }).version).toBe(4);
    });

    it('recusa resposta sem a versão', () => {
        expect(savedSettingSchema.safeParse({ value: 1 }).success).toBe(false);
    });
});
