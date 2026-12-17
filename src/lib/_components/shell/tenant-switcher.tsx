/**
 * Seletor de empresa no cabeçalho da barra lateral.
 *
 * @module tenant-switcher
 * @author presencia.com.br
 */
'use client';

import { useSidebar } from '@/lib/_components/ui/sidebar';
import { useDropdown } from '@/lib/_hooks/use-dropdown';
import type { Me } from '@/lib/api/schemas/me';
import { HOME_PATH, tenantLoginPath } from '@/lib/auth/paths';
import { ChevronDown } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { DropdownPanel, dropdownItemClass } from './dropdown-panel';

type Company = Me['workspace'];

/** Empresa atual e as empresas da pessoa. */
type TenantSwitcherProps = { current: Company; workspaces: readonly Company[] };

/**
 * Nome da empresa atual; com mais de uma empresa, abre por cima da barra a lista das outras, como no
 * Kontal. Os itens são
 * `<a>` simples: a rota de login redireciona para fora da origem, e o `Link` pediria o `/authorize`
 * duas vezes.
 */
export function TenantSwitcher({ current, workspaces }: TenantSwitcherProps) {
    const { open } = useSidebar();
    const { expanded, listId, button, container, toggle, closeOnEscape } = useDropdown(open);
    const [choosing, setChoosing] = useState(false);
    const others = workspaces.filter(company => company.id !== current.id);

    if (others.length === 0) {
        return <span className="truncate text-xs">{current.name}</span>;
    }

    const choose = (event: MouseEvent) => {
        if (choosing) event.preventDefault();
        setChoosing(true);
    };

    return (
        <div ref={container} className="relative flex flex-col" onKeyDown={closeOnEscape}>
            <button
                ref={button}
                type="button"
                disabled={choosing}
                aria-expanded={expanded}
                aria-controls={listId}
                onClick={toggle}
                className="hover:text-sidebar-foreground focus-visible:ring-ring flex items-center gap-0.5 rounded-sm text-left text-xs focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50"
            >
                <span className="truncate">{current.name}</span>
                <ChevronDown aria-hidden="true" className="size-3 shrink-0" strokeWidth={2} />
            </button>
            {expanded && (
                <DropdownPanel id={listId}>
                    {others.map(company => (
                        <li key={company.id}>
                            <a
                                href={tenantLoginPath(company.id, HOME_PATH)}
                                onClick={choose}
                                className={`${dropdownItemClass} text-xs`}
                            >
                                {company.name}
                            </a>
                        </li>
                    ))}
                </DropdownPanel>
            )}
        </div>
    );
}
