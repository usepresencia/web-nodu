/**
 * Nomes das telas como aparecem na interface.
 *
 * @module screen-labels
 * @author presencia.com.br
 */
import { panelByKey } from '@/lib/_utils/navigation/panels';
import type { Screen } from '@/lib/api/schemas/me';

/** Nome de cada tela que pode ser ocultada, em português. */
export const SCREEN_LABELS: Record<Screen, string> = {
    sales: panelByKey('sales').title,
    operations: panelByKey('operations').title,
    traffic: panelByKey('traffic').title,
    financial: 'Financeiro',
    dashboards: 'Dashboards',
};

/** Telas na ordem em que o formulário as mostra. */
export const SCREENS = Object.keys(SCREEN_LABELS) as Screen[];
