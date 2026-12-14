/**
 * Logo animada da NODU para os estados de carregamento.
 *
 * @module nodu-loader
 * @author presencia.com.br
 */
import styles from './nodu-loader.module.css';

/** Peças do símbolo, com os contornos do Lottie `midias/motion/lottie/nodu-loading-*.json`. */
const DOME =
    'M-80 25C-80 -19.183 -44.183 -55 0 -55C44.183 -55 80 -19.183 80 25L80 51C80 53.209 78.209 55 76 55L-76 55C-78.209 55 -80 53.209 -80 51L-80 25Z';
const LEAF =
    'M-55 -51C-55 -53.209 -53.209 -55 -51 -55L0 -55C30.376 -55 55 -30.376 55 0L55 51C55 53.209 53.209 55 51 55L0 55C-30.376 55 -55 30.376 -55 0L-55 -51Z';
const BOWL =
    'M-80 -51C-80 -53.209 -78.209 -55 -76 -55L76 -55C78.209 -55 80 -53.209 80 -51L80 -25C80 19.183 44.183 55 0 55C-44.183 55 -80 19.183 -80 -25L-80 -51Z';

/**
 * Símbolo da NODU girando em loop, feito só com SVG e CSS para animar antes de o JavaScript
 * carregar. A cúpula e a base usam a cor do texto (grafite no fundo claro, bege no escuro); as
 * folhas são oliva e terracota. Com movimento reduzido, o símbolo fica parado.
 */
export function NoduLoader() {
    return (
        <div role="status" aria-label="Carregando">
            <svg
                className={styles.logo}
                viewBox="-200 -200 400 400"
                aria-hidden="true"
                focusable="false"
            >
                <g className={styles.symbol}>
                    <path
                        className={`${styles.piece} ${styles.dome}`}
                        d={DOME}
                        fill="currentColor"
                    />
                    <path className={`${styles.piece} ${styles.leafTop}`} d={LEAF} />
                    <path className={`${styles.piece} ${styles.leafBottom}`} d={LEAF} />
                    <path
                        className={`${styles.piece} ${styles.bowl}`}
                        d={BOWL}
                        fill="currentColor"
                    />
                </g>
            </svg>
        </div>
    );
}
