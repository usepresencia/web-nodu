/**
 * Seções da navegação lateral.
 *
 * @module sidebar-nav
 * @author presencia.com.br
 */
'use client';
import { useSidebar } from '@/lib/_components/ui/sidebar';
import { cn } from '@/lib/_utils/cn';
import { findActiveItem } from '@/lib/_utils/navigation/active-item';
import type { NavSection } from '@/lib/_utils/navigation/panels';
import { NavItem } from './nav-item';
/** Seções com título em maiúsculas pelo CSS; recolhida, o título fica só para leitores de tela. */
export function SidebarNav({ sections, pathname }: { sections: NavSection[]; pathname: string }) {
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
