/**
 * Subparte Feriados: filtro de ano, inclusão e lista.
 *
 * @module holidays-section
 * @author presencia.com.br
 */
import { SectionTitle } from '../../_components/section-title';

import { apiFetch } from '@/lib/api/client';
import { holidaysSchema } from '@/lib/api/schemas/holidays';
import { holidayYear, yearOptions } from '../_utils/years';
import { HolidayForm } from './holiday-form';
import { HolidaysFilter } from './holidays-filter';
import { HolidaysList } from './holidays-list';

/** Feriados do ano de `?ano=` (o atual por padrão), ativos ou arquivados. */
export async function HolidaysSection({
    workspaceId,
    ano,
    archived,
}: {
    workspaceId: string;
    ano: string | undefined;
    archived: boolean;
}) {
    const now = new Date();
    const year = holidayYear(ano, now);
    const { holidays } = await apiFetch(
        `/holidays?year=${year}&archived=${archived}`,
        holidaysSchema,
    );
    return (
        <>
            <SectionTitle className="mb-6 text-xl font-semibold">Feriados de {year}</SectionTitle>
            <div className="max-w-3xl">
                <HolidaysFilter years={yearOptions(now, year)} year={year} archived={archived} />
                {!archived && (
                    <section className="bg-card mb-6 rounded-lg border p-4">
                        <h3 className="mb-4 font-semibold">Novo feriado da empresa</h3>
                        <HolidayForm workspaceId={workspaceId} />
                    </section>
                )}
                <HolidaysList workspaceId={workspaceId} holidays={holidays} archived={archived} />
            </div>
        </>
    );
}
