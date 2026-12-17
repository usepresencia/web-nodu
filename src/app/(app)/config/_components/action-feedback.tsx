/**
 * Aviso do resultado de uma Server Action de formulário.
 *
 * @module action-feedback
 * @author presencia.com.br
 */
import type { ActionState } from '@/lib/actions/action-state';

/** Mostra a recusa (alerta) ou o sucesso (status) da última ação; nada antes do primeiro envio. */
export function ActionFeedback({ state }: { state: ActionState | null }) {
    if (!state) return null;
    return state.ok ? (
        <p role="status">{state.message}</p>
    ) : (
        <p role="alert" className="text-destructive text-sm">
            {state.message}
        </p>
    );
}
