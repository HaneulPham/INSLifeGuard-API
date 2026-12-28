import { defineConfig } from '@playwright/test';
import { envConfig } from './config/env.config';

export default defineConfig({
    testDir: './tests',

    timeout: 30_000,
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: 0,
    workers: 1,

    reporter: [
        ['list'],
        ['html', { open: 'never' }]
    ],

    use: {
        baseURL: envConfig.baseURL,
        ignoreHTTPSErrors: false,
        trace: 'off'
    }
});