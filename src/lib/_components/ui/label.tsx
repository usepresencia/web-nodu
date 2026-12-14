/**
 * Rótulo de campo do design system.
 *
 * @module label
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import type { ComponentProps } from 'react';

/** Rótulo de um campo de formulário. */
export function Label({ className, ...props }: ComponentProps<'label'>) {
    return (
        <label
            className={cn(
                'text-sm leading-none font-medium has-disabled:cursor-not-allowed has-disabled:opacity-70',
                className,
            )}
            {...props}
        />
    );
}
