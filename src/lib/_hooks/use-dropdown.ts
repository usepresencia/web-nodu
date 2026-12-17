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
 * guarda estado aberto. Escape fecha, devolve o foco ao botão e não segue adiante. Clique ou toque
 * fora do `container` fecha sem mexer no foco. O foco que sai do `container` com Tab também
 * fecha, inclusive quando vai ao body ou ao fim da página (sem `relatedTarget`), desde que o
 * documento continue com o foco: trocar de janela não fecha.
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
        const closeOnTabToBody = (event: globalThis.KeyboardEvent) => {
            if (event.key !== 'Tab') return;
            // O foco só chega ao destino depois do Tab: espera o quadro para ler onde ele parou.
            requestAnimationFrame(() => {
                if (document.hasFocus() && !container.current?.contains(document.activeElement)) {
                    setExpanded(false);
                }
            });
        };
        const element = container.current;
        element?.addEventListener('keydown', closeOnTabToBody);
        document.addEventListener('pointerdown', closeOutside);
        element?.addEventListener('focusout', closeOnFocusOut);
        return () => {
            document.removeEventListener('pointerdown', closeOutside);
            element?.removeEventListener('focusout', closeOnFocusOut);
            element?.removeEventListener('keydown', closeOnTabToBody);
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
