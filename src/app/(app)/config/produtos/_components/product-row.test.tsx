/**
 * Testes da linha de produto: preço, "em uso" e envio.
 *
 * @module product-row.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import type { Product } from '@/lib/api/schemas/products';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const saveProductAction = vi.fn();
vi.mock('@/actions/products', () => ({ saveProductAction }));
vi.mock('../../_hooks/use-form-action', async importOriginal => {
    const actual = await importOriginal<typeof import('../../_hooks/use-form-action')>();
    return { useFormAction: vi.fn(actual.useFormAction) };
});

const { ProductRow } = await import('./product-row');
const { useFormAction } = await import('../../_hooks/use-form-action');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const CONFLICT = 'Alguém alterou isto enquanto você editava. Recarregue para ver a versão atual.';
const product: Product = {
    code: 'visao',
    name: 'Visão',
    method: 'pulso',
    kind: 'one_time',
    priceCents: 123456,
    active: true,
    sortOrder: 1,
    version: 2,
};

const renderRow = (overrides: Partial<Product> = {}) =>
    render(<ProductRow workspaceId={WS} product={{ ...product, ...overrides }} />);

describe('ProductRow', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it.each([false, true])(
        'descarta edição local após restauração ou troca de empresa (%s)',
        switchWorkspace => {
            const row = (workspaceId: string, value: Product) => (
                <div key={value.code}>
                    <ProductRow workspaceId={workspaceId} product={value} />
                </div>
            );
            const { rerender } = render(row(WS, product));
            fireEvent.click(screen.getByLabelText('Em uso'));
            fireEvent.change(screen.getByLabelText('Preço (R$)'), { target: { value: '123' } });
            expect((screen.getByLabelText('Em uso') as HTMLInputElement).checked).toBe(false);
            rerender(
                row(switchWorkspace ? 'outra-empresa' : WS, {
                    ...product,
                    version: switchWorkspace ? product.version : 3,
                    priceCents: 20000,
                }),
            );
            expect((screen.getByLabelText('Preço (R$)') as HTMLInputElement).value).toBe('200,00');
            expect((screen.getByLabelText('Em uso') as HTMLInputElement).checked).toBe(true);
        },
    );

    it.each([false, true])(
        'resposta pendente antiga não vence versão ou empresa nova (%s)',
        async switchWorkspace => {
            const response = Promise.withResolvers<{
                ok: false;
                message: string;
                values: { price: string[] };
            }>();
            saveProductAction.mockReturnValueOnce(response.promise);
            const { rerender } = renderRow();
            fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
            await waitFor(() => expect(saveProductAction).toHaveBeenCalledTimes(1));
            rerender(
                <ProductRow
                    workspaceId={switchWorkspace ? 'outra-empresa' : WS}
                    product={{
                        ...product,
                        version: switchWorkspace ? product.version : 3,
                        priceCents: 20000,
                        active: false,
                    }}
                />,
            );
            await act(async () =>
                response.resolve({
                    ok: false,
                    message: 'Erro antigo',
                    values: { price: ['inválido'] },
                }),
            );
            expect(screen.queryByRole('alert')).toBeNull();
            expect((screen.getByLabelText('Preço (R$)') as HTMLInputElement).value).toBe('200,00');
            expect((screen.getByLabelText('Em uso') as HTMLInputElement).checked).toBe(false);
        },
    );

    it('novo envio após restauração não reapresenta erro ou echo da versão antiga', async () => {
        const response = Promise.withResolvers<{ ok: true; message: string }>();
        saveProductAction.mockResolvedValueOnce({
            ok: false,
            message: 'Erro antigo',
            values: { price: ['inválido'] },
        });
        const { rerender } = renderRow();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('alert')).textContent).toBe('Erro antigo');
        rerender(
            <ProductRow workspaceId={WS} product={{ ...product, version: 3, priceCents: 20000 }} />,
        );
        expect(screen.queryByRole('alert')).toBeNull();
        saveProductAction.mockReturnValueOnce(response.promise);
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await waitFor(() => expect(saveProductAction).toHaveBeenCalledTimes(2));
        expect(screen.queryByRole('alert')).toBeNull();
        expect((screen.getByLabelText('Preço (R$)') as HTMLInputElement).value).toBe('200,00');
        await act(async () => response.resolve({ ok: true, message: 'Alterações salvas.' }));
        expect((await screen.findByRole('status')).textContent).toBe('Alterações salvas.');
    });

    it('liga o formulário à ação pelo useFormAction, como as outras telas', () => {
        renderRow();
        expect(useFormAction).toHaveBeenCalledWith(saveProductAction);
    });

    it('mostra o nome, o preço em reais no campo e o "Em uso"', () => {
        renderRow();
        expect(screen.getByRole('heading', { name: 'Visão' })).toBeTruthy();
        expect((screen.getByLabelText('Preço (R$)') as HTMLInputElement).value).toBe('1.234,56');
        expect((screen.getByLabelText('Em uso') as HTMLInputElement).checked).toBe(true);
    });

    it('sem preço o campo fica vazio e o produto fora de uso fica desmarcado', () => {
        renderRow({ priceCents: null, active: false });
        expect((screen.getByLabelText('Preço (R$)') as HTMLInputElement).value).toBe('');
        expect((screen.getByLabelText('Em uso') as HTMLInputElement).checked).toBe(false);
    });

    it('envia o texto digitado com o código, a versão lida e a empresa', async () => {
        saveProductAction.mockResolvedValue({ ok: true, message: 'Alterações salvas.' });
        renderRow();
        fireEvent.change(screen.getByLabelText('Preço (R$)'), { target: { value: 'R$ 997' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('status')).textContent).toBe('Alterações salvas.');
        const sent = saveProductAction.mock.calls[0]![1] as FormData;
        expect(sent.get('code')).toBe('visao');
        expect(sent.get('version')).toBe('2');
        expect(sent.get('workspaceId')).toBe(WS);
        expect(sent.get('price')).toBe('R$ 997');
        expect(sent.get('active')).toBe('on');
    });

    it('o erro do preço fica junto do campo e o digitado é mantido', async () => {
        saveProductAction.mockResolvedValue({
            ok: false,
            message: 'Revise as informações e tente novamente.',
            fieldErrors: { price: ['Preço inválido.'] },
            values: { price: ['1,234'], active: ['on'] },
        });
        renderRow();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await waitFor(() => expect(document.getElementById('price-visao-error')).not.toBeNull());
        const field = screen.getByLabelText('Preço (R$)') as HTMLInputElement;
        expect(document.getElementById('price-visao-error')!.textContent).toBe('Preço inválido.');
        expect(field.getAttribute('aria-describedby')).toContain('price-visao-error');
        expect(field.value).toBe('1,234');
    });

    it('conflito mostra o aviso', async () => {
        saveProductAction.mockResolvedValue({ ok: false, message: CONFLICT });
        renderRow();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('alert')).textContent).toBe(CONFLICT);
    });

    it('depois de salvar o aviso fica e a versão, o preço e o uso seguem o servidor', async () => {
        saveProductAction.mockResolvedValue({ ok: true, message: 'Alterações salvas.' });
        const { rerender } = renderRow();
        fireEvent.change(screen.getByLabelText('Preço (R$)'), { target: { value: '997' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await screen.findByRole('status');

        rerender(
            <ProductRow
                workspaceId={WS}
                product={{ ...product, priceCents: 99700, active: false, version: 3 }}
            />,
        );
        expect(screen.getByRole('status').textContent).toBe('Alterações salvas.');
        expect((screen.getByLabelText('Preço (R$)') as HTMLInputElement).value).toBe('997,00');
        expect((screen.getByLabelText('Em uso') as HTMLInputElement).checked).toBe(false);

        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await vi.waitFor(() => expect(saveProductAction).toHaveBeenCalledTimes(2));
        expect((saveProductAction.mock.calls[1]![1] as FormData).get('version')).toBe('3');
    });
});
