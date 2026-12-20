/**
 * Lista dos acessos recentes.
 *
 * @module accesses-list
 * @author presencia.com.br
 */
import { EmptyState } from '@/lib/_components/empty-state';
import type { Access } from '@/lib/api/schemas/audit';
import { AuditEntry } from './audit-entry';

/** Mostra uma linha por acesso: quem entrou, o aparelho e o prefixo do IP. */
export function AccessesList({ accesses }: { accesses: Access[] }) {
    if (!accesses.length)
        return (
            <EmptyState
                title="Nenhum acesso registrado."
                description="Os acessos aparecerão aqui quando alguém entrar na NODU."
            />
        );
    return (
        <ul className="flex flex-col divide-y">
            {accesses.map(access => (
                <AuditEntry
                    key={access.id}
                    at={access.occurredAt}
                    text={[
                        `${access.profile?.name ?? 'Alguém'} entrou`,
                        access.device,
                        access.ipPrefix,
                    ]
                        .filter(Boolean)
                        .join(' · ')}
                />
            ))}
        </ul>
    );
}
