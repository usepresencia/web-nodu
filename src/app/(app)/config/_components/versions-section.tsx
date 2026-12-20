/**
 * Histórico e restauração de versões das configurações.
 *
 * @module versions-section
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { versionsSchema } from '@/lib/api/schemas/versions';
import type { ComponentProps } from 'react';
import { SectionTitle } from './section-title';
import { SubjectPicker } from './subject-picker';
import { VersionsPanel } from './versions-panel';
/** Carrega e apresenta o histórico de um assunto versionado. */
export async function VersionsSection({
    title,
    subject,
    formatValue,
    workspaceId,
    picker,
}: {
    title: string;
    subject: string;
    formatValue: (value: unknown) => string;
    workspaceId: string;
    picker?: ComponentProps<typeof SubjectPicker>;
}) {
    const { versions } = await apiFetch(`/config-versions/${subject}`, versionsSchema);
    return (
        <>
            <SectionTitle className="mb-6 text-xl font-semibold">{title}</SectionTitle>
            {picker && <SubjectPicker {...picker} />}
            <VersionsPanel
                subject={subject}
                versions={versions}
                workspaceId={workspaceId}
                formatValue={formatValue}
            />
        </>
    );
}
