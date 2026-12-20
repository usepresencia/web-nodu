/**
 * Cookie do último painel usado.
 *
 * @module panel-cookie
 * @author presencia.com.br
 */
import { ONE_YEAR_SECONDS } from '@/lib/_utils/cookie';
import type { PanelKey } from './panels';
/** Nome do cookie do painel. */
export const PANEL_COOKIE = 'nodu-panel';
/** Monta o cookie do painel dono da rota. */
export function panelCookie(owner: PanelKey) {
    return `${PANEL_COOKIE}=${owner}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
}
