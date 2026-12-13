/**
 * Página inicial provisória enquanto os módulos da NODU são construídos.
 *
 * @module page
 * @author presencia.com.br
 */
import Image from 'next/image';

/** Mostra a marca e avisa que os módulos ainda estão sendo preparados. */
export default function HomePage() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
            <Image
                src="/brand/nodu-principal-positivo.svg"
                alt="NODU by Presencia"
                width={276}
                height={115}
                priority
            />
            <p className="text-muted-foreground max-w-md text-center text-base">
                Estamos preparando a NODU. Os módulos aparecem aqui assim que forem liberados.
            </p>
        </main>
    );
}
