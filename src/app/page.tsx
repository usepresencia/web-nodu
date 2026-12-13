/**
 * Raiz do site: leva à página inicial da área logada.
 *
 * @module page
 * @author presencia.com.br
 */
import { HOME_PATH } from '@/lib/auth/paths';
import { redirect } from 'next/navigation';

/** Redireciona para `/inicio`. */
export default function RootPage() {
    redirect(HOME_PATH);
}
