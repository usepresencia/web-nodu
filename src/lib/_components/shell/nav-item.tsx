/**
 * Item da barra lateral (componente Sidebar/Item do Penpot).
 *
 * @module nav-item
 * @author presencia.com.br
 */
'use client';

import { useSidebar } from '@/lib/_components/ui/sidebar';
import { cn } from '@/lib/_utils/cn';
import type { NavItem as Item } from '@/lib/_utils/navigation/panels';
import { cva } from 'class-variance-authority';
import Link from 'next/link';

/** Classes do item: padrão, hover, foco visível e ativo (pílula bege com peso maior). */
const navItemVariants = cva(
    'focus-visible:ring-ring flex h-9 items-center gap-3 rounded-lg p-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
    {
        variants: {
            active: {
                true: 'bg-sidebar-primary text-sidebar-primary-foreground font-semibold',
                false: 'text-sidebar-foreground hover:bg-sidebar-muted',
            },
        },
        defaultVariants: { active: false },
    },
);

/** Link do item; recolhido mostra só o ícone, com o nome no `title` e para leitores de tela. */
export function NavItem({ item, active }: { item: Item; active: boolean }) {
    const { open } = useSidebar();
    const Icon = item.icon;
    return (
        <Link
            href={item.href}
            aria-current={active ? 'page' : undefined}
            title={open ? undefined : item.title}
            className={cn(navItemVariants({ active }), !open && 'w-10')}
        >
            <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={2} />
            <span className={cn('truncate', !open && 'sr-only')}>{item.title}</span>
        </Link>
    );
}
