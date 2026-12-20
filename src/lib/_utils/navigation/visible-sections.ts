/**
 * Painéis e seções da barra que cada pessoa vê, a partir do `/me`.
 *
 * @module visible-sections
 * @author presencia.com.br
 */
import type { Me } from '@/lib/api/schemas/me';
import { hasAnyRole } from '@/lib/auth/has-any-role';
import {
    MAIN_SECTION,
    PANELS,
    SETTINGS_SECTION,
    panelByKey,
    type NavSection,
    type PanelKey,
} from './panels';

/** Painéis com nível no `/me`, na ordem dos painéis. */
export function allowedPanels(me: Me): PanelKey[] {
    return PANELS.filter(panel => me.panels[panel.key] !== null).map(panel => panel.key);
}

/** Principal, a seção do painel atual e Configuração, sem itens nem seções que a pessoa não vê. */
export function visibleSections(me: Me, panel: PanelKey | null): NavSection[] {
    const current = panel ? panelByKey(panel) : null;
    const sections: NavSection[] = [
        MAIN_SECTION,
        ...(current ? [{ title: current.title, items: current.items }] : []),
        SETTINGS_SECTION,
    ];
    return sections
        .map(section => ({
            title: section.title,
            items: section.items.filter(item => hasAnyRole(me, item.roles)),
        }))
        .filter(section => section.items.length > 0);
}
