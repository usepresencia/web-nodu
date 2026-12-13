/**
 * Layout da área logada: exige a sessão confirmada pela api-nodu.
 *
 * @module layout
 * @author presencia.com.br
 */
import { requireSession } from '@/lib/auth/session';

/** Confirma a sessão antes de mostrar qualquer página da área logada. */
export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await requireSession();
    return <>{children}</>;
}
