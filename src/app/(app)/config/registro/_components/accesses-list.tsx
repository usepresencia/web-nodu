/**
 * Lista dos acessos recentes.
 *
 * @module accesses-list
 * @author presencia.com.br
 */
import { formatDate } from '@/lib/_utils/format-date';
import type { Access } from '@/lib/api/schemas/audit';

/** Mostra uma linha por acesso: quem entrou, o aparelho e o prefixo do IP. */
export function AccessesList({ accesses }: { accesses: Access[] }) {
    if (!accesses.length) return <p className="text-muted-foreground">Nada registrado ainda.</p>;
    return (
        <ul className="flex flex-col divide-y">
            {accesses.map(access => (
                <li key={access.id} className="flex flex-col gap-1 py-3">
                    <span>
                        {[
                            `${access.profile?.name ?? 'Alguém'} entrou`,
                            access.device,
                            access.ipPrefix,
                        ]
                            .filter(Boolean)
                            .join(' · ')}
                    </span>
                    <time dateTime={access.occurredAt} className="text-muted-foreground text-sm">
                        {formatDate(access.occurredAt)}
                    </time>
                </li>
            ))}
        </ul>
    );
}
