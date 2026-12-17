/**
 * Abas, papéis e subpartes da tela de configurações.
 *
 * @module config-tabs
 * @author presencia.com.br
 */
import type { Me, Role } from '@/lib/api/schemas/me';
import {
    Archive,
    BadgeCheck,
    Building2,
    CalendarDays,
    CalendarOff,
    ClipboardCheck,
    Clock,
    History,
    ListChecks,
    LogIn,
    Package,
    PackageOpen,
    Pencil,
    Repeat,
    Rocket,
    ScrollText,
    Timer,
    UserRound,
    Users,
    type LucideIcon,
} from 'lucide-react';

/** Chave de uma aba de configurações. */
export type TabKey = 'usuarios' | 'produtos' | 'empresa' | 'checklist' | 'calendario' | 'registro';

/** Subparte de uma aba; `href` só existe quando ela aponta para uma rota que já existe e `roles` restringe quem a vê. */
export type ConfigSection = {
    key: string;
    label: string;
    description: string;
    icon: LucideIcon;
    href?: string;
    roles?: readonly Role[];
};

/** Aba com rota, papéis que a veem e subpartes. */
export type ConfigTab = {
    key: TabKey;
    label: string;
    href: string;
    icon: LucideIcon;
    roles: Role[];
    sections: readonly ConfigSection[];
};

const OWNER: Role[] = ['owner'];

/** Subparte Versões de uma aba, com o que o histórico guarda. */
const versions = (what: string): ConfigSection => ({
    key: 'versoes',
    label: 'Versões',
    description: `Histórico de ${what} e restauração.`,
    icon: History,
});

/** As seis abas na ordem em que aparecem. */
export const CONFIG_TABS: readonly ConfigTab[] = [
    {
        key: 'usuarios',
        label: 'Usuários',
        href: '/config/usuarios',
        icon: Users,
        roles: OWNER,
        sections: [
            {
                key: 'pessoas',
                label: 'Pessoas',
                description: 'Equipe, papéis e convites.',
                icon: UserRound,
            },
            {
                key: 'arquivadas',
                label: 'Arquivadas',
                description: 'Pessoas arquivadas e restauração.',
                icon: Archive,
                href: '/config/usuarios/arquivadas',
            },
        ],
    },
    {
        key: 'produtos',
        label: 'Produtos',
        href: '/config/produtos',
        icon: Package,
        roles: OWNER,
        sections: [
            {
                key: 'pulso',
                label: 'PULSO',
                description: 'Produtos do método PULSO.',
                icon: Rocket,
            },
            {
                key: 'prova',
                label: 'PROVA',
                description: 'Produtos do método PROVA.',
                icon: BadgeCheck,
            },
            {
                key: 'avulsos',
                label: 'Avulsos',
                description: 'Produtos vendidos fora dos métodos.',
                icon: PackageOpen,
            },
            versions('preços e uso dos produtos'),
        ],
    },
    {
        key: 'empresa',
        label: 'Empresa',
        href: '/config/empresa',
        icon: Building2,
        roles: OWNER,
        sections: [
            {
                key: 'identidade',
                label: 'Identidade',
                description: 'Nome da agência e contato nos documentos.',
                icon: Pencil,
            },
            versions('identidade da empresa'),
        ],
    },
    {
        key: 'checklist',
        label: 'Checklist',
        href: '/config/checklist',
        icon: ClipboardCheck,
        roles: OWNER,
        sections: [
            {
                key: 'itens',
                label: 'Itens',
                description: 'Itens do checklist de publicação.',
                icon: ListChecks,
            },
            versions('itens do checklist'),
        ],
    },
    {
        key: 'calendario',
        label: 'Calendário',
        href: '/config/calendario',
        icon: CalendarDays,
        roles: OWNER,
        sections: [
            {
                key: 'feriados',
                label: 'Feriados',
                description: 'Feriados nacionais e da empresa.',
                icon: CalendarOff,
            },
            {
                key: 'expediente',
                label: 'Expediente',
                description: 'Horário de início e fim do dia útil.',
                icon: Clock,
            },
            {
                key: 'regras-de-prazo',
                label: 'Regras de prazo',
                description: 'Prazos contados a partir de cada evento.',
                icon: Timer,
            },
            versions('expediente e regras de prazo'),
        ],
    },
    {
        key: 'registro',
        label: 'Registro',
        href: '/config/registro',
        icon: ScrollText,
        roles: ['owner', 'strategy'],
        sections: [
            {
                key: 'acessos',
                label: 'Acessos',
                description: 'Quem entrou na NODU e de onde.',
                icon: LogIn,
                href: '/config/registro?aba=acessos',
            },
            {
                key: 'alteracoes',
                label: 'Alterações',
                description: 'Quem mudou o quê, e quando.',
                icon: Repeat,
                href: '/config/registro?aba=alteracoes',
                roles: OWNER,
            },
        ],
    },
];

/** Se o perfil tem ao menos um dos papéis; sem lista, qualquer perfil serve. */
function allows(me: Me, roles: readonly Role[] | undefined): boolean {
    return !roles || roles.some(role => me.roles.includes(role));
}

/** Abas que o perfil vê, na ordem das abas. */
export function visibleTabs(me: Me): ConfigTab[] {
    return CONFIG_TABS.filter(tab => allows(me, tab.roles));
}

/** Subpartes da aba que o perfil vê. */
export function visibleSections(tab: ConfigTab, me: Me): ConfigSection[] {
    return tab.sections.filter(section => allows(me, section.roles));
}

/** Subparte pedida em `?secao=`; a primeira quando não existe. */
export function resolveSection(
    sections: readonly ConfigSection[],
    key: string | undefined,
): ConfigSection {
    return sections.find(section => section.key === key) ?? sections[0]!;
}

/** Rota da subparte: a própria, quando já existe, ou `?secao=` na rota da aba. */
export function sectionHref(tab: ConfigTab, section: ConfigSection): string {
    return section.href ?? `${tab.href}?secao=${section.key}`;
}
