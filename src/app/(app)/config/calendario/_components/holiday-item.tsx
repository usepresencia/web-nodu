/**
 * Conteúdo do feriado nacional, arquivado ou editável.
 * @module holiday-item
 * @author presencia.com.br
 */
import { archiveHolidayAction, unarchiveHolidayAction } from '@/actions/holidays';
import { Badge } from '@/lib/_components/ui/badge';
import type { Holiday } from '@/lib/api/schemas/holidays';
import { ArchiveToggle } from '../../_components/archive-toggle';
import { HolidayForm } from './holiday-form';
/** Seleciona o conteúdo e as ações do feriado sem repetir seu nome. */
export function HolidayItem({
    holiday,
    workspaceId,
    archived,
}: {
    holiday: Holiday;
    workspaceId: string;
    archived: boolean;
}) {
    const editable = !holiday.national && holiday.id !== null && !archived;
    return (
        <>
            {editable ? (
                <div className="min-w-0 flex-1">
                    <HolidayForm workspaceId={workspaceId} holiday={holiday} />
                </div>
            ) : (
                <span className="min-w-0 flex-1">{holiday.name}</span>
            )}
            {holiday.national ? (
                <Badge variant="secondary">Nacional</Badge>
            ) : (
                holiday.id && (
                    <ArchiveToggle
                        action={archived ? unarchiveHolidayAction : archiveHolidayAction}
                        id={holiday.id}
                        name={holiday.name}
                        workspaceId={workspaceId}
                        archived={archived}
                    />
                )
            )}
        </>
    );
}
