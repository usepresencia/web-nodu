/**
 * Barra de abas em pílula da tela de configurações.
 *
 * @module config-tabs
 * @author presencia.com.br
 */
import { cva } from 'class-variance-authority';
import Link from 'next/link';
import type { ConfigTab, TabKey } from '../_utils/config-tabs';
const configTabVariants = cva(
    'focus-ring flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:px-5 sm:text-sm',
    {
        variants: {
            active: {
                true: 'bg-primary text-primary-foreground',
                false: 'text-muted-foreground hover:text-foreground',
            },
        },
    },
);

/** Uma pílula por aba, com a ativa marcada por `aria-current`. */
export function ConfigTabs({ tabs, active }: { tabs: readonly ConfigTab[]; active: TabKey }) {
    return (
        <nav
            aria-label="Abas de configurações"
            className="bg-card relative inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border p-1.5"
        >
            {tabs.map(({ key, href, label, icon: Icon }) => (
                <Link
                    key={key}
                    href={href}
                    aria-current={key === active ? 'page' : undefined}
                    className={configTabVariants({ active: key === active })}
                >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {label}
                </Link>
            ))}
        </nav>
    );
}
