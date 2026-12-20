/**
 * Lista das alterações recentes, em frases em português.
 *
 * @module changes-list
 * @author presencia.com.br
 */
import { EmptyState } from '@/lib/_components/empty-state';
import type { Change } from '@/lib/api/schemas/audit';
import { auditSentence } from '../_utils/audit-sentence';
import { AuditEntry } from './audit-entry';

/** Mostra quem alterou o quê; esconde as linhas que só tiveram ruído técnico. */
export function ChangesList({ changes }: { changes: Change[] }) {
    const lines = changes.flatMap(change => {
        const translated = auditSentence(change);
        return translated ? [{ change, ...translated }] : [];
    });
    if (!lines.length)
        return (
            <EmptyState
                title="Nenhuma alteração registrada."
                description="As alterações nos cadastros aparecem aqui depois de salvar uma mudança."
            />
        );
    return (
        <ul className="flex flex-col divide-y">
            {lines.map(({ change, sentence, detail }) => (
                <AuditEntry
                    key={change.id}
                    at={change.createdAt}
                    text={`${change.actor?.name ?? 'Sistema'} ${sentence}`}
                    detail={detail}
                />
            ))}
        </ul>
    );
}
