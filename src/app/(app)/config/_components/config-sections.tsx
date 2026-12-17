/**
 * Cards das subpartes da aba, na lateral.
 *
 * @module config-sections
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import {
    CONFIG_SECTION_ACTIVE_CLASS,
    CONFIG_SECTION_CARD_CLASS,
    CONFIG_SECTION_IDLE_CLASS,
} from '../_utils/config-styles';
import type { ConfigSection, ConfigTab } from '../_utils/config-tabs';
import { sectionHref } from '../_utils/config-tabs';

/** Um card por subparte, ligando à sua rota; o ativo leva `aria-current`. */
export function ConfigSections({
    tab,
    sections,
    active,
}: {
    tab: ConfigTab;
    sections: readonly ConfigSection[];
    active: ConfigSection;
}) {
    return (
        <nav aria-label="Subpartes" className="flex flex-col gap-3">
            {sections.map(section => {
                const Icon = section.icon;
                const isActive = section.key === active.key;
                return (
                    <Link
                        key={section.key}
                        href={sectionHref(tab, section)}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                            CONFIG_SECTION_CARD_CLASS,
                            isActive ? CONFIG_SECTION_ACTIVE_CLASS : CONFIG_SECTION_IDLE_CLASS,
                        )}
                    >
                        <span
                            className={cn(
                                'flex size-11 shrink-0 items-center justify-center rounded-lg',
                                isActive ? 'bg-primary-foreground/10' : 'bg-background',
                            )}
                        >
                            <Icon
                                aria-hidden="true"
                                className={cn('size-5', isActive && 'text-accent')}
                            />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                            <span className="font-semibold">{section.label}</span>
                            <span
                                className={cn(
                                    'text-sm',
                                    isActive ? 'text-primary-foreground' : 'text-muted-foreground',
                                )}
                            >
                                {section.description}
                            </span>
                        </span>
                        <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
                    </Link>
                );
            })}
        </nav>
    );
}
