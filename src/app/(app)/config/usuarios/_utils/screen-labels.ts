/**
 * Nomes das telas como aparecem na interface.
 *
 * @module screen-labels
 * @author presencia.com.br
 */
import type { screenSchema } from '@/lib/api/schemas/me';
import type { z } from 'zod';

type Screen = z.infer<typeof screenSchema>;

/** Nome de cada tela que pode ser ocultada, em português. */
export const SCREEN_LABELS: Record<Screen, string> = {
    sales: 'Comercial',
    operations: 'Operacional',
    traffic: 'Tráfego pago',
    financial: 'Financeiro',
    dashboards: 'Dashboards',
};

/** Telas na ordem em que o formulário as mostra. */
export const SCREENS = Object.keys(SCREEN_LABELS) as Screen[];
