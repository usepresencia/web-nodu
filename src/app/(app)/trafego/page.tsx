/**
 * Página raiz do painel Tráfego pago.
 *
 * @module page
 * @author presencia.com.br
 */
import { PanelEmptyPage } from '@/lib/_components/panel-empty-page';
import { requirePanel } from '@/lib/auth/require-panel';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Tráfego pago' };

/** Exige o painel Tráfego pago e mostra que ele ainda não tem telas. */
export default async function TrafficPage() {
    await requirePanel('traffic');
    return <PanelEmptyPage panel="traffic" />;
}
