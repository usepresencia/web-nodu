/**
 * Estado de um dropdown ancorado num botão: Escape e clique fora fecham.
 *
 * @module use-dropdown
 * @author presencia.com.br
 */
'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

/**
 * Controla a abertura do dropdown. Com `active` falso (barra recolhida) ele fica fechado e não
 * guarda estado aberto. Escape fecha e devolve o foco ao botão; clique ou toque fora
 * do `container` fecha sem mexer no foco.
 */
export function useDropdown(active = true) {
    const [expanded, setExpanded] = useState(false);
    if (!active && expanded) setExpanded(false);
    const listId = useId();
    const button = useRef<HTMLButtonElement>(null);
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!expanded) return;
        const closeOutside = (event: PointerEvent) => {
            if (!container.current?.contains(event.target as Node)) setExpanded(false);
        };
        document.addEventListener('pointerdown', closeOutside);
        return () => document.removeEventListener('pointerdown', closeOutside);
    }, [expanded]);

    const close = () => setExpanded(false);
    const toggle = () => setExpanded(value => active && !value);
    const closeOnEscape = (event: KeyboardEvent) => {
        if (event.key !== 'Escape' || !expanded) return;
        setExpanded(false);
        button.current?.focus();
    };

    return { expanded, listId, button, container, close, toggle, closeOnEscape };
}
