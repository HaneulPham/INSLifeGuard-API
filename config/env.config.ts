import { config } from 'dotenv';
import { resolve } from 'node:path';

// Load staging environment variables.
config({
    path: resolve(process.cwd(), 'environments/staging.env')
});

// Validate a required environment variable.
function getRequiredEnv(name: string): string {
    const value = process.env[name];

    if (!value || value.trim() === '') {
        throw new Error(`Environment variable ${name} is required`);
    }

    return value;
}

// General environment configuration.
const baseURL = getRequiredEnv('API_BASE_URL');

// Prevent unintended requests to other environments.
if (baseURL !== 'https://stageapi.inslifeguard.com') {
    throw new Error(
        'Only the InsLifeGuard staging API is allowed'
    );
}

export const envConfig = {
    baseURL
};

// Token authentication configuration.
export function getTokenConfig() {
    return {
        tenant: getRequiredEnv('TENANT'),
        clientId: getRequiredEnv('CP_CLIENT_ID'),
        clientSecret: getRequiredEnv('CP_CLIENT_SECRET'),
        username: getRequiredEnv('CP_HANG_USERNAME'),
        password: getRequiredEnv('CP_HANG_PASSWORD')
    };
}

// API key and HMAC authentication configuration.
export function getRequestAuthConfig() {
    return {
        apiKey: getRequiredEnv('X_API_KEY'),
        hmacSecret: getRequiredEnv('HMAC_HASH_SECRET')
    };
}

// Task creation and update identity.
export function getTaskActorConfig() {

    return {
        Ten: getRequiredEnv('TENANT'),

        CreBy: getRequiredEnv('CP_HANG_USERNAME'),

        CreUuid: getRequiredEnv('CP_HANG_USER_UUID')
    };
}

// Explicit permission to create a Welfare Check.
export function ensureWelfareCheckCreationAllowed(): void {

    if (process.env.RUN_WELFARE_CHECK_CREATE !== 'true') {

        throw new Error(
            'Welfare Check creation requires ' +
            'RUN_WELFARE_CHECK_CREATE=true'
        );
    }
}