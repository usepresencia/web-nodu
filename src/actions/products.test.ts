/**
 * Testes da ação que grava o preço e o "em uso" de um produto.
 *
 * @module products.test
 * @author presencia.com.br
 */
import { formData } from '@/lib/test/form-data';
import { makeMe } from '@/lib/test/make-me';

import { TEST_COMPANY_ID } from '@/lib/test/ids';

import { ApiError } from '@/lib/api/errors';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiSend = vi.fn();
const revalidatePath = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiSend }));
vi.mock('next/cache', () => ({ revalidatePath }));

const { saveProductAction } = await import('./products');

const WS = TEST_COMPANY_ID;
const STALE_WS = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
const CONFLICT = 'Alguém alterou isto enquanto você editava. Recarregue para ver a versão atual.';

const form = (fields: Record<string, string>) =>
    formData(fields, {
        workspaceId: WS,
        code: 'visao',
        version: '2',
        price: '1.234,56',
        active: 'on',
    });

beforeEach(() => {
    vi.clearAllMocks();
    requireRoles.mockResolvedValue(makeMe(['owner']));
    apiSend.mockResolvedValue({ version: 3 });
});

describe('saveProductAction', () => {
    it('manda priceCents inteiro, o uso e a versão lida, e avisa o sucesso', async () => {
        expect(await saveProductAction(null, form({}))).toEqual({
            ok: true,
            message: 'Alterações salvas.',
        });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).toHaveBeenCalledWith('/products/visao', expect.anything(), {
            method: 'PATCH',
            body: { priceCents: 123456, active: true, version: 2 },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/produtos');
    });

    it('preço vazio vira nulo e caixa desmarcada vira fora de uso', async () => {
        const data = form({ price: '  ' });
        data.delete('active');
        await saveProductAction(null, data);
        expect(apiSend).toHaveBeenCalledWith('/products/visao', expect.anything(), {
            method: 'PATCH',
            body: { priceCents: null, active: false, version: 2 },
        });
    });

    it('preço inválido mostra o erro no campo, sem chamar a API, e devolve o digitado', async () => {
        expect(await saveProductAction(null, form({ price: '1,234' }))).toMatchObject({
            ok: false,
            fieldErrors: { price: ['Preço inválido.'] },
            values: { price: ['1,234'] },
        });
        expect(await saveProductAction(null, form({ price: '-5' }))).toMatchObject({
            ok: false,
            fieldErrors: { price: ['O preço não pode ser negativo.'] },
        });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('conflito devolve o aviso da API e não revalida a tela', async () => {
        apiSend.mockRejectedValue(new ApiError(409, 'CONFLICT', CONFLICT));
        expect(await saveProductAction(null, form({}))).toMatchObject({
            ok: false,
            message: CONFLICT,
        });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('empresa trocada em outra aba é recusada sem gravar', async () => {
        expect(await saveProductAction(null, form({ workspaceId: STALE_WS }))).toEqual({
            ok: false,
            message: 'A empresa mudou. Recarregue a página.',
        });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('código vazio e versão inválida são recusados sem chamar a API', async () => {
        expect(await saveProductAction(null, form({ code: '' }))).toMatchObject({ ok: false });
        expect(await saveProductAction(null, form({ version: '-1' }))).toMatchObject({ ok: false });
        expect(apiSend).not.toHaveBeenCalled();
    });
});
