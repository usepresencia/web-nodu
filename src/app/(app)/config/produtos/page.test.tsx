/**
 * Testes da aba Produtos.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { resolveServerTree } from '@/lib/test/resolve-server-tree';

import { makeMe } from '@/lib/test/make-me';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiFetch = vi.fn();
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiFetch }));
vi.mock('@/actions/products', () => ({ saveProductAction: vi.fn(), createProductAction: vi.fn() }));
vi.mock('@/actions/versions', () => ({ restoreVersionAction: vi.fn() }));

vi.mock('@/actions/product-methods', () => ({
    createProductMethodAction: vi.fn(),
    updateProductMethodAction: vi.fn(),
}));
const { default: ProductsPage } = await import('./page');

const product = (code: string, name: string, method: string, priceCents: number | null) => ({
    code,
    name,
    method,
    kind: 'one_time',
    priceCents,
    active: true,
    sortOrder: 1,
    version: 1,
});
const catalog = {
    products: [
        product('visao', 'Visão', 'pulso', 99700),
        product('prova_sprint', 'Sprint', 'prova', null),
        product('landing', 'Landing', 'avulso', 50),
    ],
};
const history = {
    versions: [
        {
            version: 1,
            value: { priceCents: 99700, active: true },
            restoredFrom: null,
            createdAt: '2026-12-14T15:30:00.000Z',
            authorName: 'Ana',
        },
        { version: 0, value: null, restoredFrom: null, createdAt: null, authorName: null },
    ],
};

const props = (params: { secao?: string; item?: string } = {}) => ({
    searchParams: Promise.resolve(params),
});

describe('Aba Produtos', () => {
    beforeEach(() => {
        requireRoles.mockResolvedValue(makeMe(['owner']));
        apiFetch.mockImplementation(async (path: string) =>
            path === '/products'
                ? catalog
                : path === '/product-methods'
                  ? {
                        methods: [
                            { id: 'a', code: 'pulso', name: 'Método da empresa', active: true },
                        ],
                    }
                  : history,
        );
    });
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('exige o proprietário e mostra todos os produtos do catálogo por padrão', async () => {
        render(await resolveServerTree(await ProductsPage(props())));
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(screen.getByRole('heading', { name: 'Visão' })).toBeTruthy();
        expect(screen.getByRole('heading', { name: 'Sprint' })).toBeTruthy();
        expect((screen.getAllByLabelText('Preço (R$)')[0] as HTMLInputElement).value).toBe(
            '997,00',
        );
    });

    it.each([
        ['prova', 'Sprint'],
        ['avulsos', 'Landing'],
    ])('?secao=%s legada mostra o catálogo completo', async secao => {
        render(await resolveServerTree(await ProductsPage(props({ secao }))));
        expect(screen.getAllByRole('heading', { level: 3 }).map(h => h.textContent)).toEqual([
            'Visão',
            'Sprint',
            'Landing',
        ]);
    });

    it('em ?secao=versoes escolhe o produto e mostra o histórico formatado', async () => {
        render(
            await resolveServerTree(
                await ProductsPage(props({ secao: 'versoes', item: 'product:prova_sprint' })),
            ),
        );
        expect(apiFetch).toHaveBeenCalledWith(
            '/config-versions/product:prova_sprint',
            expect.anything(),
        );
        expect(screen.getByRole('link', { name: 'Sprint' }).getAttribute('aria-current')).toBe(
            'page',
        );
        expect(screen.getByRole('listitem', { name: 'Versão 1' }).textContent).toContain('Em uso');
    });

    it('em ?secao=versoes sem item (ou com item desconhecido) usa o primeiro produto', async () => {
        render(
            await resolveServerTree(
                await ProductsPage(props({ secao: 'versoes', item: 'product:nada' })),
            ),
        );
        expect(apiFetch).toHaveBeenCalledWith('/config-versions/product:visao', expect.anything());
    });
    it('catálogo vazio orienta cadastrar métodos e não faz histórico indefinido', async () => {
        apiFetch.mockImplementation(async (path: string) =>
            path === '/products' ? { products: [] } : { methods: [] },
        );
        render(await resolveServerTree(await ProductsPage(props())));
        expect(screen.getByText('Nenhum produto cadastrado.')).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Gerenciar métodos' }).getAttribute('href')).toBe(
            '/config/produtos?secao=metodos',
        );
        cleanup();
        render(await resolveServerTree(await ProductsPage(props({ secao: 'versoes' }))));
        expect(screen.getByText('Nenhum produto cadastrado.')).toBeTruthy();
        expect(
            apiFetch.mock.calls.some(([path]) => String(path).includes('/config-versions/')),
        ).toBe(false);
    });
    it('métodos inclui inativos e mantém o código em texto na edição', async () => {
        apiFetch.mockImplementation(async (path: string) =>
            path === '/products'
                ? { products: [] }
                : {
                      methods: [
                          { id: 'a', code: 'especial', name: 'Método especial', active: false },
                      ],
                  },
        );
        render(await resolveServerTree(await ProductsPage(props({ secao: 'metodos' }))));
        expect(screen.getByText('Código: especial')).toBeTruthy();
        expect((screen.getByRole('checkbox', { name: 'Em uso' }) as HTMLInputElement).checked).toBe(
            false,
        );
    });
});
