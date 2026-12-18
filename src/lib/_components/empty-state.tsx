/**
 * Utilitários compartilhados de empty-state.
 *
 * @module empty-state
 * @author presencia.com.br
 */
import type { ReactNode } from 'react';
/** Apresenta uma lista vazia e seu próximo passo. */
export function EmptyState({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="text-muted-foreground text-sm">
            <p>{title}</p>
            {description && <p>{description}</p>}
            {action}
        </div>
    );
}
