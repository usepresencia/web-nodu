/**
 * Classes da barra de abas e dos cards da tela de configurações, na estrutura do Kontal com os tokens da NODU.
 *
 * @module config-styles
 * @author presencia.com.br
 */

/** Barra de abas em pílula. */
export const CONFIG_TAB_LIST_CLASS =
    'bg-card relative inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border p-1.5';

/** Aba da barra, qualquer que seja o estado. */
export const CONFIG_TAB_CLASS =
    'focus-visible:ring-ring flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none sm:px-5 sm:text-sm';

/** Aba ativa. */
export const CONFIG_TAB_ACTIVE_CLASS = 'bg-primary text-primary-foreground';

/** Aba inativa. */
export const CONFIG_TAB_IDLE_CLASS = 'text-muted-foreground hover:text-foreground';

/** Card de subparte, qualquer que seja o estado. */
export const CONFIG_SECTION_CARD_CLASS =
    'focus-visible:ring-ring flex min-w-0 items-center gap-3 rounded-lg border p-4 transition-colors outline-none focus-visible:ring-2';

/** Card de subparte ativo. */
export const CONFIG_SECTION_ACTIVE_CLASS = 'bg-primary text-primary-foreground';

/** Card de subparte inativo. */
export const CONFIG_SECTION_IDLE_CLASS = 'bg-card text-foreground hover:border-foreground';
