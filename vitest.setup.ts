/**
 * Ajustes globais dos testes: fuso UTC e Testing Library.
 *
 * @module vitest.setup
 * @author presencia.com.br
 */
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

process.env.TZ = 'UTC';
configure({ asyncUtilTimeout: 10_000 });
afterEach(cleanup);
