/**
 * Cadastros do catálogo da empresa.
 * @module subjects
 * @author presencia.com.br
 */
import type { SubjectOption } from '../_components/subject-picker';
/** Seleciona um assunto válido ou o primeiro, retornando undefined para lista vazia. */
export function selectedSubject(
    options: readonly SubjectOption[],
    item?: string,
): SubjectOption | undefined {
    return options.find(option => option.subject === item) ?? options[0];
}
