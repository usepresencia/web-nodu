/**
 * Barra de abas em pílula da tela de configurações.
 *
 * @module config-tabs
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import Link from 'next/link';
import {
    CONFIG_TAB_ACTIVE_CLASS,
    CONFIG_TAB_CLASS,
    CONFIG_TAB_IDLE_CLASS,
    CONFIG_TAB_LIST_CLASS,
} from '../_utils/config-styles';
import type { ConfigTab, TabKey } from '../_utils/config-tabs';

/** Uma pílula por aba, com a ativa marcada por `aria-current`. */
export function ConfigTabs({ tabs, active }: { tabs: readonly ConfigTab[]; active: TabKey }) {
    return (
        <nav aria-label="Abas de configurações" className={CONFIG_TAB_LIST_CLASS}>
            {tabs.map(({ key, href, label, icon: Icon }) => (
                <Link
                    key={key}
                    href={href}
                    aria-current={key === active ? 'page' : undefined}
                    className={cn(
                        CONFIG_TAB_CLASS,
                        key === active ? CONFIG_TAB_ACTIVE_CLASS : CONFIG_TAB_IDLE_CLASS,
                    )}
                >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {label}
                </Link>
            ))}
        </nav>
    );
}
