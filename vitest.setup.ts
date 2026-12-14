/**
 * Ajustes globais dos testes com Testing Library.
 *
 * @module vitest.setup
 * @author presencia.com.br
 */
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

configure({ asyncUtilTimeout: 10_000 });
afterEach(cleanup);
