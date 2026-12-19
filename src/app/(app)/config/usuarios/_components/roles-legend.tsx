/**
 * Legenda dos papéis da equipe.
 * @module roles-legend
 * @author presencia.com.br
 */
import { Badge } from '@/lib/_components/ui/badge';
import { ROLE_LABELS, ROLES } from '../../_utils/role-labels';
/** Explica os papéis da equipe. */
export function RolesLegend() {
    return (
        <ul aria-label="Legenda dos papéis" className="flex flex-wrap gap-3 text-sm">
            {ROLES.map(role => (
                <li key={role}>
                    <Badge size="default" variant="secondary" className="px-3 py-1">
                        {ROLE_LABELS[role]}
                    </Badge>
                </li>
            ))}
        </ul>
    );
}
