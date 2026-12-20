/**
 * Página de aviso centralizada com título, mensagem e uma ação.
 *
 * @module notice-page
 * @author presencia.com.br
 */
import { Button } from './ui/button';

/** Ação do aviso: um link ou um formulário que chama uma Server Action. */
type NoticeAction =
    { href: string; label: string } | { submit: () => Promise<void>; label: string };

/** Título, mensagem, ação principal e, se houver, uma segunda ação do aviso. */
export type NoticePageProps = {
    title: string;
    message: string;
    action: NoticeAction;
    secondaryAction?: NoticeAction;
};

/** Botão de uma ação do aviso: link ou envio de formulário. */
function NoticeButton({ action, variant }: { action: NoticeAction; variant?: 'outline' }) {
    return 'href' in action ? (
        <Button asChild variant={variant}>
            <a href={action.href}>{action.label}</a>
        </Button>
    ) : (
        <form action={action.submit}>
            <Button type="submit" variant={variant}>
                {action.label}
            </Button>
        </form>
    );
}

/** Aviso de página inteira usado nas telas de acesso, de sessão e de erro. */
export function NoticePage({ title, message, action, secondaryAction }: NoticePageProps) {
    return (
        <main className="flex min-h-screen items-center justify-center p-8">
            <div className="max-w-md space-y-4 text-center">
                <h1 className="text-2xl font-semibold">{title}</h1>
                <p className="text-muted-foreground">{message}</p>
                <div className="flex flex-col items-center gap-3">
                    <NoticeButton action={action} />
                    {secondaryAction && <NoticeButton action={secondaryAction} variant="outline" />}
                </div>
            </div>
        </main>
    );
}
