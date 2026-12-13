/**
 * Página de aviso centralizada com título, mensagem e uma ação.
 *
 * @module notice-page
 * @author presencia.com.br
 */

/** Título, mensagem e link de ação do aviso. */
export type NoticePageProps = {
    title: string;
    message: string;
    action: { href: string; label: string };
};

/** Aviso de página inteira usado nas telas de acesso e de sessão. */
export function NoticePage({ title, message, action }: NoticePageProps) {
    return (
        <main className="flex min-h-screen items-center justify-center p-8">
            <div className="max-w-md space-y-4 text-center">
                <h1 className="text-2xl font-semibold">{title}</h1>
                <p className="text-muted-foreground">{message}</p>
                <a
                    href={action.href}
                    className="bg-primary text-primary-foreground focus-visible:ring-ring inline-flex h-10 items-center rounded-md px-4 text-sm font-medium hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
                >
                    {action.label}
                </a>
            </div>
        </main>
    );
}
