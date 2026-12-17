/**
 * Filtro dos feriados: ano e arquivados, num formulário GET que funciona sem JavaScript.
 *
 * @module holidays-filter
 * @author presencia.com.br
 */
import { Button } from '@/lib/_components/ui/button';
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Label } from '@/lib/_components/ui/label';
import { Select } from '@/lib/_components/ui/select';

/** Escolhe o ano entre `years` e se mostra os arquivados; envia `?ano=` e `?arquivados=1`. */
export function HolidaysFilter({
    years,
    year,
    archived,
}: {
    years: readonly number[];
    year: number;
    archived: boolean;
}) {
    return (
        <form method="get" className="mb-6 flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-2">
                <Label htmlFor="ano">Ano</Label>
                <Select id="ano" name="ano" defaultValue={String(year)} className="w-32">
                    {years.map(option => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </Select>
            </div>
            <div className="flex items-center gap-2 pb-2">
                <Checkbox id="arquivados" name="arquivados" value="1" defaultChecked={archived} />
                <Label htmlFor="arquivados">Mostrar arquivados</Label>
            </div>
            <Button type="submit" variant="outline">
                Filtrar
            </Button>
        </form>
    );
}
