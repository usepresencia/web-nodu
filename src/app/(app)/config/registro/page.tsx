/**
 * Tela "Registro do sistema": acessos recentes e, só para proprietário, alterações.
 *
 * @module page
 * @author presencia.com.br
 */
import { SectionTitle } from '../_components/section-title';

import { apiFetch } from '@/lib/api/client';
import { accessesSchema, changesSchema } from '@/lib/api/schemas/audit';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { ConfigPage } from '../_components/config-page';
import { CONFIG_TABS, resolveSection, visibleConfigSections } from '../_utils/config-tabs';
import { AccessesList } from './_components/accesses-list';
import { ChangesList } from './_components/changes-list';

/** Título da tela de registro. */
export const metadata: Metadata = { title: 'Registro do sistema' };

/** Mostra a aba pedida; quem não é proprietário sempre vê os acessos. */
export default async function RegistryPage({
    searchParams,
}: {
    searchParams: Promise<{ aba?: string }>;
}) {
    const me = await requireRoles('owner', 'strategy');
    const { aba } = await searchParams;
    const tab = CONFIG_TABS.find(tab => tab.key === 'registro')!;
    const section = resolveSection(visibleConfigSections(tab, me), aba);
    const showChanges = section.key === 'alteracoes';

    return (
        <ConfigPage me={me} tab="registro" section={section.key}>
            <div className="flex max-w-2xl flex-col gap-6">
                <SectionTitle className="text-xl font-semibold">Registro do sistema</SectionTitle>
                {showChanges ? (
                    <ChangesList changes={await apiFetch('/audit/changes', changesSchema)} />
                ) : (
                    <AccessesList accesses={await apiFetch('/audit/accesses', accessesSchema)} />
                )}
            </div>
        </ConfigPage>
    );
}
