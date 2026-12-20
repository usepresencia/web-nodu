/**
 * Resolve os Server Components assíncronos de uma árvore, como o servidor faz, para renderizá-la nos testes.
 *
 * @module resolve-server-tree
 * @author presencia.com.br
 */
import { Children, cloneElement, isValidElement, type ReactNode } from 'react';

type AsyncComponent = (props: unknown) => Promise<ReactNode>;

const isAsyncComponent = (type: unknown): type is AsyncComponent =>
    typeof type === 'function' && type.constructor.name === 'AsyncFunction';

/** Devolve a árvore com cada componente assíncrono já executado e substituído pelo que ele renderiza. */
export async function resolveServerTree(node: ReactNode): Promise<ReactNode> {
    if (!isValidElement<{ children?: ReactNode }>(node)) return node;
    if (isAsyncComponent(node.type)) return resolveServerTree(await node.type(node.props));
    const { children } = node.props;
    if (children === undefined) return node;
    const resolved = await Promise.all(Children.toArray(children).map(resolveServerTree));
    return cloneElement(node, undefined, ...resolved);
}
