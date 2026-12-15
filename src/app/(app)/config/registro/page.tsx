/**
 * Tela "Registro do sistema": acessos recentes e, só para proprietário, alterações.
 *
 * @module page
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { accessesSchema, changesSchema } from '@/lib/api/schemas/audit';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AccessesList } from './_components/accesses-list';
import { ChangesList } from './_components/changes-list';

export const metadata: Metadata = { title: 'Registro do sistema' };

/** Mostra a aba pedida; quem não é proprietário sempre vê os acessos. */
export default async function RegistryPage({
    searchParams,
}: {
    searchParams: Promise<{ aba?: string }>;
}) {
    const me = await requireRoles('owner', 'strategy');
    const { aba } = await searchParams;
    const isOwner = me.roles.includes('owner');
    const showChanges = isOwner && aba === 'alteracoes';
    const tab = 'rounded-full px-3 py-1';

    return (
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-6">
            <h1 className="text-2xl font-semibold">Registro do sistema</h1>
            <nav aria-label="Abas" className="flex gap-3 text-sm">
                <Link
                    href="/config/registro?aba=acessos"
                    aria-current={showChanges ? undefined : 'page'}
                    className={`${tab} ${showChanges ? 'bg-secondary' : 'bg-primary text-primary-foreground'}`}
                >
                    Acessos
                </Link>
                {isOwner ? (
                    <Link
                        href="/config/registro?aba=alteracoes"
                        aria-current={showChanges ? 'page' : undefined}
                        className={`${tab} ${showChanges ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                    >
                        Alterações
                    </Link>
                ) : null}
            </nav>
            {showChanges ? (
                <ChangesList changes={await apiFetch('/audit/changes', changesSchema)} />
            ) : (
                <AccessesList accesses={await apiFetch('/audit/accesses', accessesSchema)} />
            )}
        </main>
    );
}
