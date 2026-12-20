/**
 * Aba Empresa: identidade (nome da agência e contato) e o histórico de versões da marca.
 *
 * @module page
 * @author presencia.com.br
 */
import { SectionTitle } from '../_components/section-title';

import { apiFetch } from '@/lib/api/client';
import { settingsSchema } from '@/lib/api/schemas/settings';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { ConfigPage } from '../_components/config-page';
import { VersionsSection } from '../_components/versions-section';
import { BrandForm } from './_components/brand-form';
import { formatBrandValue } from './_utils/brand-value';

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
        return (
            <ConfigPage me={me} tab="empresa" section="versoes">
                <VersionsSection
                    subject={SUBJECT}
                    title="Versões da identidade"
                    workspaceId={me.workspace.id}
                    formatValue={formatBrandValue}
                />
            </ConfigPage>
        );
    }

    const { brand } = await apiFetch('/config', settingsSchema);
    return (
        <ConfigPage me={me} tab="empresa" section="identidade">
            <SectionTitle className="mb-6 text-xl font-semibold">Identidade</SectionTitle>
            <BrandForm
                workspaceId={me.workspace.id}
                brand={brand.value}
                version={brand.version}
                isDefault={brand.isDefault}
            />
        </ConfigPage>
    );
}
