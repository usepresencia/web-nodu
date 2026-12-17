/**
 * Campo de texto de várias linhas do design system.
 *
 * @module textarea
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import { cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';

/** Classes do campo de texto de várias linhas. */
const textareaVariants = cva(
    'border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring aria-invalid:border-destructive flex min-h-32 w-full rounded-md border px-3 py-2 text-base focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
);

/** Campo de texto de várias linhas com o estilo do design system. */
export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
    return <textarea className={cn(textareaVariants({ className }))} {...props} />;
}
