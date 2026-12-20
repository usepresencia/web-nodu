/**
 * Item ativo da barra e posse de rota por painel, pela regra do maior prefixo.
 *
 * @module active-item
 * @author presencia.com.br
 */
import type { NavItem, Panel } from './panels';

/** Comprimento da rota do item que casa com o caminho; 0 quando não casa. */
function matchLength(item: NavItem, pathname: string, exact = item.exact): number {
    const routes = [item.href, ...(item.aliases ?? [])];
    return Math.max(
        0,
        ...routes.map(route =>
            pathname === route || (!exact && pathname.startsWith(`${route}/`)) ? route.length : 0,
        ),
    );
}

/** Item de rota mais específica que casa com o caminho; no empate, o primeiro. */
export function findActiveItem(items: readonly NavItem[], pathname: string): NavItem | undefined {
    let best: NavItem | undefined;
    let bestLength = 0;
    for (const item of items) {
        const length = matchLength(item, pathname);
        if (length > bestLength) [best, bestLength] = [item, length];
    }
    return best;
}

/** Se algum item do painel casa com o caminho, ignorando o `exact`. */
export function panelOwnsPath(panel: Panel, pathname: string): boolean {
    return panel.items.some(item => matchLength(item, pathname, false) > 0);
}
