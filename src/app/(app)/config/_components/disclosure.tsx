/**
 * Utilitários compartilhados de disclosure.
 *
 * @module disclosure
 * @author presencia.com.br
 */
import type { ReactNode } from 'react';
/** Confirmação expansível disponível antes da hidratação. */
export function Disclosure({ summary, children }: { summary: ReactNode; children: ReactNode }) {
    return (
        <details className="flex flex-col gap-3">
            <summary className="text-primary focus-ring w-fit cursor-pointer rounded-md px-1 text-sm font-medium">
                {summary}
            </summary>
            {children}
        </details>
    );
}
