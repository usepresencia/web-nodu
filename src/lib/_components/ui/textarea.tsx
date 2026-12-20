/**
 * Campo de texto de várias linhas do design system.
 *
 * @module textarea
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import type { ComponentProps } from 'react';
import { inputVariants } from './input';

/** Campo de texto de várias linhas com o estilo do design system. */
export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
    return <textarea className={cn(inputVariants(), 'h-auto min-h-32', className)} {...props} />;
}
