/**
 * Lista dos feriados do ano: os nacionais sem ações e os da empresa com nome editável e arquivamento.
 *
 * @module holidays-list
 * @author presencia.com.br
 */
import { archiveHolidayAction, unarchiveHolidayAction } from '@/actions/holidays';
import type { Holiday } from '@/lib/api/schemas/holidays';
import { ArchiveToggle } from '../../_components/archive-toggle';
import { HolidayForm } from './holiday-form';

/** Dia e mês de uma data `AAAA-MM-DD`, como "19/03". */
const formatDay = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

/**
 * Um item por feriado, em ordem de data. Em `archived`, só os da empresa arquivados, que podem ser
 * desarquivados; `workspaceId` é a empresa da sessão.
 */
export function HolidaysList({
    workspaceId,
    holidays,
    archived,
}: {
    workspaceId: string;
    holidays: readonly Holiday[];
    archived: boolean;
}) {
    if (holidays.length === 0) {
        return (
            <p className="text-muted-foreground text-sm">
                {archived ? 'Nenhum feriado arquivado neste ano.' : 'Nenhum feriado neste ano.'}
            </p>
        );
    }
    return (
        <ul className="flex flex-col gap-3">
            {holidays.map(holiday => (
                <li
                    key={holiday.id ?? holiday.date}
                    aria-label={holiday.name}
                    className="bg-card flex flex-wrap items-center gap-4 rounded-lg border p-4"
                >
                    <span className="w-14 font-semibold">{formatDay(holiday.date)}</span>
                    {holiday.national && (
                        <>
                            <span className="min-w-0 flex-1">{holiday.name}</span>
                            <span className="bg-secondary rounded-full px-2 py-0.5 text-xs">
                                Nacional
                            </span>
                        </>
                    )}
                    {holiday.id && archived && (
                        <>
                            <span className="min-w-0 flex-1">{holiday.name}</span>
                            <ArchiveToggle
                                action={unarchiveHolidayAction}
                                id={holiday.id}
                                name={holiday.name}
                                workspaceId={workspaceId}
                                archived
                            />
                        </>
                    )}
                    {holiday.id && !archived && (
                        <>
                            <div className="min-w-0 flex-1">
                                <HolidayForm workspaceId={workspaceId} holiday={holiday} />
                            </div>
                            <ArchiveToggle
                                action={archiveHolidayAction}
                                id={holiday.id}
                                name={holiday.name}
                                workspaceId={workspaceId}
                            />
                        </>
                    )}
                </li>
            ))}
        </ul>
    );
}
