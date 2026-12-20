/**
 * Exigência de painel nas páginas: quem não tem nível no painel volta para o Início.
 *
 * @module require-panel
 * @author presencia.com.br
 */
import type { PanelKey } from '@/lib/_utils/navigation/panels';
import type { Me } from '@/lib/api/schemas/me';
import { redirect } from 'next/navigation';
import 'server-only';
import { HOME_PATH } from './paths';
import { requireSession } from './session';

/** Devolve o perfil se houver nível no painel; senão leva a `/inicio` (RN-002). */
export async function requirePanel(panel: PanelKey): Promise<Me> {
    const me = await requireSession();
    if (me.panels[panel] === null) redirect(HOME_PATH);
    return me;
}
