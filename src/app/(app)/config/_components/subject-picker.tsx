/**
 * Escolha do assunto cujo histórico de versões a tela mostra.
 *
 * @module subject-picker
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import Link from 'next/link';
import {
    CONFIG_SECTION_ACTIVE_CLASS,
    CONFIG_SECTION_CARD_CLASS,
    CONFIG_SECTION_IDLE_CLASS,
} from '../_utils/config-styles';

/** Assunto versionado (`product:<código>`, `config:<chave>`...) e o nome mostrado. */
export type SubjectOption = { subject: string; label: string };

/** Um link por assunto, para `<basePath>?secao=versoes&item=<assunto>`; o escolhido leva `aria-current`. */
export function SubjectPicker({
    label,
    basePath,
    options,
    selected,
}: {
    label: string;
    basePath: string;
    options: readonly SubjectOption[];
    selected: string;
}) {
    return (
        <nav aria-label={label} className="mb-6 flex flex-wrap gap-2">
            {options.map(option => {
                const isSelected = option.subject === selected;
                return (
                    <Link
                        key={option.subject}
                        href={`${basePath}?secao=versoes&item=${option.subject}`}
                        aria-current={isSelected ? 'page' : undefined}
                        className={cn(
                            CONFIG_SECTION_CARD_CLASS,
                            'px-3 py-2 text-sm',
                            isSelected ? CONFIG_SECTION_ACTIVE_CLASS : CONFIG_SECTION_IDLE_CLASS,
                        )}
                    >
                        {option.label}
                    </Link>
                );
            })}
        </nav>
    );
}
