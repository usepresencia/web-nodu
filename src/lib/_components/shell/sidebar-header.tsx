/**
 * Cabeçalho da barra lateral.
 *
 * @module sidebar-header
 * @author presencia.com.br
 */
'use client';
import { useSidebar } from '@/lib/_components/ui/sidebar';
import { cn } from '@/lib/_utils/cn';
import type { Me } from '@/lib/api/schemas/me';
import { BrandSymbol } from './brand-symbol';
import { TenantSwitcher } from './tenant-switcher';
/** Símbolo, nome do produto e seletor de empresa. */
export function SidebarHeader({ me }: { me: Me }) {
    const { open } = useSidebar();
    return (
        <div className="flex items-center gap-3 pb-4">
            <BrandSymbol />
            <div className={cn('flex min-w-0 flex-col gap-0.5', !open && 'invisible')}>
                <span className="text-xl leading-6 font-semibold">NODU</span>
                <TenantSwitcher current={me.workspace} workspaces={me.workspaces} />
            </div>
        </div>
    );
}
