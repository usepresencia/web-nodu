/**
 * Escolha do assunto cujo histórico de versões a tela mostra.
 *
 * @module subject-picker
 * @author presencia.com.br
 */
import { SectionLink } from './section-link';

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
                    <SectionLink
                        key={option.subject}
                        href={subjectHref(basePath, option.subject)}
                        active={isSelected}
                        className="px-3 py-2 text-sm"
                    >
                        {option.label}
                    </SectionLink>
                );
            })}
        </nav>
    );
}

function subjectHref(basePath: string, subject: string): string {
    const [path, query] = basePath.split('?');
    const params = new URLSearchParams(query);
    params.set('secao', 'versoes');
    params.set('item', subject);
    return `${path}?${params}`;
}
