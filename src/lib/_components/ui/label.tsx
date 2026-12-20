/**
 * Rótulo de campo do design system.
 *
 * @module label
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import { cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';

/** Classes do rótulo. */
const labelVariants = cva(
    'text-sm leading-none font-medium has-disabled:cursor-not-allowed has-disabled:opacity-70',
);

/** Rótulo de um campo de formulário. */
export function Label({ className, ...props }: ComponentProps<'label'>) {
    return <label className={cn(labelVariants({ className }))} {...props} />;
}
