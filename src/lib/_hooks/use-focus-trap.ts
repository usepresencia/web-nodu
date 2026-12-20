/**
 * Contenção do foco de teclado em um contêiner.
 *
 * @module use-focus-trap
 * @author presencia.com.br
 */
'use client';
import { useEffect, type RefObject } from 'react';
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Mantém o Tab dentro do contêiner, indo do último ao primeiro elemento e vice-versa. */
function trapFocus(event: KeyboardEvent, container: HTMLElement | null) {
    const items = container ? [...container.querySelectorAll<HTMLElement>(FOCUSABLE)] : [];
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const current = document.activeElement;
    if (event.shiftKey && (current === first || !container?.contains(current))) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && (current === last || !container?.contains(current))) {
        event.preventDefault();
        first.focus();
    }
}

/** Mantém Tab no contêiner enquanto ativo e remove o listener ao desativar. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean) {
    useEffect(() => {
        if (!active) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Tab') trapFocus(event, ref.current);
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [ref, active]);
}
