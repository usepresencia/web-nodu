/**
 * Barra lateral da NODU: um painel por vez, decidido pela rota.
 *
 * @module sidebar
 * @author presencia.com.br
 */
'use client';

import { SidebarBody, useSidebar } from '@/lib/_components/ui/sidebar';
import { cn } from '@/lib/_utils/cn';
import { findActiveItem } from '@/lib/_utils/navigation/active-item';
import { currentPanel, owningPanel, PANEL_COOKIE } from '@/lib/_utils/navigation/current-panel';
import { panelByKey, type NavSection, type PanelKey } from '@/lib/_utils/navigation/panels';
import { allowedPanels, visibleSections } from '@/lib/_utils/navigation/visible-sections';
import type { Me } from '@/lib/api/schemas/me';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavItem } from './nav-item';
import { PanelSwitcher } from './panel-switcher';
import { UserMenu } from './user-menu';

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Perfil da pessoa e o painel lembrado no cookie quando o layout foi montado. */
type SidebarProps = { me: Me; rememberedPanel: string | undefined };

/** Painel atual pela rota; grava no cookie o painel dono da rota. */
function useCurrentPanel(me: Me, rememberedPanel: string | undefined) {
    const pathname = usePathname();
    const allowed = allowedPanels(me);
    const owner = owningPanel(pathname, allowed);
    const [remembered, setRemembered] = useState(rememberedPanel);
    if (owner && owner !== remembered) setRemembered(owner);

    useEffect(() => {
        if (owner) {
            document.cookie = `${PANEL_COOKIE}=${owner}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
        }
    }, [owner]);

    return { pathname, allowed, panel: currentPanel(pathname, allowed, remembered) };
}

/** Símbolo, nome do produto e seletor de painel. */
function SidebarHeader({
    me,
    allowed,
    panel,
}: {
    me: Me;
    allowed: PanelKey[];
    panel: PanelKey | null;
}) {
    const { open } = useSidebar();
    return (
        <div className="flex items-start gap-3 pb-4">
            <Image
                src="/brand/nodu-simbolo.svg"
                alt=""
                width={34}
                height={28}
                className="shrink-0"
            />
            <div className={cn('flex min-w-0 flex-col gap-0.5', !open && 'invisible')}>
                <span className="text-xl leading-6 font-semibold">NODU</span>
                <PanelSwitcher panels={allowed} current={panel} workspaceName={me.workspace.name} />
            </div>
        </div>
    );
}

/** Seções com título em maiúsculas pelo CSS; recolhida, o título fica só para leitores de tela. */
function SidebarNav({ sections, pathname }: { sections: NavSection[]; pathname: string }) {
    const { open } = useSidebar();
    const active = findActiveItem(
        sections.flatMap(section => section.items),
        pathname,
    );
    return (
        <nav aria-label="Principal" className="flex flex-col gap-4 py-4">
            {sections.map(section => (
                <div key={section.title} className="flex flex-col gap-1">
                    <h2
                        className={cn(
                            'px-2 pb-1 text-xs font-semibold uppercase',
                            !open && 'sr-only',
                        )}
                    >
                        {section.title}
                    </h2>
                    {section.items.map(item => (
                        <NavItem key={item.href} item={item} active={item === active} />
                    ))}
                </div>
            ))}
        </nav>
    );
}

/** Barra lateral com cabeçalho, navegação do painel atual e rodapé. */
export function Sidebar({ me, rememberedPanel }: SidebarProps) {
    const { pathname, allowed, panel } = useCurrentPanel(me, rememberedPanel);
    const mobileTitle = panel ? panelByKey(panel).title : me.workspace.name;
    return (
        <SidebarBody mobileTitle={mobileTitle}>
            <SidebarHeader me={me} allowed={allowed} panel={panel} />
            <div className="bg-sidebar-border h-px shrink-0" aria-hidden="true" />
            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
                <SidebarNav sections={visibleSections(me, panel)} pathname={pathname} />
            </div>
            <div className="bg-sidebar-border mb-4 h-px shrink-0" aria-hidden="true" />
            <UserMenu name={me.name} />
        </SidebarBody>
    );
}
