/**
 * Testes do envio progressivo: no HTML do servidor os formulários do calendário postam a Server Action, sem JS.
 *
 * @module progressive-enhancement.test
 * @author presencia.com.br
 */
import { TEST_COMPANY_ID } from '@/lib/test/ids';
import { expectNativePost as checkNativePost, formTags } from '@/lib/test/native-post';
import { serverAction } from '@/lib/test/server-action';

import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/holidays', () => ({
    createHolidayAction: serverAction(),
    renameHolidayAction: serverAction(),
    archiveHolidayAction: serverAction(),
    unarchiveHolidayAction: serverAction(),
}));
vi.mock('@/actions/deadline-rules', () => ({
    createDeadlineRuleAction: serverAction(),
    updateDeadlineRuleAction: serverAction(),
    archiveDeadlineRuleAction: serverAction(),
    unarchiveDeadlineRuleAction: serverAction(),
}));
vi.mock('@/actions/settings', () => ({
    saveBrandAction: serverAction(),
    saveChecklistAction: serverAction(),
    saveBusinessHoursAction: serverAction(),
}));

const { BusinessHoursForm } = await import('./business-hours-form');
const { DeadlineRuleForm } = await import('./deadline-rule-form');
const { HolidayForm } = await import('./holiday-form');

const WS = TEST_COMPANY_ID;
const expectNativePost = (html: string) => {
    checkNativePost(formTags(html));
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
