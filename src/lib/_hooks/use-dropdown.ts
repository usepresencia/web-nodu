/**
 * Estado de um dropdown ancorado num botão: Escape, clique fora e Tab para fora fecham.
 *
 * @module use-dropdown
 * @author presencia.com.br
 */
'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

/**
 * Controla a abertura do dropdown. Com `active` falso (barra recolhida) ele fica fechado e não
 * guarda estado aberto. Escape fecha e devolve o foco ao botão (e não segue adiante); clique ou toque fora
 * do `container` fecha sem mexer no foco, e o foco que sai do `container` (Tab) também fecha.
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
        const closeOnFocusOut = (event: FocusEvent) => {
            const next = event.relatedTarget;
            if (next instanceof Node && !container.current?.contains(next)) setExpanded(false);
        };
        const element = container.current;
        document.addEventListener('pointerdown', closeOutside);
        element?.addEventListener('focusout', closeOnFocusOut);
        return () => {
            document.removeEventListener('pointerdown', closeOutside);
            element?.removeEventListener('focusout', closeOnFocusOut);
        };
    }, [expanded]);

    const close = () => setExpanded(false);
    const toggle = () => setExpanded(value => active && !value);
    const closeOnEscape = (event: KeyboardEvent) => {
        if (event.key !== 'Escape' || !expanded) return;
        // O Escape é do menu: não chega ao handler da gaveta do celular, que fecharia a gaveta toda.
        event.stopPropagation();
        setExpanded(false);
        button.current?.focus();
    };

    return { expanded, listId, button, container, close, toggle, closeOnEscape };
}
