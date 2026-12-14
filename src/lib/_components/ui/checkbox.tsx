/**
 * Caixa de seleção nativa do design system, que envia o valor em um formulário comum.
 *
 * @module checkbox
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import type { ComponentProps } from 'react';

/** Caixa de seleção `<input type="checkbox">` com o estilo do design system. */
export function Checkbox({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
    return (
        <input
            type="checkbox"
            className={cn(
                'border-input bg-background accent-primary focus-visible:ring-ring size-4 shrink-0 rounded-sm border focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        />
    );
}
