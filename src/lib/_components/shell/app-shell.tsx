/**
 * Moldura da área logada: barra lateral e conteúdo num painel claro.
 *
 * @module app-shell
 * @author presencia.com.br
 */
import type { Me } from '@/lib/api/schemas/me';
import type { ReactNode } from 'react';
import { Sidebar } from './sidebar';

/** Perfil, painel lembrado no cookie e o conteúdo da rota. */
type AppShellProps = { me: Me; rememberedPanel: string | undefined; children: ReactNode };

/** Barra à esquerda (no topo no celular) e conteúdo até 1600px. */
export function AppShell({ me, rememberedPanel, children }: AppShellProps) {
    return (
        <div className="bg-sidebar flex h-dvh flex-col md:flex-row">
            <Sidebar me={me} rememberedPanel={rememberedPanel} />
            <main className="bg-background min-h-0 flex-1 overflow-y-auto md:rounded-l-xl">
                <div className="max-w-content mx-auto w-full p-6">{children}</div>
            </main>
        </div>
    );
}
