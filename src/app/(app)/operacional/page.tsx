/**
 * Página raiz do painel Operacional.
 *
 * @module page
 * @author presencia.com.br
 */
import { PanelEmptyPage } from '@/lib/_components/panel-empty-page';
import { requirePanel } from '@/lib/auth/require-panel';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Operacional' };

/** Exige o painel Operacional e mostra que ele ainda não tem telas. */
export default async function OperationsPage() {
    await requirePanel('operations');
    return <PanelEmptyPage panel="operations" />;
}
