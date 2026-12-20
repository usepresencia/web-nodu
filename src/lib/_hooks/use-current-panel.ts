/**
 * Painel atual e lembrança da navegação.
 *
 * @module use-current-panel
 * @author presencia.com.br
 */
'use client';
import { currentPanel, owningPanel } from '@/lib/_utils/navigation/current-panel';
import { panelCookie } from '@/lib/_utils/navigation/panel-cookie';
import { allowedPanels } from '@/lib/_utils/navigation/visible-sections';
import type { Me } from '@/lib/api/schemas/me';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
/** Painel atual pela rota; grava no cookie o painel dono da rota. */
export function useCurrentPanel(me: Me, rememberedPanel: string | undefined) {
    const pathname = usePathname();
    const allowed = allowedPanels(me);
    const owner = owningPanel(pathname, allowed);
    const [remembered, setRemembered] = useState(rememberedPanel);
    if (owner && owner !== remembered) setRemembered(owner);

    useEffect(() => {
        if (owner) {
            document.cookie = panelCookie(owner);
        }
    }, [owner]);

    return { pathname, allowed, panel: currentPanel(pathname, allowed, remembered) };
}
