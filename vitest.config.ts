import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
    resolve: {
        alias: {
            '@': path.resolve(__dirname, '.'),
        },
    },
    test: {
        environment: 'jsdom',
        setupFiles: ['./test/setup.ts'],
        globals: true,
        css: false,
        coverage: {
            provider: 'v8',
            include: [
                'app/**/*.{ts,tsx}',
                'components/**/*.{ts,tsx}',
                'context/**/*.{ts,tsx}',
                'hooks/**/*.{ts,tsx}',
                'lib/**/*.{ts,tsx}',
            ],
            exclude: [
                'app/layout.tsx',
                'lib/mockData.ts',
                '**/*.d.ts',
                '**/node_modules/**',
                '**/*.test.{ts,tsx}',
                'test/**',
            ],
            thresholds: {
                statements: 85,
                branches: 80,
                functions: 85,
                lines: 90,
            },
        },
    },
});
