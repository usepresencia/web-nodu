/**
 * Seleção do resultado do último formulário enviado.
 * @module use-latest-result
 * @author presencia.com.br
 */
'use client';
import type { ActionState } from '@/lib/api/form-state';
import { useState } from 'react';
/** Seleciona o resultado do último formulário iniciado. */
export function useLatestResult<K extends string>(states: Record<K, ActionState | null>) {
    const [selection, setSelection] = useState<{ key: K; previous: ActionState | null } | null>(
        null,
    );
    const track = (key: K) => setSelection({ key, previous: states[key] });
    const result = selection
        ? states[selection.key] !== selection.previous
            ? states[selection.key]
            : null
        : (Object.values<ActionState | null>(states).find(state => state !== null) ?? null);
    return { track, result };
}
