/**
 * Testes dos contratos de cadastros da empresa.
 * @module catalog-actions.test
 * @author presencia.com.br
 */
import { ApiError } from '@/lib/api/errors';
import { formData } from '@/lib/test/form-data';
import { TEST_COMPANY_ID } from '@/lib/test/ids';
import { makeMe } from '@/lib/test/make-me';
import { beforeEach, expect, it, vi } from 'vitest';
const apiSend = vi.fn();
const requireRoles = vi.fn();
const revalidatePath = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/api/client', () => ({ apiSend }));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('next/cache', () => ({ revalidatePath }));
const { createProductMethodAction, updateProductMethodAction } = await import('./product-methods');
const { createProductAction } = await import('./products');
const fields = {
    code: 'metodo_proprio',
    name: 'Método próprio',
    method: 'metodo_proprio',
    kind: 'one_time',
    sortOrder: '0',
};
const form = (overrides: Record<string, string> = {}) =>
    formData({ ...fields, ...overrides }, { workspaceId: TEST_COMPANY_ID });
beforeEach(() => {
    vi.clearAllMocks();
    requireRoles.mockResolvedValue(makeMe(['owner']));
    apiSend.mockResolvedValue({});
});
it('POST método envia somente código e nome', async () => {
    expect(await createProductMethodAction(null, form())).toMatchObject({ ok: true });
    expect(apiSend).toHaveBeenCalledWith('/product-methods', expect.anything(), {
        method: 'POST',
        body: { code: fields.code, name: fields.name },
    });
    expect(revalidatePath).toHaveBeenCalledWith('/config/produtos');
});
it('PATCH método vincula o código e ecoa checkbox desmarcado na falha', async () => {
    apiSend.mockRejectedValue(
        new ApiError(400, 'VALIDATION_ERROR', 'Nome inválido.', { name: ['Revise.'] }),
    );
    const result = await updateProductMethodAction('metodo_proprio', null, form({ code: 'outro' }));
    expect(apiSend).toHaveBeenCalledWith('/product-methods/metodo_proprio', expect.anything(), {
        method: 'PATCH',
        body: { name: fields.name, active: false },
    });
    expect(result).toMatchObject({
        ok: false,
        fieldErrors: { name: ['Revise.'] },
        values: { code: ['outro'] },
    });
});
it('POST produto envia somente metadados imutáveis e ordem inteira', async () => {
    expect(await createProductAction(null, form())).toMatchObject({ ok: true });
    expect(apiSend).toHaveBeenCalledWith('/products', expect.anything(), {
        method: 'POST',
        body: { ...fields, sortOrder: 0 },
    });
});
it.each(['', '-1', '1.5', '2147483648', '9007199254740993'])(
    'recusa ordem inválida %s antes da API',
    async sortOrder => {
        expect(await createProductAction(null, form({ sortOrder }))).toMatchObject({
            ok: false,
            fieldErrors: { sortOrder: expect.any(Array) },
            values: { sortOrder: [sortOrder] },
        });
        expect(apiSend).not.toHaveBeenCalled();
    },
);
it.each(['1codigo', 'Maiuscula', 'a'.repeat(41)])('recusa código inválido %s', async code => {
    expect(await createProductMethodAction(null, form({ code }))).toMatchObject({
        ok: false,
        fieldErrors: { code: expect.any(Array) },
    });
    expect(apiSend).not.toHaveBeenCalled();
});
it('método inativo ou de outra empresa retorna erro contextual method', async () => {
    apiSend.mockRejectedValue(new ApiError(422, 'VALUE_INVALID', 'Método indisponível.'));
    expect(await createProductAction(null, form())).toMatchObject({
        ok: false,
        fieldErrors: { method: ['Método indisponível.'] },
    });
});
it('conflito de criação fica no código', async () => {
    apiSend.mockRejectedValue(new ApiError(409, 'CONFLICT', 'Código já usado.'));
    expect(await createProductMethodAction(null, form())).toMatchObject({
        ok: false,
        fieldErrors: { code: ['Código já usado.'] },
    });
});
it.each([
    createProductAction,
    createProductMethodAction,
    updateProductMethodAction.bind(null, 'metodo_proprio'),
])('recusa formulário de empresa antiga antes de escrever', async action => {
    expect(
        await action(null, form({ workspaceId: '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e' })),
    ).toMatchObject({ ok: false });
    expect(apiSend).not.toHaveBeenCalled();
});

it.each([
    createProductAction,
    createProductMethodAction,
    updateProductMethodAction.bind(null, 'metodo_proprio'),
])('guarda de proprietário propaga antes de efeitos', async action => {
    const denied = new Error('NEXT_REDIRECT');
    requireRoles.mockRejectedValue(denied);
    await expect(action(null, form())).rejects.toBe(denied);
    expect(apiSend).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
});
