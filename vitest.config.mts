/**
 * Configuração dos testes (arquivos `*.test.ts(x)` ao lado do código).
 *
 * @module vitest.config
 * @author presencia.com.br
 */
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: {
        alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    // O postcss.config está no formato do Next, que o Vite não lê; os testes não precisam do Tailwind.
    css: { postcss: {} },
    test: {
        environment: 'node',
        setupFiles: ['./vitest.setup.ts'],
        include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    },
});
