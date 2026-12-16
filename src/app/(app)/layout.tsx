/**
 * Layout da área logada: exige a sessão confirmada pela api-nodu e monta a moldura.
 *
 * @module layout
 * @author presencia.com.br
 */
import { AppShell } from '@/lib/_components/shell/app-shell';
import { PANEL_COOKIE } from '@/lib/_utils/navigation/current-panel';
import { requireSession } from '@/lib/auth/session';
import { cookies } from 'next/headers';

/** Confirma a sessão e põe a página dentro da moldura com o último painel usado. */
export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const me = await requireSession();
    const rememberedPanel = (await cookies()).get(PANEL_COOKIE)?.value;
    return (
        <AppShell me={me} rememberedPanel={rememberedPanel}>
            {children}
        </AppShell>
    );
}
