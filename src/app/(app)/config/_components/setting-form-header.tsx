/**
 * Campos ocultos e avisos comuns aos formulários de configuração.
 *
 * @module setting-form-header
 * @author presencia.com.br
 */
import { WorkspaceField } from '@/lib/_components/workspace-field';
import type { ActionState } from '@/lib/actions/action-state';

/**
 * Leva a chave, a versão lida e a empresa da página (a ação recusa o envio de uma aba antiga) e
 * mostra o resultado do último envio.
 */
export function SettingFormHeader({
    settingKey,
    version,
    workspaceId,
    state,
}: {
    settingKey: string;
    version: number;
    workspaceId: string;
    state: ActionState | null;
}) {
    return (
        <>
            <input type="hidden" name="key" value={settingKey} />
            <input type="hidden" name="version" value={version} />
            <WorkspaceField workspaceId={workspaceId} />
            {state?.ok === false && (
                <p role="alert" className="text-destructive text-sm">
                    {state.message}
                </p>
            )}
            {state?.ok === true && <p role="status">{state.message}</p>}
        </>
    );
}
