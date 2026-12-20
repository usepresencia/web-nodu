/**
 * Tradução das linhas do registro de alterações em frases em português (RNF-014).
 *
 * @module audit-sentence
 * @author presencia.com.br
 */
import type { Change } from '@/lib/api/schemas/audit';
import { changedFields, spreadSetting } from './audit-diff';
import { ACTIONS, OBJECTS, SETTING_LABELS } from './audit-labels';
import { MAX_TEXT } from './audit-values';

/** Frase pronta da linha do registro; devolve null quando só houve ruído técnico. */
export function auditSentence(
    change: Pick<Change, 'entity' | 'action' | 'before' | 'after'>,
): { sentence: string; detail: string } | null {
    const object = OBJECTS[change.entity] ?? change.entity.replaceAll('_', ' ');
    const action = ACTIONS[change.action] ?? change.action;
    const field = (key: string) => change.after?.[key] ?? change.before?.[key];
    const label = change.entity === 'config' ? SETTING_LABELS[String(field('key'))] : field('name');
    const name = label ? ` “${String(label).slice(0, MAX_TEXT)}”` : '';
    const sentence = `${action} ${object}${name}`;
    if (change.action !== 'update') return { sentence, detail: '' };
    const [before, after] =
        change.entity === 'config'
            ? spreadSetting(change.before, change.after)
            : [change.before, change.after];
    const fields = changedFields(before, after);
    if (!fields.length) return null;
    const main = fields.filter(f => !f.technical).slice(0, 3);
    const detail = (main.length ? main : fields.slice(0, 2))
        .map(f => `${f.field}: ${f.from} → ${f.to}`)
        .join('; ');
    return { sentence, detail };
}
