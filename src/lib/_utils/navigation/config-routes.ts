/**
 * Utilitários compartilhados de config-routes.
 *
 * @module config-routes
 * @author presencia.com.br
 */
/** Destinos da configuração da empresa. */
export const CONFIG_ROUTES = {
    users: '/config/usuarios',
    archivedUsers: '/config/usuarios/arquivadas',
    user: (id: string) => `/config/usuarios/${encodeURIComponent(id)}`,
    products: '/config/produtos',
    company: '/config/empresa',
    checklist: '/config/checklist',
    calendar: '/config/calendario',
    registry: '/config/registro',
} as const;
