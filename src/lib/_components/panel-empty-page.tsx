/**
 * Página raiz de um painel que ainda não tem telas.
 *
 * @module panel-empty-page
 * @author presencia.com.br
 */
import { panelByKey, type PanelKey } from '@/lib/_utils/navigation/panels';

/** Título do painel e o aviso de que ele chega na próxima etapa. */
export function PanelEmptyPage({ panel }: { panel: PanelKey }) {
    const { title, icon: Icon } = panelByKey(panel);
    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-2xl font-semibold">{title}</h1>
            <div className="bg-card text-muted-foreground flex flex-col items-center gap-3 rounded-lg border p-10 text-center">
                <Icon aria-hidden="true" className="size-5" strokeWidth={2} />
                <p>O painel {title} chega na próxima etapa da NODU.</p>
            </div>
        </div>
    );
}
