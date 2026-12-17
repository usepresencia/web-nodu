/**
 * Card de resumo da lateral: empresa da sessão e papel da pessoa.
 *
 * @module config-summary
 * @author presencia.com.br
 */
import { Avatar } from '@/lib/_components/ui/avatar';
import { Card } from '@/lib/_components/ui/card';
import { productRole } from '@/lib/_utils/product-role';
import { ROLE_LABELS } from '@/lib/_utils/role-labels';
import type { Me } from '@/lib/api/schemas/me';

/** Avatar e nome da empresa, com o papel principal da pessoa. */
export function ConfigSummary({ me }: { me: Me }) {
    const role = productRole(me.roles);
    return (
        <aside aria-label="Resumo">
            <Card className="flex-row items-center">
                <Avatar name={me.workspace.name} size="default" />
                <div className="flex min-w-0 flex-col">
                    <p className="font-semibold break-words">{me.workspace.name}</p>
                    {role && <p className="text-muted-foreground text-sm">{ROLE_LABELS[role]}</p>}
                </div>
            </Card>
        </aside>
    );
}
