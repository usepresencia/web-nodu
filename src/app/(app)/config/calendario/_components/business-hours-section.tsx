/**
 * Subparte Expediente: o formulário do início e do fim do dia útil.
 *
 * @module business-hours-section
 * @author presencia.com.br
 */
import { SectionTitle } from '../../_components/section-title';

import { apiFetch } from '@/lib/api/client';
import { settingsSchema } from '@/lib/api/schemas/settings';
import { BusinessHoursForm } from './business-hours-form';

/** Expediente atual, lido da configuração da empresa. */
export async function BusinessHoursSection({ workspaceId }: { workspaceId: string }) {
    const { business_hours: hours } = await apiFetch('/config', settingsSchema);
    return (
        <>
            <SectionTitle className="mb-6 text-xl font-semibold">Expediente</SectionTitle>
            <BusinessHoursForm
                workspaceId={workspaceId}
                hours={hours.value}
                version={hours.version}
            />
        </>
    );
}
