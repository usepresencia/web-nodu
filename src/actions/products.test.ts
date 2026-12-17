/**
 * Testes da ação que grava o preço e o "em uso" de um produto.
 *
 * @module products.test
 * @author presencia.com.br
 */
import { ApiError } from '@/lib/api/errors';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiSend = vi.fn();
const revalidatePath = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiSend }));
vi.mock('next/cache', () => ({ revalidatePath }));

const { saveProduct } = await import('./products');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const STALE_WS = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
const CONFLICT = 'Alguém alterou isto enquanto você editava. Recarregue para ver a versão atual.';

const form = (fields: Record<string, string>) => {
    const data = new FormData();
    Object.entries({
        workspaceId: WS,
        code: 'visao',
        version: '2',
        price: '1.234,56',
        active: 'on',
        ...fields,
    }).forEach(([key, value]) => data.set(key, value));
    return data;
};

beforeEach(() => {
    vi.clearAllMocks();
    requireRoles.mockResolvedValue({ workspace: { id: WS, name: 'Agência' } });
    apiSend.mockResolvedValue({ version: 3 });
});

describe('saveProduct', () => {
    it('manda priceCents inteiro, o uso e a versão lida, e avisa o sucesso', async () => {
        expect(await saveProduct(null, form({}))).toEqual({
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
        await saveProduct(null, data);
        expect(apiSend).toHaveBeenCalledWith('/products/visao', expect.anything(), {
            method: 'PATCH',
            body: { priceCents: null, active: false, version: 2 },
        });
    });

    it('preço inválido mostra o erro no campo, sem chamar a API, e devolve o digitado', async () => {
        expect(await saveProduct(null, form({ price: '1,234' }))).toMatchObject({
            ok: false,
            fieldErrors: { price: ['Preço inválido.'] },
            values: { price: ['1,234'] },
        });
        expect(await saveProduct(null, form({ price: '-5' }))).toMatchObject({
            ok: false,
            fieldErrors: { price: ['O preço não pode ser negativo.'] },
        });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('conflito devolve o aviso da API e não revalida a tela', async () => {
        apiSend.mockRejectedValue(new ApiError(409, 'CONFLICT', CONFLICT));
        expect(await saveProduct(null, form({}))).toMatchObject({ ok: false, message: CONFLICT });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('empresa trocada em outra aba é recusada sem gravar', async () => {
        expect(await saveProduct(null, form({ workspaceId: STALE_WS }))).toEqual({
            ok: false,
            message: 'A empresa mudou. Recarregue a página.',
        });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('código vazio e versão inválida são recusados sem chamar a API', async () => {
        expect(await saveProduct(null, form({ code: '' }))).toMatchObject({ ok: false });
        expect(await saveProduct(null, form({ version: '-1' }))).toMatchObject({ ok: false });
        expect(apiSend).not.toHaveBeenCalled();
    });
});
