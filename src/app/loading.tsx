/**
 * Tela de carregamento de todas as rotas, inclusive enquanto a área logada confirma a sessão.
 *
 * @module loading
 * @author presencia.com.br
 */
import { NoduLoader } from '@/app/_components/nodu-loader';

/** Logo animada no centro da tela enquanto a página carrega. */
export default function Loading() {
    return (
        <main className="flex min-h-screen items-center justify-center p-8">
            <NoduLoader />
        </main>
    );
}
