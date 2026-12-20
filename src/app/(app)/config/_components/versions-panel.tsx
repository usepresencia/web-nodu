/**
 * Histórico de versões de um assunto das configurações, com restauração.
 *
 * @module versions-panel
 * @author presencia.com.br
 */
import { EmptyState } from '@/lib/_components/empty-state';

import { Badge } from '@/lib/_components/ui/badge';

import type { VersionItem } from '@/lib/api/schemas/versions';
import { formatDate } from '../_utils/format-date';
import { RestoreVersionForm } from './restore-version-form';

const DEFAULT_LABEL = 'Padrão';

/**
 * Lista as versões (da mais nova à mais antiga). A versão 0 aparece como "Padrão" e as de valor nulo
 * mostram "Padrão" no lugar do valor. `formatValue` escreve o valor de cada versão não nula (quem usa o painel conhece o
 * formato e o que um valor nulo significa);
 * `workspaceId` é a empresa da sessão, conferida pela ação ao restaurar.
 */
export function VersionsPanel({
    subject,
    versions,
    workspaceId,
    formatValue,
}: {
    subject: string;
    versions: readonly VersionItem[];
    workspaceId: string;
    formatValue: (value: unknown) => string;
}) {
    if (versions.length === 0)
        return (
            <EmptyState
                title="Nenhuma versão registrada."
                description="As alterações desta configuração aparecerão aqui."
            />
        );
    const current = Math.max(...versions.map(item => item.version));

    return (
        <ul className="flex max-w-2xl flex-col gap-3">
            {versions.map(item => {
                const label = item.version === 0 ? DEFAULT_LABEL : `Versão ${item.version}`;
                const value = item.value === null ? DEFAULT_LABEL : formatValue(item.value);
                return (
                    <li
                        key={item.version}
                        aria-label={label}
                        className="bg-card flex flex-col gap-2 rounded-lg border p-4"
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold">{label}</h3>
                            {item.version === current && <Badge>Atual</Badge>}
                            {item.restoredFrom !== null && (
                                <Badge variant="secondary">
                                    Restaurada da versão {item.restoredFrom}
                                </Badge>
                            )}
                        </div>
                        {item.createdAt && (
                            <p className="text-muted-foreground text-sm">
                                {item.authorName ? `${item.authorName} · ` : ''}
                                {formatDate(item.createdAt)}
                            </p>
                        )}
                        <p className="text-sm whitespace-pre-line">{value}</p>
                        {item.version !== current && (
                            <RestoreVersionForm
                                subject={subject}
                                version={item.version}
                                current={current}
                                workspaceId={workspaceId}
                            >
                                {value}
                            </RestoreVersionForm>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}
