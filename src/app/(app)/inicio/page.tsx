/**
 * Página Início: saudação, data e os painéis liberados.
 *
 * @module page
 * @author presencia.com.br
 */
import { allowedPanels } from '@/lib/_utils/navigation/visible-sections';
import { requireSession } from '@/lib/auth/session';
import type { Metadata } from 'next';
import { PanelCards } from './_components/panel-cards';
import { firstName, greeting, longDate } from './_utils/greeting';

export const metadata: Metadata = { title: 'Início' };

/** Cumprimenta pela hora de Brasília e mostra os cartões dos painéis ou o estado vazio. */
export default async function HomePage() {
    const me = await requireSession();
    const now = new Date();
    const panels = allowedPanels(me);

    return (
        <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-2">
                <p className="text-muted-foreground text-xs font-semibold uppercase">
                    {longDate(now)}
                </p>
                <h1 className="text-2xl font-semibold">
                    {greeting(now)}, {firstName(me.name)}!
                </h1>
                <p className="text-muted-foreground">
                    Seu espaço de trabalho: tratamento de leads, operação dos clientes e tráfego
                    pago em um lugar só.
                </p>
            </header>
            <section className="flex flex-col gap-4" aria-labelledby="seus-paineis">
                <h2 id="seus-paineis" className="text-lg font-semibold">
                    Seus painéis
                </h2>
                {panels.length === 0 ? (
                    <p className="text-muted-foreground">
                        Seu acesso ainda não foi liberado. Fale com o responsável pelo acesso.
                    </p>
                ) : (
                    <PanelCards panels={panels} />
                )}
            </section>
        </div>
    );
}
