/**
 * Linha compartilhada das listas de registro.
 *
 * @module audit-entry
 * @author presencia.com.br
 */
import { formatDate } from '../../_utils/format-date';

/** Mostra o texto, detalhe opcional e instante de um registro. */
export function AuditEntry({ text, detail, at }: { text: string; detail?: string; at: string }) {
    return (
        <li className="flex flex-col gap-1 py-3">
            <span>{text}</span>
            {detail ? <span className="text-muted-foreground text-sm">{detail}</span> : null}
            <time dateTime={at} className="text-muted-foreground text-sm">
                {formatDate(at)}
            </time>
        </li>
    );
}
