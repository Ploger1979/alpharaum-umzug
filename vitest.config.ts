import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
    test: {
        environment: 'node',
        setupFiles: ['./vitest.setup.ts'],
        exclude: ['tests/e2e/**', 'node_modules/**', 'dist/**'],
        fileParallelism: false,
        globals: true,
        testTimeout: 30000,
        hookTimeout: 30000,
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
});
