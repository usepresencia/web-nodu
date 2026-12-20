/**
 * Página de produtos e métodos do catálogo da empresa.
 *
 * @module page
 * @author presencia.com.br
 */
import { EmptyState } from '@/lib/_components/empty-state';
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import { apiFetch } from '@/lib/api/client';
import { productMethodsSchema } from '@/lib/api/schemas/product-methods';
import { productsSchema } from '@/lib/api/schemas/products';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ConfigPage } from '../_components/config-page';
import { SectionTitle } from '../_components/section-title';
import { VersionsSection } from '../_components/versions-section';
import { selectedSubject } from '../_utils/subjects';
import { CreateProductForm, ProductMethodForm } from './_components/catalog-forms';
import { ProductRow } from './_components/product-row';
import { formatProductValue } from './_utils/product-value';
export const metadata: Metadata = { title: 'Produtos' };
/** Catálogo, métodos da empresa e histórico dos preços e uso. */
export default async function ProductsPage({
    searchParams,
}: {
    searchParams: Promise<{ secao?: string; item?: string }>;
}) {
    const me = await requireRoles('owner');
    const { secao, item } = await searchParams;
    const { products } = await apiFetch('/products', productsSchema);
    const section = secao === 'versoes' || secao === 'metodos' ? secao : 'catalogo';
    if (section === 'versoes') {
        const options = products.map(p => ({ subject: `product:${p.code}`, label: p.name }));
        const selected = selectedSubject(options, item);
        return (
            <ConfigPage me={me} tab="produtos" section={section}>
                {selected ? (
                    <VersionsSection
                        title="Versões dos produtos"
                        subject={selected.subject}
                        workspaceId={me.workspace.id}
                        formatValue={formatProductValue}
                        picker={{
                            label: 'Produtos',
                            basePath: CONFIG_ROUTES.products,
                            options,
                            selected: selected.subject,
                        }}
                    />
                ) : (
                    <EmptyState
                        title="Nenhum produto cadastrado."
                        description="Cadastre um produto no catálogo para acompanhar suas versões."
                    />
                )}
            </ConfigPage>
        );
    }
    const { methods } = await apiFetch('/product-methods', productMethodsSchema);
    return (
        <ConfigPage me={me} tab="produtos" section={section}>
            <SectionTitle className="mb-6 text-xl font-semibold">
                {section === 'metodos' ? 'Métodos' : 'Catálogo'}
            </SectionTitle>
            <div className="flex max-w-2xl flex-col gap-4">
                {section === 'metodos' ? (
                    <>
                        {methods.length === 0 && (
                            <EmptyState
                                title="Nenhum método cadastrado."
                                description="Cadastre o primeiro método da empresa abaixo."
                            />
                        )}
                        {methods.map(method => (
                            <ProductMethodForm
                                key={method.code}
                                workspaceId={me.workspace.id}
                                method={method}
                            />
                        ))}
                        <ProductMethodForm workspaceId={me.workspace.id} />
                    </>
                ) : (
                    <>
                        {products.length === 0 && (
                            <EmptyState
                                title="Nenhum produto cadastrado."
                                description="Cadastre os métodos e depois os produtos da empresa."
                            />
                        )}
                        {products.map(product => {
                            const method = methods.find(m => m.code === product.method);
                            return (
                                <div key={product.code}>
                                    <p className="text-muted-foreground text-sm">
                                        {method?.name ?? product.method}
                                        {method && !method.active ? ' (método inativo)' : ''}
                                    </p>
                                    <ProductRow workspaceId={me.workspace.id} product={product} />
                                </div>
                            );
                        })}
                        {methods.some(m => m.active) ? (
                            <CreateProductForm workspaceId={me.workspace.id} methods={methods} />
                        ) : (
                            <EmptyState
                                title="Cadastre ou ative um método para criar produtos."
                                action={
                                    <Link href={`${CONFIG_ROUTES.products}?secao=metodos`}>
                                        Gerenciar métodos
                                    </Link>
                                }
                            />
                        )}
                    </>
                )}
            </div>
        </ConfigPage>
    );
}
