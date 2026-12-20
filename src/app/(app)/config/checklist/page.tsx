/**
 * Aba Checklist: itens do checklist de publicação e o histórico de versões.
 *
 * @module page
 * @author presencia.com.br
 */
import { EmptyState } from '@/lib/_components/empty-state';
import { SectionTitle } from '../_components/section-title';

import { apiFetch } from '@/lib/api/client';
import { settingsSchema } from '@/lib/api/schemas/settings';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { ConfigPage } from '../_components/config-page';
import { VersionsSection } from '../_components/versions-section';
import { ChecklistForm } from './_components/checklist-form';
import { formatChecklistValue } from './_utils/checklist-value';

export const metadata: Metadata = { title: 'Checklist' };

const SUBJECT = 'config:publication_checklist';

/** Mostra o formulário dos itens ou, em `?secao=versoes`, o histórico do checklist. */
export default async function ChecklistPage({
    searchParams,
}: {
    searchParams: Promise<{ secao?: string }>;
}) {
    const me = await requireRoles('owner');
    const { secao } = await searchParams;

    if (secao === 'versoes') {
        return (
            <ConfigPage me={me} tab="checklist" section="versoes">
                <VersionsSection
                    subject={SUBJECT}
                    title="Versões do checklist"
                    workspaceId={me.workspace.id}
                    formatValue={formatChecklistValue}
                />
            </ConfigPage>
        );
    }

    const { publication_checklist: checklist } = await apiFetch('/config', settingsSchema);
    return (
        <ConfigPage me={me} tab="checklist" section="itens">
            <SectionTitle className="mb-6 text-xl font-semibold">
                Checklist de publicação
            </SectionTitle>
            {checklist.value.length === 0 && (
                <EmptyState
                    title="Nenhum item no checklist."
                    description="Inclua os itens abaixo quando a empresa precisar de um checklist de publicação."
                />
            )}
            <ChecklistForm
                workspaceId={me.workspace.id}
                items={checklist.value}
                version={checklist.version}
            />
        </ConfigPage>
    );
}
