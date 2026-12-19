/**
 * Barra lateral da NODU.
 *
 * @module sidebar
 * @author presencia.com.br
 */
'use client';
import { SidebarBody } from '@/lib/_components/ui/sidebar';
import { useCurrentPanel } from '@/lib/_hooks/use-current-panel';
import { panelByKey } from '@/lib/_utils/navigation/panels';
import { visibleSections } from '@/lib/_utils/navigation/visible-sections';
import type { Me } from '@/lib/api/schemas/me';
import { BrandSymbol } from './brand-symbol';
import { PanelSwitcher } from './panel-switcher';
import { SidebarHeader } from './sidebar-header';
import { SidebarNav } from './sidebar-nav';
import { UserMenu } from './user-menu';
/** Perfil da pessoa e painel lembrado. */
type SidebarProps = { me: Me; rememberedPanel: string | undefined };
/** Barra lateral com cabeçalho, navegação do painel atual e rodapé. */
export function Sidebar({ me, rememberedPanel }: SidebarProps) {
    const { pathname, allowed, panel } = useCurrentPanel(me, rememberedPanel);
    const mobileTitle = panel ? panelByKey(panel).title : me.workspace.name;
    return (
        <SidebarBody mobileTitle={mobileTitle} mobileBrand={<BrandSymbol />}>
            <SidebarHeader me={me} />
            <div className="bg-sidebar-border h-px shrink-0" aria-hidden="true" />
            <PanelSwitcher panels={allowed} current={panel} />
            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
                <SidebarNav sections={visibleSections(me, panel)} pathname={pathname} />
            </div>
            <div className="bg-sidebar-border mb-4 h-px shrink-0" aria-hidden="true" />
            <UserMenu name={me.name} />
        </SidebarBody>
    );
}
