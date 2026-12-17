/**
 * Aba Calendário: escolhe a subparte (feriados, expediente, regras de prazo ou versões).
 *
 * @module page
 * @author presencia.com.br
 */
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { ConfigPage } from '../_components/config-page';
import { BusinessHoursSection } from './_components/business-hours-section';
import { DeadlineRulesSection } from './_components/deadline-rules-section';
import { HolidaysSection } from './_components/holidays-section';
import { VersionsSection } from './_components/versions-section';

export const metadata: Metadata = { title: 'Calendário' };

type Params = { secao?: string; ano?: string; arquivados?: string; item?: string };

/** Mostra a subparte de `?secao=` (Feriados por padrão); `?ano=`, `?arquivados=1` e `?item=` a refinam. */
export default async function CalendarPage({ searchParams }: { searchParams: Promise<Params> }) {
    const me = await requireRoles('owner');
    const { secao, ano, arquivados, item } = await searchParams;
    const workspaceId = me.workspace.id;
    const archived = arquivados === '1';

    switch (secao) {
        case 'expediente':
            return (
                <ConfigPage me={me} tab="calendario" section="expediente">
                    <BusinessHoursSection workspaceId={workspaceId} />
                </ConfigPage>
            );
        case 'regras-de-prazo':
            return (
                <ConfigPage me={me} tab="calendario" section="regras-de-prazo">
                    <DeadlineRulesSection workspaceId={workspaceId} archived={archived} />
                </ConfigPage>
            );
        case 'versoes':
            return (
                <ConfigPage me={me} tab="calendario" section="versoes">
                    <VersionsSection workspaceId={workspaceId} item={item} />
                </ConfigPage>
            );
        default:
            return (
                <ConfigPage me={me} tab="calendario" section="feriados">
                    <HolidaysSection workspaceId={workspaceId} ano={ano} archived={archived} />
                </ConfigPage>
            );
    }
}
