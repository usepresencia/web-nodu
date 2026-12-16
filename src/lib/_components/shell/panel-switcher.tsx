/**
 * Botão de setor da barra lateral, abaixo do divisor do cabeçalho.
 *
 * @module panel-switcher
 * @author presencia.com.br
 */
'use client';

import { useSidebar } from '@/lib/_components/ui/sidebar';
import { useDropdown } from '@/lib/_hooks/use-dropdown';
import { cn } from '@/lib/_utils/cn';
import { panelByKey, type PanelKey } from '@/lib/_utils/navigation/panels';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';

/** Painéis liberados e o atual. */
type PanelSwitcherProps = { panels: readonly PanelKey[]; current: PanelKey | null };

/** Painel atual com seta; abre a lista para ir aos outros. Só existe com mais de um painel. */
export function PanelSwitcher({ panels, current }: PanelSwitcherProps) {
    const { open } = useSidebar();
    const { expanded, listId, button, container, close, toggle, closeOnEscape } = useDropdown();

    if (!current || panels.length < 2) return null;

    const { title, icon: Icon } = panelByKey(current);
    return (
        <div ref={container} className="flex flex-col gap-1 pt-4" onKeyDown={closeOnEscape}>
            <button
                ref={button}
                type="button"
                aria-expanded={expanded}
                aria-controls={listId}
                title={open ? undefined : title}
                onClick={toggle}
                className={cn(
                    'hover:bg-sidebar-muted focus-visible:ring-ring flex h-9 items-center gap-3 rounded-lg p-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
                    !open && 'w-10',
                )}
            >
                <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={2} />
                <span className={cn('flex-1 truncate text-left', !open && 'sr-only')}>{title}</span>
                {open && (
                    <ChevronDown aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
                )}
            </button>
            {expanded && open && (
                <ul id={listId} className="flex flex-col gap-1">
                    {panels
                        .filter(key => key !== current)
                        .map(key => {
                            const other = panelByKey(key);
                            return (
                                <li key={key}>
                                    <Link
                                        href={other.href}
                                        onClick={close}
                                        className="hover:bg-sidebar-muted focus-visible:ring-ring block rounded-md px-2 py-1 pl-10 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                    >
                                        Ir para {other.title}
                                    </Link>
                                </li>
                            );
                        })}
                </ul>
            )}
        </div>
    );
}
