/**
 * Página inicial provisória da área logada (o shell completo chega no plano 4 da M01).
 *
 * @module page
 * @author presencia.com.br
 */
import { logoutAction } from '@/actions/session';
import type { Me } from '@/lib/api/schemas/me';
import { requireSession } from '@/lib/auth/session';
import type { Metadata } from 'next';
import Image from 'next/image';

export const metadata: Metadata = { title: 'Início' };

const PANEL_LABELS: Record<keyof Me['panels'], string> = {
    sales: 'Comercial',
    operations: 'Operacional',
    traffic: 'Tráfego pago',
};

/** Cumprimenta a pessoa, lista os painéis liberados e oferece sair. */
export default async function HomePage() {
    const me = await requireSession();
    const panels = (Object.keys(PANEL_LABELS) as (keyof typeof PANEL_LABELS)[]).filter(
        panel => me.panels[panel] !== null,
    );

    return (
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-6">
            <header className="flex items-center justify-between">
                <Image
                    src="/brand/nodu-principal-positivo.svg"
                    alt="NODU by Presencia"
                    width={138}
                    height={58}
                    preload
                />
                <form action={logoutAction}>
                    <button
                        type="submit"
                        className="border-border hover:bg-muted focus-visible:ring-ring h-10 rounded-md border px-4 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
                    >
                        Sair
                    </button>
                </form>
            </header>
            <h1 className="text-2xl font-semibold">Olá, {me.name}</h1>
            {panels.length === 0 ? (
                <p className="text-muted-foreground">
                    Seu acesso está ativo, mas ainda não há painéis liberados. Fale com o
                    administrador.
                </p>
            ) : (
                <ul className="grid gap-3 sm:grid-cols-3">
                    {panels.map(panel => (
                        <li key={panel} className="bg-card rounded-lg border p-4 font-medium">
                            {PANEL_LABELS[panel]}
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
}
