/**
 * Aba Produtos: preço e "em uso" por método (PULSO, PROVA, Avulsos) e o histórico de cada produto.
 *
 * @module page
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { productsSchema } from '@/lib/api/schemas/products';
import { versionsSchema } from '@/lib/api/schemas/versions';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { ConfigPage } from '../_components/config-page';
import { SubjectPicker } from '../_components/subject-picker';
import { VersionsPanel } from '../_components/versions-panel';
import { formatProductValue } from '../_utils/version-values';
import { ProductRow } from './_components/product-row';

export const metadata: Metadata = { title: 'Produtos' };

const METHODS = { pulso: 'pulso', prova: 'prova', avulsos: 'avulso' } as const;
const TITLES = {
    pulso: 'Produtos do PULSO',
    prova: 'Produtos da PROVA',
    avulsos: 'Produtos avulsos',
} as const;
const SUBJECT_PREFIX = 'product:';

/** Mostra os produtos do método de `?secao=` (PULSO por padrão) ou, em `?secao=versoes`, o histórico do produto de `?item=`. */
export default async function ProductsPage({
    searchParams,
}: {
    searchParams: Promise<{ secao?: string; item?: string }>;
}) {
    const me = await requireRoles('owner');
    const { secao, item } = await searchParams;
    const { products } = await apiFetch('/products', productsSchema);

    if (secao === 'versoes') {
        const code = item?.startsWith(SUBJECT_PREFIX) ? item.slice(SUBJECT_PREFIX.length) : '';
        const selected = products.find(product => product.code === code) ?? products[0]!;
        const { versions } = await apiFetch(
            `/config-versions/${SUBJECT_PREFIX}${selected.code}`,
            versionsSchema,
        );
        return (
            <ConfigPage me={me} tab="produtos" section="versoes">
                <h2 className="mb-6 text-xl font-semibold">Versões dos produtos</h2>
                <SubjectPicker
                    label="Produtos"
                    basePath="/config/produtos"
                    options={products.map(product => ({
                        subject: `${SUBJECT_PREFIX}${product.code}`,
                        label: product.name,
                    }))}
                    selected={`${SUBJECT_PREFIX}${selected.code}`}
                />
                <VersionsPanel
                    subject={`${SUBJECT_PREFIX}${selected.code}`}
                    versions={versions}
                    canRestore
                    workspaceId={me.workspace.id}
                    formatValue={formatProductValue}
                />
            </ConfigPage>
        );
    }

    const section = secao && secao in METHODS ? (secao as keyof typeof METHODS) : 'pulso';
    return (
        <ConfigPage me={me} tab="produtos" section={section}>
            <h2 className="mb-6 text-xl font-semibold">{TITLES[section]}</h2>
            <div className="flex max-w-2xl flex-col gap-4">
                {products
                    .filter(product => product.method === METHODS[section])
                    .map(product => (
                        <ProductRow
                            key={product.code}
                            workspaceId={me.workspace.id}
                            product={product}
                        />
                    ))}
            </div>
        </ConfigPage>
    );
}
