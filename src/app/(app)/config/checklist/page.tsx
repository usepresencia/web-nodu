/**
 * Aba Checklist: itens do checklist de publicação e o histórico de versões.
 *
 * @module page
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { settingsSchema } from '@/lib/api/schemas/settings';
import { versionsSchema } from '@/lib/api/schemas/versions';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { ChecklistForm } from '../_components/checklist-form';
import { ConfigPage } from '../_components/config-page';
import { VersionsPanel } from '../_components/versions-panel';
import { formatChecklistValue } from '../_utils/version-values';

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
        const { versions } = await apiFetch(`/config-versions/${SUBJECT}`, versionsSchema);
        return (
            <ConfigPage me={me} tab="checklist" section="versoes">
                <h2 className="mb-6 text-xl font-semibold">Versões do checklist</h2>
                <VersionsPanel
                    subject={SUBJECT}
                    versions={versions}
                    canRestore
                    workspaceId={me.workspace.id}
                    formatValue={formatChecklistValue}
                />
            </ConfigPage>
        );
    }

    const { publication_checklist: checklist } = await apiFetch('/config', settingsSchema);
    return (
        <ConfigPage me={me} tab="checklist" section="itens">
            <h2 className="mb-6 text-xl font-semibold">Checklist de publicação</h2>
            <ChecklistForm
                workspaceId={me.workspace.id}
                items={checklist.value}
                version={checklist.version}
            />
        </ConfigPage>
    );
}
