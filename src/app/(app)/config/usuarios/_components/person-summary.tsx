/**
 * Resumo do nome e e-mail de uma pessoa.
 * @module person-summary
 * @author presencia.com.br
 */
/** Mostra nome e e-mail de uma pessoa. */
export function PersonSummary({ name, email }: { name: string; email: string }) {
    return (
        <span className="flex flex-col gap-1">
            <span className="font-medium">{name}</span>
            <span className="text-muted-foreground text-sm">{email}</span>
        </span>
    );
}
