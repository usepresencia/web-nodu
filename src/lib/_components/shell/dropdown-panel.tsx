/**
 * Painel flutuante dos seletores da barra lateral (empresa e setor), no mesmo desenho do Kontal.
 *
 * @module dropdown-panel
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import type { ReactNode } from 'react';

/**
 * Classe dos itens do painel, como os do dropdown do Kontal: linha inteira clicável, com cantos e
 * destaque ao passar o mouse e no foco.
 */
export const dropdownItemClass =
    'hover:bg-muted focus-visible:bg-muted block w-full truncate rounded-sm px-2 py-1.5 text-left transition-colors focus-visible:outline-none';

/**
 * Card que abre por cima do conteúdo, logo abaixo do botão, sem empurrar a barra, no desenho do
 * dropdown do Kontal: superfície clara, cantos e, sem borda, a sombra de sobreposição, que destaca
 * o card mesmo sobre a barra escura. O elemento pai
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
                'bg-popover text-popover-foreground shadow-overlay absolute top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-md p-1',
                fullWidth ? 'inset-x-0' : 'left-0 min-w-40',
            )}
        >
            {children}
        </ul>
    );
}
