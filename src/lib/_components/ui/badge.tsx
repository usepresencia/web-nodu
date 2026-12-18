/**
 * Utilitários compartilhados de badge.
 *
 * @module badge
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
const badgeVariants = cva('inline-flex rounded-full px-2 py-0.5', {
    variants: {
        variant: { default: 'bg-primary text-primary-foreground', secondary: 'bg-secondary' },
        size: { sm: 'text-xs', default: 'text-sm' },
    },
    defaultVariants: { variant: 'default', size: 'sm' },
});
/** Selo de situação com variantes do tema. */
export function Badge({
    className,
    variant,
    size,
    ...props
}: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
    return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}
