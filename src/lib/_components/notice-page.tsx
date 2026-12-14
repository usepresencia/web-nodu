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

/** Título, mensagem e ação do aviso. */
export type NoticePageProps = {
    title: string;
    message: string;
    action: NoticeAction;
};

/** Aviso de página inteira usado nas telas de acesso, de sessão e de erro. */
export function NoticePage({ title, message, action }: NoticePageProps) {
    return (
        <main className="flex min-h-screen items-center justify-center p-8">
            <div className="max-w-md space-y-4 text-center">
                <h1 className="text-2xl font-semibold">{title}</h1>
                <p className="text-muted-foreground">{message}</p>
                {'href' in action ? (
                    <Button asChild>
                        <a href={action.href}>{action.label}</a>
                    </Button>
                ) : (
                    <form action={action.submit}>
                        <Button type="submit">{action.label}</Button>
                    </form>
                )}
            </div>
        </main>
    );
}
