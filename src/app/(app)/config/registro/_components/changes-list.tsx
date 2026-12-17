/**
 * Lista das alterações recentes, em frases em português.
 *
 * @module changes-list
 * @author presencia.com.br
 */
import { auditSentence } from '@/lib/_utils/audit-sentence';
import type { Change } from '@/lib/api/schemas/audit';
import { formatDate } from '../../_utils/format-date';

/** Mostra quem alterou o quê; esconde as linhas que só tiveram ruído técnico. */
export function ChangesList({ changes }: { changes: Change[] }) {
    const lines = changes.flatMap(change => {
        const translated = auditSentence(change);
        return translated ? [{ change, ...translated }] : [];
    });
    if (!lines.length) return <p className="text-muted-foreground">Nada registrado ainda.</p>;
    return (
        <ul className="flex flex-col divide-y">
            {lines.map(({ change, sentence, detail }) => (
                <li key={change.id} className="flex flex-col gap-1 py-3">
                    <span>{`${change.actor?.name ?? 'Sistema'} ${sentence}`}</span>
                    {detail ? (
                        <span className="text-muted-foreground text-sm">{detail}</span>
                    ) : null}
                    <time dateTime={change.createdAt} className="text-muted-foreground text-sm">
                        {formatDate(change.createdAt)}
                    </time>
                </li>
            ))}
        </ul>
    );
}
