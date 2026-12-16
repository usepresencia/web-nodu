/**
 * Cartões dos painéis liberados no Início.
 *
 * @module panel-cards
 * @author presencia.com.br
 */
import { Card, CardDescription, CardHeader, CardTitle } from '@/lib/_components/ui/card';
import { panelByKey, type PanelKey } from '@/lib/_utils/navigation/panels';
import Link from 'next/link';

/** Um cartão por painel, com ícone, nome e descrição, ligando à raiz do painel. */
export function PanelCards({ panels }: { panels: readonly PanelKey[] }) {
    return (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {panels.map(key => {
                const { title, href, description, icon: Icon } = panelByKey(key);
                return (
                    <li key={key}>
                        <Link
                            href={href}
                            className="focus-visible:ring-ring block h-full rounded-lg focus-visible:ring-2 focus-visible:outline-none"
                        >
                            <Card className="hover:border-foreground h-full transition-colors">
                                <Icon aria-hidden="true" className="size-5" strokeWidth={2} />
                                <CardHeader>
                                    <CardTitle>{title}</CardTitle>
                                    <CardDescription>{description}</CardDescription>
                                </CardHeader>
                            </Card>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
