/**
 * Links das subpartes da configuração.
 * @module section-link
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import { cva } from 'class-variance-authority';
import Link from 'next/link';
import type { ComponentProps } from 'react';
const sectionLinkVariants = cva(
    'focus-ring flex min-w-0 items-center gap-3 rounded-lg border p-4 transition-colors outline-none',
    {
        variants: {
            active: {
                true: 'bg-primary text-primary-foreground',
                false: 'bg-card text-foreground hover:border-foreground',
            },
        },
    },
);
/** Link de subparte ou assunto com estado ativo acessível. */
export function SectionLink({
    active,
    className,
    ...props
}: ComponentProps<typeof Link> & { active: boolean }) {
    return (
        <Link
            {...props}
            aria-current={active ? 'page' : undefined}
            className={cn(sectionLinkVariants({ active }), className)}
        />
    );
}
