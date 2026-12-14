/**
 * Campo de texto do design system.
 *
 * @module input
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import type { ComponentProps } from 'react';

/** Campo de texto de uma linha com o estilo do design system. */
export function Input({ className, type, ...props }: ComponentProps<'input'>) {
    return (
        <input
            type={type}
            className={cn(
                'border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring aria-invalid:border-destructive flex h-10 w-full rounded-md border px-3 py-2 text-base focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                className,
            )}
            {...props}
        />
    );
}
