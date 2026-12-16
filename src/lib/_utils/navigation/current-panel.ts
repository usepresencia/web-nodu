/**
 * Escolha do painel atual pela rota, com o último painel usado como lembrança.
 *
 * @module current-panel
 * @author presencia.com.br
 */
import { panelOwnsPath } from './active-item';
import { PANELS, type PanelKey } from './panels';

/** Cookie com o último painel usado. */
export const PANEL_COOKIE = 'nodu-panel';

/** O único painel liberado dono da rota; `null` se nenhum ou mais de um. */
export function owningPanel(pathname: string, allowed: readonly PanelKey[]): PanelKey | null {
    const owners = PANELS.filter(
        panel => allowed.includes(panel.key) && panelOwnsPath(panel, pathname),
    );
    return owners.length === 1 ? owners[0].key : null;
}

/** Painel atual: o dono da rota, senão o lembrado se liberado, senão o primeiro liberado. */
export function currentPanel(
    pathname: string,
    allowed: readonly PanelKey[],
    remembered: string | undefined,
): PanelKey | null {
    const owner = owningPanel(pathname, allowed);
    if (owner) return owner;
    const valid = allowed.find(key => key === remembered);
    if (valid) return valid;
    return PANELS.find(panel => allowed.includes(panel.key))?.key ?? null;
}
