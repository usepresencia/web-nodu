/**
 * Rodapé da barra lateral: a pessoa e o botão Sair.
 *
 * @module user-menu
 * @author presencia.com.br
 */
'use client';

import { logoutAction } from '@/actions/session';
import { Avatar } from '@/lib/_components/ui/avatar';
import { useSidebar } from '@/lib/_components/ui/sidebar';
import { cn } from '@/lib/_utils/cn';
import { LogOut } from 'lucide-react';
import { useFormStatus } from 'react-dom';

/** Botão Sair, desativado enquanto a saída é enviada. */
function LogoutButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            aria-label={pending ? 'Saindo...' : 'Sair'}
            title="Sair"
            className="hover:bg-sidebar-muted focus-visible:ring-ring rounded-md p-2 focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50"
        >
            <LogOut aria-hidden="true" className="size-4" strokeWidth={2} />
        </button>
    );
}

/** Avatar e nome, sem link enquanto não existe a tela de perfil, e o Sair. */
export function UserMenu({ name }: { name: string }) {
    const { open } = useSidebar();
    return (
        <div className="flex items-center gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3 p-1">
                <Avatar name={name} variant="sidebar" size="sm" />
                <span className={cn('truncate text-sm font-medium', !open && 'sr-only')}>
                    {name}
                </span>
            </div>
            {open && (
                <form action={logoutAction}>
                    <LogoutButton />
                </form>
            )}
        </div>
    );
}
