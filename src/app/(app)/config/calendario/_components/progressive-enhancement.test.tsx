/**
 * Testes do envio progressivo: no HTML do servidor os formulários do calendário postam a Server Action, sem JS.
 *
 * @module progressive-enhancement.test
 * @author presencia.com.br
 */
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/** Server Action de mentira: tem `$$FORM_ACTION`, como as referências reais. */
function serverAction() {
    return Object.assign(vi.fn(), {
        $$FORM_ACTION: () => ({
            action: '/_acao',
            method: 'POST',
            encType: 'multipart/form-data',
            data: null,
        }),
        bind: () => serverAction(),
    });
}

vi.mock('@/actions/holidays', () => ({
    createHoliday: serverAction(),
    renameHoliday: serverAction(),
    archiveHoliday: serverAction(),
    unarchiveHoliday: serverAction(),
}));
vi.mock('@/actions/deadline-rules', () => ({
    createDeadlineRule: serverAction(),
    updateDeadlineRule: serverAction(),
    archiveDeadlineRule: serverAction(),
    unarchiveDeadlineRule: serverAction(),
}));
vi.mock('@/actions/settings', () => ({ saveSetting: serverAction() }));

const { BusinessHoursForm } = await import('./business-hours-form');
const { DeadlineRuleForm } = await import('./deadline-rule-form');
const { HolidayForm } = await import('./holiday-form');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const formTags = (html: string) => html.match(/<form[^>]*>/g) ?? [];
const expectNativePost = (html: string) => {
    const tags = formTags(html);
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) {
        expect(tag).toContain('method="POST"');
        expect(tag).toContain('action="/_acao"');
    }
    expect(html).toContain(`<input type="hidden" name="workspaceId" value="${WS}"/>`);
};

describe('envio progressivo (HTML do servidor)', () => {
    it('feriado, expediente e regra postam para a Server Action e levam a empresa', () => {
        expectNativePost(renderToString(<HolidayForm workspaceId={WS} />));
        expectNativePost(
            renderToString(
                <BusinessHoursForm
                    workspaceId={WS}
                    hours={{ start: '08:00', end: '18:00' }}
                    version={0}
                />,
            ),
        );
        expectNativePost(
            renderToString(
                <DeadlineRuleForm
                    workspaceId={WS}
                    events={[{ code: 'handoff_new', label: 'Passagem', units: ['business_hours'] }]}
                />,
            ),
        );
    });
});
