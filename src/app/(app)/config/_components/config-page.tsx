/**
 * Invólucro da tela de configurações: título, abas, lateral e conteúdo.
 *
 * @module config-page
 * @author presencia.com.br
 */
import type { Me } from '@/lib/api/schemas/me';
import type { ReactNode } from 'react';
import {
    CONFIG_TABS,
    resolveSection,
    visibleConfigSections,
    visibleTabs,
    type TabKey,
} from '../_utils/config-tabs';
import { ConfigSections } from './config-sections';
import { ConfigSummary } from './config-summary';
import { ConfigTabs } from './config-tabs';

/** Grade com a barra de abas (só com mais de uma aba), a lateral e o conteúdo da subparte ativa. */
export function ConfigPage({
    me,
    tab,
    section,
    children,
}: {
    me: Me;
    tab: TabKey;
    section: string;
    children: ReactNode;
}) {
    const tabs = visibleTabs(me);
    const current = CONFIG_TABS.find(candidate => candidate.key === tab)!;
    const sections = visibleConfigSections(current, me);
    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">Configurações</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Equipe, produtos, empresa, calendário e registro do sistema.
                    </p>
                </div>
                {tabs.length > 1 && <ConfigTabs tabs={tabs} active={tab} />}
            </header>
            <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
                <div className="flex min-w-0 flex-col gap-6">
                    <ConfigSummary me={me} />
                    <ConfigSections
                        tab={current}
                        sections={sections}
                        active={resolveSection(sections, section)}
                    />
                </div>
                <div className="min-w-0">{children}</div>
            </div>
        </div>
    );
}
