/**
 * Estado de um formulário ligado a uma Server Action de escrita.
 *
 * @module use-form-action
 * @author presencia.com.br
 */
'use client';

import type { ActionState } from '@/lib/api/form-state';
import { useActionState } from 'react';

/**
 * Liga o formulário à ação: o estado, a action do `<form>` (que posta mesmo antes da hidratação), o
 * envio em curso, os erros por campo e o que foi digitado quando a ação recusou.
 */
export function useFormAction(
    formAction: (previous: ActionState | null, form: FormData) => Promise<ActionState>,
) {
    const [state, action, pending] = useActionState(formAction, null);
    const errors = state?.ok === false ? (state.fieldErrors ?? {}) : {};
    const kept = state?.ok === false ? (state.values ?? {}) : {};
    const checked = (field: string, saved: boolean, value = 'on'): boolean =>
        state?.ok === false && state.values !== undefined
            ? (kept[field]?.includes(value) ?? false)
            : saved;
    return { state, action, pending, errors, kept, checked };
}
