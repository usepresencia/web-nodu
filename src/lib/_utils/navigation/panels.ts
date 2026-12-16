/**
 * Painéis da NODU e seções fixas da barra lateral.
 *
 * @module panels
 * @author presencia.com.br
 */
import type { Me, Role } from '@/lib/api/schemas/me';
import {
    BriefcaseBusiness,
    Handshake,
    House,
    LayoutDashboard,
    Megaphone,
    ScrollText,
    Users,
    type LucideIcon,
} from 'lucide-react';

/** Chave de um painel, a mesma do `/me`. */
export type PanelKey = keyof Me['panels'];

/** Item da barra; `roles` ausente vale para todos os papéis. */
export type NavItem = {
    title: string;
    href: string;
    icon: LucideIcon;
    exact?: boolean;
    aliases?: readonly string[];
    roles?: readonly Role[];
};

/** Painel com a rota raiz, a descrição do Início e os itens da sua seção. */
export type Panel = {
    key: PanelKey;
    title: string;
    href: string;
    icon: LucideIcon;
    description: string;
    items: readonly NavItem[];
};

/** Seção da barra com título e itens. */
export type NavSection = { title: string; items: readonly NavItem[] };

const rootItem = (href: string): NavItem => ({
    title: 'Painel',
    href,
    icon: LayoutDashboard,
    exact: true,
});

/** Painéis na ordem Comercial, Operacional, Tráfego pago. */
export const PANELS: readonly Panel[] = [
    {
        key: 'sales',
        title: 'Comercial',
        href: '/comercial',
        icon: Handshake,
        description: 'Leads, funil, exames P e U, propostas e passagem.',
        items: [rootItem('/comercial')],
    },
    {
        key: 'operations',
        title: 'Operacional',
        href: '/operacional',
        icon: BriefcaseBusiness,
        description: 'Clientes, contratos, onboarding, exames, planos e portões.',
        items: [rootItem('/operacional')],
    },
    {
        key: 'traffic',
        title: 'Tráfego pago',
        href: '/trafego',
        icon: Megaphone,
        description: 'Estratégia, campanhas, otimizações e boletins.',
        items: [rootItem('/trafego')],
    },
];

/** Seção PRINCIPAL, igual para todos. */
export const MAIN_SECTION: NavSection = {
    title: 'PRINCIPAL',
    items: [{ title: 'Início', href: '/inicio', icon: House }],
};

/** Seção CONFIGURAÇÃO, com as mesmas regras de papel das páginas. */
export const SETTINGS_SECTION: NavSection = {
    title: 'CONFIGURAÇÃO',
    items: [
        { title: 'Usuários e acessos', href: '/config/usuarios', icon: Users, roles: ['owner'] },
        {
            title: 'Registro do sistema',
            href: '/config/registro',
            icon: ScrollText,
            roles: ['owner', 'strategy'],
        },
    ],
};

/** Painel pela chave. */
export function panelByKey(key: PanelKey): Panel {
    return PANELS.find(panel => panel.key === key)!;
}
