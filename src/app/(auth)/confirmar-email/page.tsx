/**
 * Página de quem tem cadastro, mas ainda não confirmou o e-mail no login central.
 *
 * @module page
 * @author presencia.com.br
 */
import { logoutAction } from '@/actions/session';
import { NoticePage } from '@/lib/_components/notice-page';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Confirme seu e-mail' };

/** Explica o passo "Esqueci minha senha" e permite sair para voltar ao login. */
export default function ConfirmEmailPage() {
    return (
        <NoticePage
            title="Confirme seu e-mail para entrar"
            message="Use “Esqueci minha senha” no login para confirmar o e-mail e definir a senha. Depois, entre de novo."
            action={{ submit: logoutAction, label: 'Sair e voltar ao login' }}
        />
    );
}
