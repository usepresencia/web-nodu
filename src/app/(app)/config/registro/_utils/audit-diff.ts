/**
 * Abertura de configurações e diferenças entre campos do registro.
 *
 * @module audit-diff
 * @author presencia.com.br
 */
import { FIELD_LABELS, NOISE } from './audit-labels';
import { FORMATS, isRecord, namesOf, show } from './audit-values';

/** Abre o valor de uma configuração em campos próprios, para mostrar só o que mudou nele. */
function spreadValue(row: Record<string, unknown>): Record<string, unknown> {
    const { value, ...rest } = row;
    if (isRecord(value)) return { ...rest, ...value };
    return { ...rest, items: namesOf(value as unknown[]) };
}

/** Os dois lados de uma configuração com valor, abertos em campos; sem valor num dos lados, como vieram. */
export function spreadSetting(
    before: Record<string, unknown> | null,
    after: Record<string, unknown> | null,
): [Record<string, unknown> | null, Record<string, unknown> | null] {
    const hasValue = (row: Record<string, unknown> | null) =>
        isRecord(row?.value) || Array.isArray(row?.value);
    return before && after && hasValue(before) && hasValue(after)
        ? [spreadValue(before), spreadValue(after)]
        : [before, after];
}

/** Um campo que mudou, com os valores já em texto curto. */
type ChangedField = { field: string; from: string; to: string; technical: boolean };

/** Lista os campos que mudaram de verdade, ignorando os técnicos. */
export function changedFields(
    before: Record<string, unknown> | null,
    after: Record<string, unknown> | null,
): ChangedField[] {
    if (!before || !after) return [];
    return [...new Set([...Object.keys(before), ...Object.keys(after)])]
        .filter(
            key => !NOISE.has(key) && JSON.stringify(before[key]) !== JSON.stringify(after[key]),
        )
        .map(key => ({
            field: FIELD_LABELS[key] ?? key.replaceAll('_', ' '),
            from: (FORMATS[key] ?? show)(before[key]),
            to: (FORMATS[key] ?? show)(after[key]),
            technical: !FIELD_LABELS[key],
        }));
}
