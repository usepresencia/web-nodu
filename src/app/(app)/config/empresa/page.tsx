/**
 * Aba Empresa: identidade (nome da agência e contato) e o histórico de versões da marca.
 *
 * @module page
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { settingsSchema } from '@/lib/api/schemas/settings';
import { versionsSchema } from '@/lib/api/schemas/versions';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { BrandForm } from '../_components/brand-form';
import { ConfigPage } from '../_components/config-page';
import { VersionsPanel } from '../_components/versions-panel';
import { formatBrandValue } from '../_utils/version-values';

export const metadata: Metadata = { title: 'Empresa' };

const SUBJECT = 'config:brand';

/** Mostra o formulário da identidade ou, em `?secao=versoes`, o histórico da marca. */
export default async function CompanyPage({
    searchParams,
}: {
    searchParams: Promise<{ secao?: string }>;
}) {
    const me = await requireRoles('owner');
    const { secao } = await searchParams;

    if (secao === 'versoes') {
        const { versions } = await apiFetch(`/config-versions/${SUBJECT}`, versionsSchema);
        return (
            <ConfigPage me={me} tab="empresa" section="versoes">
                <h2 className="mb-6 text-xl font-semibold">Versões da identidade</h2>
                <VersionsPanel
                    subject={SUBJECT}
                    versions={versions}
                    canRestore
                    workspaceId={me.workspace.id}
                    formatValue={formatBrandValue}
                />
            </ConfigPage>
        );
    }

    const { brand } = await apiFetch('/config', settingsSchema);
    return (
        <ConfigPage me={me} tab="empresa" section="identidade">
            <h2 className="mb-6 text-xl font-semibold">Identidade</h2>
            <BrandForm
                workspaceId={me.workspace.id}
                brand={brand.value}
                version={brand.version}
                isDefault={brand.isDefault}
            />
        </ConfigPage>
    );
}
