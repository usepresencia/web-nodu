/**
 * Painel flutuante dos seletores da barra lateral (empresa e setor), no mesmo desenho do Kontal.
 *
 * @module dropdown-panel
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import type { ReactNode } from 'react';

/** Classe dos itens do painel: linha inteira clicável, com destaque ao passar o mouse e no foco. */
export const dropdownItemClass =
    'hover:bg-sidebar-muted focus-visible:bg-sidebar-muted block w-full truncate px-3 py-2 text-left focus-visible:outline-none';

/**
 * Lista que abre por cima do conteúdo, logo abaixo do botão, sem empurrar a barra. O elemento pai
 * precisa ser `relative`. Com `fullWidth`, acompanha a largura do botão; sem ele, tem largura
 * mínima e cresce com o nome mais longo.
 */
export function DropdownPanel({
    id,
    fullWidth = false,
    children,
}: {
    id: string;
    fullWidth?: boolean;
    children: ReactNode;
}) {
    return (
        <ul
            id={id}
            className={cn(
                'border-sidebar-border bg-sidebar text-sidebar-foreground absolute top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-lg border py-1 shadow-lg',
                fullWidth ? 'inset-x-0' : 'left-0 min-w-40',
            )}
        >
            {children}
        </ul>
    );
}
