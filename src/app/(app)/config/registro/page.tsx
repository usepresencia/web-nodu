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
import { ConfigPage } from '../_components/config-page';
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

    return (
        <ConfigPage me={me} tab="registro" section={showChanges ? 'alteracoes' : 'acessos'}>
            <div className="flex max-w-2xl flex-col gap-6">
                <h2 className="text-xl font-semibold">Registro do sistema</h2>
                {showChanges ? (
                    <ChangesList changes={await apiFetch('/audit/changes', changesSchema)} />
                ) : (
                    <AccessesList accesses={await apiFetch('/audit/accesses', accessesSchema)} />
                )}
            </div>
        </ConfigPage>
    );
}
