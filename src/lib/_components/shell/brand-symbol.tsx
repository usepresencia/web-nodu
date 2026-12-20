/**
 * Símbolo da marca NODU.
 *
 * @module brand-symbol
 * @author presencia.com.br
 */
import Image from 'next/image';
/** Símbolo da marca no cabeçalho da navegação. */
export function BrandSymbol() {
    return (
        <Image src="/brand/nodu-simbolo.svg" alt="" width={34} height={28} className="shrink-0" />
    );
}
