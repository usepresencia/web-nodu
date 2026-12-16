/**
 * Seletor de painel no cabeçalho da barra lateral.
 *
 * @module panel-switcher
 * @author presencia.com.br
 */
'use client';

import { panelByKey, type PanelKey } from '@/lib/_utils/navigation/panels';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useId, useRef, useState, type KeyboardEvent } from 'react';

/** Painéis liberados, o atual e o nome do workspace para quem não tem painel. */
type PanelSwitcherProps = {
    panels: readonly PanelKey[];
    current: PanelKey | null;
    workspaceName: string;
};

/** Nome do painel atual; com mais de um painel, abre a lista para ir aos outros. */
export function PanelSwitcher({ panels, current, workspaceName }: PanelSwitcherProps) {
    const [expanded, setExpanded] = useState(false);
    const listId = useId();
    const button = useRef<HTMLButtonElement>(null);
    const label = current ? panelByKey(current).title : workspaceName;
    const others = panels.filter(key => key !== current);

    if (!current || others.length === 0) {
        return <span className="truncate text-xs">{label}</span>;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
        if (event.key !== 'Escape' || !expanded) return;
        setExpanded(false);
        button.current?.focus();
    };

    return (
        <div className="flex flex-col" onKeyDown={closeOnEscape}>
            <button
                ref={button}
                type="button"
                aria-expanded={expanded}
                aria-controls={listId}
                onClick={() => setExpanded(value => !value)}
                className="hover:text-sidebar-foreground focus-visible:ring-ring flex items-center gap-0.5 rounded-sm text-left text-xs focus-visible:ring-2 focus-visible:outline-none"
            >
                <span className="truncate">{label}</span>
                <ChevronDown aria-hidden="true" className="size-3 shrink-0" strokeWidth={2} />
            </button>
            {expanded && (
                <ul id={listId} className="mt-2 flex flex-col gap-1">
                    {others.map(key => {
                        const { title, href } = panelByKey(key);
                        return (
                            <li key={key}>
                                <Link
                                    href={href}
                                    onClick={() => setExpanded(false)}
                                    className="hover:bg-sidebar-muted focus-visible:ring-ring block rounded-md px-2 py-1 text-xs focus-visible:ring-2 focus-visible:outline-none"
                                >
                                    Ir para {title}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
