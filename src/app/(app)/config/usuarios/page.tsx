/**
 * Tela "Usuários e acessos": lista da equipe e pré-cadastro (só proprietário).
 *
 * @module page
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { usersSchema } from '@/lib/api/schemas/users';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import Link from 'next/link';
import { NewUserForm } from './_components/new-user-form';
import { RestoredNotice } from './_components/restored-notice';
import { UsersTable } from './_components/users-table';
import { ROLE_LABELS, ROLES } from './_utils/role-labels';

export const metadata: Metadata = { title: 'Usuários e acessos' };

/** Mostra a equipe ativa por nome, a legenda dos papéis e o formulário de cadastro. */
export default async function UsersPage({
    searchParams,
}: {
    searchParams: Promise<{ restaurada?: string }>;
}) {
    await requireRoles('owner');
    const { restaurada } = await searchParams;
    const { users, activeCount } = await apiFetch('/users?archived=false', usersSchema);

    return (
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-6">
            <h1 className="text-2xl font-semibold">Usuários e acessos</h1>
            <RestoredNotice show={restaurada === '1'} />
            <p className="text-muted-foreground">
                {activeCount} {activeCount === 1 ? 'pessoa ativa' : 'pessoas ativas'}
            </p>
            <ul aria-label="Legenda dos papéis" className="flex flex-wrap gap-3 text-sm">
                {ROLES.map(role => (
                    <li key={role} className="bg-secondary rounded-full px-3 py-1">
                        {ROLE_LABELS[role]}
                    </li>
                ))}
            </ul>
            <UsersTable users={users} />
            <Link href="/config/usuarios/arquivadas" className="text-primary underline">
                Pessoas arquivadas
            </Link>
            <section className="flex flex-col gap-4">
                <h2 className="text-lg font-semibold">Cadastrar pessoa</h2>
                <NewUserForm />
            </section>
        </main>
    );
}
