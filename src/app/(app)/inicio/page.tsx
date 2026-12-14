/**
 * Página inicial provisória da área logada (o shell completo chega no plano 4 da M01).
 *
 * @module page
 * @author presencia.com.br
 */
import { logoutAction } from '@/actions/session';
import { Button } from '@/lib/_components/ui/button';
import type { Me } from '@/lib/api/schemas/me';
import { requireSession } from '@/lib/auth/session';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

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

    const isAdmin = me.roles.includes('admin');
    const canSeeLog = isAdmin || me.roles.includes('strategy');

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
                    <Button type="submit" variant="outline">
                        Sair
                    </Button>
                </form>
            </header>
            <h1 className="text-2xl font-semibold">Olá, {me.name}</h1>
            {(isAdmin || canSeeLog) && (
                <nav className="flex flex-wrap gap-3">
                    {isAdmin && (
                        <Button asChild variant="outline">
                            <Link href="/config/usuarios">Usuários e acessos</Link>
                        </Button>
                    )}
                    {canSeeLog && (
                        <Button asChild variant="outline">
                            <Link href="/config/registro">Registro do sistema</Link>
                        </Button>
                    )}
                </nav>
            )}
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
