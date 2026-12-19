/**
 * Confirmação nativa do arquivamento de uma pessoa.
 * @module archive-user-section
 * @author presencia.com.br
 */
import { Button } from '@/lib/_components/ui/button';
import { Disclosure } from '../../_components/disclosure';
import { WorkspaceField } from '../../_components/workspace-field';
/** Confirma o arquivamento com envio progressivo. */
export function ArchiveUserSection({
    name,
    workspaceId,
    action,
    pending,
    onSubmit,
}: {
    name: string;
    workspaceId: string;
    action: (form: FormData) => void;
    pending: boolean;
    onSubmit: () => void;
}) {
    return (
        <section className="flex flex-col gap-3 border-t pt-4">
            <Disclosure summary="Arquivar pessoa">
                <p>{`Arquivar ${name}? Ela deixa de entrar na NODU e sai da lista.`}</p>
                <form action={action} onSubmit={onSubmit}>
                    <WorkspaceField workspaceId={workspaceId} />
                    <Button type="submit" variant="destructive" disabled={pending}>
                        Confirmar
                    </Button>
                </form>
            </Disclosure>
        </section>
    );
}
