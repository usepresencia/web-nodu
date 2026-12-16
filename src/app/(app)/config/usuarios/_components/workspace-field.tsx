/**
 * Campo oculto com a empresa da página nos formulários de usuários.
 *
 * @module workspace-field
 * @author presencia.com.br
 */
import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';

/** Leva a empresa em que a página foi aberta, para a ação recusar o envio de uma aba antiga. */
export function WorkspaceField({ workspaceId }: { workspaceId: string }) {
    return <input type="hidden" name={WORKSPACE_FIELD} value={workspaceId} />;
}
