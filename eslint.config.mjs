/**
 * Regras de lint do web: Next.js, TypeScript e proibição de HTML cru.
 *
 * @module eslint.config
 * @author presencia.com.br
 */
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';

const eslintConfig = defineConfig([
    ...nextVitals,
    ...nextTs,
    globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'coverage/**']),
    {
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
                    message: 'dangerouslySetInnerHTML é proibido (risco de XSS).',
                },
            ],
        },
    },
]);

export default eslintConfig;
