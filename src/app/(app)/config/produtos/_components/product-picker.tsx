/**
 * Escolha do produto cujo histórico de versões a tela mostra.
 *
 * @module product-picker
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import type { Product } from '@/lib/api/schemas/products';
import Link from 'next/link';
import {
    CONFIG_SECTION_ACTIVE_CLASS,
    CONFIG_SECTION_CARD_CLASS,
    CONFIG_SECTION_IDLE_CLASS,
} from '../../_utils/config-styles';

/** Um link por produto, para `?secao=versoes&item=product:<código>`; o escolhido leva `aria-current`. */
export function ProductPicker({
    products,
    selected,
}: {
    products: readonly Product[];
    selected: string;
}) {
    return (
        <nav aria-label="Produtos" className="mb-6 flex flex-wrap gap-2">
            {products.map(product => {
                const isSelected = product.code === selected;
                return (
                    <Link
                        key={product.code}
                        href={`/config/produtos?secao=versoes&item=product:${product.code}`}
                        aria-current={isSelected ? 'page' : undefined}
                        className={cn(
                            CONFIG_SECTION_CARD_CLASS,
                            'px-3 py-2 text-sm',
                            isSelected ? CONFIG_SECTION_ACTIVE_CLASS : CONFIG_SECTION_IDLE_CLASS,
                        )}
                    >
                        {product.name}
                    </Link>
                );
            })}
        </nav>
    );
}
