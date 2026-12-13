/**
 * Ajustes globais dos testes com Testing Library.
 *
 * @module vitest.setup
 * @author presencia.com.br
 */
import { configure } from '@testing-library/react';

configure({ asyncUtilTimeout: 10_000 });
