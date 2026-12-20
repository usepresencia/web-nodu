/**
 * Conversão entre o texto em reais da tela e os centavos inteiros: a única borda do dinheiro.
 *
 * @module money
 * @author presencia.com.br
 */

/** Resultado de ler um preço digitado: centavos (nulo quando vazio) ou a mensagem do erro. */
export type CentsResult = { ok: true; cents: number | null } | { ok: false; message: string };

const CURRENCY_SYMBOL = /^R\$\s*/;
const NEGATIVE = /^-/;
/** Maior preço que a API aceita, em centavos. */
const MAX_CENTS = 99_999_999_999;
const PRICE = /^(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/;

const invalid = (message: string): CentsResult => ({ ok: false, message });

/**
 * Lê o preço digitado em reais: vírgula é o separador decimal (até 2 casas) e ponto só separa
 * milhares; "R$" é aceito no início e texto vazio vale nulo. Recusa acima do limite da API
 * (99.999.999.999 centavos). Usa só aritmética de inteiros.
 */
export function toCents(input: string): CentsResult {
    const text = input.trim().replace(CURRENCY_SYMBOL, '');
    if (text === '') return { ok: true, cents: null };
    if (NEGATIVE.test(text)) return invalid('O preço não pode ser negativo.');
    const match = PRICE.exec(text);
    if (!match) return invalid('Preço inválido.');
    const reais = Number(match[1]!.replaceAll('.', ''));
    const cents = reais * 100 + Number((match[2] ?? '').padEnd(2, '0'));
    return cents > MAX_CENTS ? invalid('O preço passa do limite permitido.') : { ok: true, cents };
}

const WHOLE = new Intl.NumberFormat('pt-BR');

/** Os centavos em reais sem o símbolo, como o campo de edição mostra: `123456` vira "1.234,56". */
export function toRealField(cents: number): string {
    const fraction = cents % 100;
    const whole = (cents - fraction) / 100;
    return `${WHOLE.format(whole)},${String(fraction).padStart(2, '0')}`;
}

/** Os centavos em reais, com o símbolo: `123456` vira "R$ 1.234,56". */
export function toReal(cents: number): string {
    return `R$\u00a0${toRealField(cents)}`;
}
