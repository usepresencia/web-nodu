/**
 * Lista dos feriados do ano: os nacionais sem ações e os da empresa com nome editável e arquivamento.
 *
 * @module holidays-list
 * @author presencia.com.br
 */
import { EmptyState } from '@/lib/_components/empty-state';

import type { Holiday } from '@/lib/api/schemas/holidays';
import { HolidayItem } from './holiday-item';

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
    if (holidays.length === 0)
        return (
            <EmptyState
                title={
                    archived ? 'Nenhum feriado arquivado neste ano.' : 'Nenhum feriado neste ano.'
                }
                description={
                    archived
                        ? 'Os itens arquivados aparecerão aqui.'
                        : 'Inclua um feriado da empresa abaixo quando precisar.'
                }
            />
        );
    return (
        <ul className="flex flex-col gap-3">
            {holidays.map(holiday => (
                <li
                    key={holiday.id ?? holiday.date}
                    aria-label={holiday.name}
                    className="bg-card flex flex-wrap items-center gap-4 rounded-lg border p-4"
                >
                    <span className="w-14 font-semibold">{formatDay(holiday.date)}</span>
                    <HolidayItem holiday={holiday} workspaceId={workspaceId} archived={archived} />
                </li>
            ))}
        </ul>
    );
}
