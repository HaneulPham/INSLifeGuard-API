import { test as base } from '@playwright/test';

import {
    envConfig,
    getRequestAuthConfig
} from '../../config/env.config';

import { AuthClient } from '../clients/auth.client';
import { TaskClient } from '../clients/task.client';
import { TokenManager } from '../utils/token-manager';
import { generateHmacHash } from '../utils/hmac';

type AuthHeaders = {
    'X-API-KEY': string;
    Hash: string;
    Authorization: string;
};

type BearerAuthHeaders = {
    Authorization: string;
};

type ApiFixtures = {
    getAuthHeaders: (
        endpoint: string
    ) => Promise<AuthHeaders>;

    getBearerAuthHeaders: (
        endpoint: string
    ) => Promise<BearerAuthHeaders>;

    taskClient: TaskClient;
};

type WorkerFixtures = {
    tokenManager: TokenManager;
};

// Reusable staging endpoint validation.
function getApiUrl(endpoint: string): URL {

    if (
        !endpoint.startsWith('/') ||
        endpoint.startsWith('//')
    ) {
        throw new Error(
            'A relative API endpoint is required'
        );
    }

    const url = new URL(endpoint, envConfig.baseURL);

    if (
        url.origin !== envConfig.baseURL ||
        url.hash
    ) {
        throw new Error('Invalid staging API endpoint');
    }

    return url;
}

export const test = base.extend<ApiFixtures, WorkerFixtures>({

    // Worker-scoped token manager.
    tokenManager: [

        async ({ playwright }, use) => {

            const authRequest =
                await playwright.request.newContext({
                    baseURL: envConfig.baseURL,
                    ignoreHTTPSErrors: false
                });

            try {

                const authClient = new AuthClient(authRequest);

                const tokenManager = new TokenManager(authClient);

                await use(tokenManager);

            } finally {

                await authRequest.dispose();
            }
        },

        { scope: 'worker' }
    ],

    // Combined authentication: API key + Hash + bearer token.
    getAuthHeaders: async ({ tokenManager }, use) => {

        await use(async (endpoint: string) => {

            const url = getApiUrl(endpoint);

            const { apiKey, hmacSecret } =
                getRequestAuthConfig();

            const token = await tokenManager.getToken();

            const hash = generateHmacHash(
                url.pathname,
                hmacSecret
            );

            return {
                'X-API-KEY': apiKey,
                Hash: hash,
                Authorization: `Bearer ${token}`
            };
        });
    },

    // Bearer-only authentication.
    getBearerAuthHeaders: async ({ tokenManager }, use) => {

        await use(async (endpoint: string) => {

            getApiUrl(endpoint);

            const token = await tokenManager.getToken();

            return {
                Authorization: `Bearer ${token}`
            };
        });
    },

    // Test-scoped Task API client.
    taskClient: async (
        { request, getBearerAuthHeaders },
        use
    ) => {

        const taskClient = new TaskClient(
            request,
            getBearerAuthHeaders
        );

        await use(taskClient);
    }
});

export { expect } from '@playwright/test';