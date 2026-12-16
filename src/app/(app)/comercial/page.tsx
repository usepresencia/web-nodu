/**
 * Página raiz do painel Comercial.
 *
 * @module page
 * @author presencia.com.br
 */
import { PanelEmptyPage } from '@/lib/_components/panel-empty-page';
import { requirePanel } from '@/lib/auth/require-panel';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Comercial' };

/** Exige o painel Comercial e mostra que ele ainda não tem telas. */
export default async function SalesPage() {
    await requirePanel('sales');
    return <PanelEmptyPage panel="sales" />;
}
