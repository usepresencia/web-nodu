/**
 * Painel flutuante dos seletores da barra lateral (empresa e setor), no mesmo desenho do Kontal.
 *
 * @module dropdown-panel
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import { cva } from 'class-variance-authority';
import type { ReactNode } from 'react';

/** Classes dos itens do painel flutuante. */
export const dropdownItemVariants = cva(
    'hover:bg-muted focus-visible:bg-muted block w-full truncate rounded-sm px-2 py-1.5 text-left transition-colors focus-visible:outline-none',
);
/** Lista flutuante abaixo do botão, com largura total ou mínima. */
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
                'bg-popover text-popover-foreground shadow-overlay absolute top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-md p-1',
                fullWidth ? 'inset-x-0' : 'left-0 min-w-40',
            )}
        >
            {children}
        </ul>
    );
}
