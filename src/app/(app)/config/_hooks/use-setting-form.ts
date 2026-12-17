/**
 * Estado de um formulário que grava uma configuração.
 *
 * @module use-setting-form
 * @author presencia.com.br
 */
'use client';

import { saveSetting } from '@/actions/settings';
import { useActionState } from 'react';

/**
 * Liga o formulário à ação `saveSetting`: o estado, a action do `<form>` (que posta mesmo antes da
 * hidratação), o envio em curso, os erros por campo e o que foi digitado quando a ação recusou.
 */
export function useSettingForm() {
    const [state, action, pending] = useActionState(saveSetting, null);
    const errors = state?.ok === false ? (state.fieldErrors ?? {}) : {};
    const kept = state?.ok === false ? (state.values ?? {}) : {};
    return { state, action, pending, errors, kept };
}
