/**
 * Página de quem entrou mas ainda não tem o acesso liberado.
 *
 * @module page
 * @author presencia.com.br
 */
import { logoutAction } from '@/actions/session';
import { serverEnv } from '@/config/env.server';
import { NoticePage } from '@/lib/_components/notice-page';
import { authProductsUrl } from '@/lib/auth/paths';
import type { Metadata } from 'next';
import { connection } from 'next/server';

export const metadata: Metadata = { title: 'Acesso não liberado' };

/**
 * Avisa que o acesso ainda não foi liberado e permite sair para entrar com outra conta ou escolher
 * outra empresa na tela de produtos do login central. Renderiza por requisição: o endereço do login
 * central vem do ambiente, que não existe no build.
 */
export default async function AccessDeniedPage() {
    await connection();
    return (
        <NoticePage
            title="Seu acesso ainda não foi liberado"
            message="Fale com o responsável pelo acesso."
            action={{ submit: logoutAction, label: 'Sair e entrar com outra conta' }}
            secondaryAction={{
                href: authProductsUrl(serverEnv().AUTH_ISSUER),
                label: 'Escolher outra empresa',
            }}
        />
    );
}
