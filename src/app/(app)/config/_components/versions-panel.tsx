/**
 * Histórico de versões de um assunto das configurações, com restauração.
 *
 * @module versions-panel
 * @author presencia.com.br
 */
import { formatDate } from '@/lib/_utils/format-date';
import type { VersionItem } from '@/lib/api/schemas/versions';
import { RestoreVersionForm } from './restore-version-form';

const DEFAULT_LABEL = 'Padrão';

/**
 * Lista as versões (da mais nova à mais antiga). A versão 0 e as de valor nulo aparecem como
 * "Padrão". `formatValue` escreve o valor de cada versão (quem usa o painel conhece o formato);
 * `workspaceId` é a empresa da sessão, conferida pela ação ao restaurar.
 */
export function VersionsPanel({
    subject,
    versions,
    canRestore,
    workspaceId,
    formatValue,
}: {
    subject: string;
    versions: readonly VersionItem[];
    canRestore: boolean;
    workspaceId: string;
    formatValue: (value: unknown) => string;
}) {
    const current = Math.max(...versions.map(item => item.version));

    return (
        <ul className="flex max-w-2xl flex-col gap-3">
            {versions.map(item => {
                const isDefault = item.version === 0 || item.value === null;
                const label = item.version === 0 ? DEFAULT_LABEL : `Versão ${item.version}`;
                const value = isDefault
                    ? `${DEFAULT_LABEL}: volta a seguir o padrão da empresa.`
                    : formatValue(item.value);
                return (
                    <li
                        key={item.version}
                        aria-label={label}
                        className="bg-card flex flex-col gap-2 rounded-lg border p-4"
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold">{label}</h3>
                            {item.version === current && (
                                <span className="bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
                                    Atual
                                </span>
                            )}
                            {item.restoredFrom !== null && (
                                <span className="bg-secondary rounded-full px-2 py-0.5 text-xs">
                                    Restaurada da versão {item.restoredFrom}
                                </span>
                            )}
                        </div>
                        {item.createdAt && (
                            <p className="text-muted-foreground text-sm">
                                {item.authorName ? `${item.authorName} · ` : ''}
                                {formatDate(item.createdAt)}
                            </p>
                        )}
                        <p className="text-sm whitespace-pre-line">{value}</p>
                        {canRestore && item.version !== current && (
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
