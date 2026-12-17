/**
 * Estado de um formulário que grava uma configuração.
 *
 * @module use-setting-form
 * @author presencia.com.br
 */
'use client';

import { saveSetting } from '@/actions/settings';
import { useFormAction } from './use-form-action';

/** Liga o formulário à ação `saveSetting`; devolve o mesmo que `useFormAction`. */
export function useSettingForm() {
    return useFormAction(saveSetting);
}
