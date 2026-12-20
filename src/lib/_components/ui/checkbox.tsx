/**
 * Caixa de seleção nativa do design system, que envia o valor em um formulário comum.
 *
 * @module checkbox
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import { cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';

/** Classes da caixa de seleção. */
const checkboxVariants = cva(
    'border-input bg-background accent-primary focus-ring size-4 shrink-0 rounded-sm border disabled:cursor-not-allowed disabled:opacity-50',
);

/** Caixa de seleção `<input type="checkbox">` com o estilo do design system. */
export function Checkbox({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
    return <input type="checkbox" className={cn(checkboxVariants({ className }))} {...props} />;
}
