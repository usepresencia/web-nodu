/**
 * Componentes da configuração da empresa.
 * @module section-title
 * @author presencia.com.br
 */
import type { ComponentProps } from 'react';
/** Título de uma subparte da configuração. */
export function SectionTitle(props: ComponentProps<'h2'>) {
    return <h2 className="mb-6 text-xl font-semibold" {...props} />;
}
