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
import { CalendarVersionsSection } from './_components/calendar-versions-section';
import { DeadlineRulesSection } from './_components/deadline-rules-section';
import { HolidaysSection } from './_components/holidays-section';

export const metadata: Metadata = { title: 'Calendário' };

type Params = { secao?: string; ano?: string; arquivados?: string; item?: string };

/** Mostra a subparte de `?secao=` (Feriados por padrão); `?ano=`, `?arquivados=1` e `?item=` a refinam. */
export default async function CalendarPage({ searchParams }: { searchParams: Promise<Params> }) {
    const me = await requireRoles('owner');
    const { secao, ano, arquivados, item } = await searchParams;
    const workspaceId = me.workspace.id;
    const archived = arquivados === '1';

    const section = ['expediente', 'regras-de-prazo', 'versoes'].includes(secao ?? '')
        ? secao!
        : 'feriados';
    const content =
        section === 'expediente' ? (
            <BusinessHoursSection workspaceId={workspaceId} />
        ) : section === 'regras-de-prazo' ? (
            <DeadlineRulesSection workspaceId={workspaceId} archived={archived} />
        ) : section === 'versoes' ? (
            <CalendarVersionsSection workspaceId={workspaceId} item={item} />
        ) : (
            <HolidaysSection workspaceId={workspaceId} ano={ano} archived={archived} />
        );
    return (
        <ConfigPage me={me} tab="calendario" section={section}>
            {content}
        </ConfigPage>
    );
}
