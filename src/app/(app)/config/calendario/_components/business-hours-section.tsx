/**
 * Subparte Expediente: o formulário do início e do fim do dia útil.
 *
 * @module business-hours-section
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { settingsSchema } from '@/lib/api/schemas/settings';
import { BusinessHoursForm } from './business-hours-form';

/** Expediente atual, lido da configuração da empresa. */
export async function BusinessHoursSection({ workspaceId }: { workspaceId: string }) {
    const { business_hours: hours } = await apiFetch('/config', settingsSchema);
    return (
        <>
            <h2 className="mb-6 text-xl font-semibold">Expediente</h2>
            <BusinessHoursForm
                workspaceId={workspaceId}
                hours={hours.value}
                version={hours.version}
            />
        </>
    );
}
