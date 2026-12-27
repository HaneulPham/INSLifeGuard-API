import type { APIRequestContext } from '@playwright/test';

import { getTokenConfig } from '../../config/env.config';
import type { AuthToken } from '../models/auth.model';

export class AuthClient {

    constructor(
        private readonly request: APIRequestContext
    ) { }

    async requestToken(): Promise<AuthToken> {

        const tokenConfig = getTokenConfig();

        const response = await this.request.post(
            '/lg/user/v2/auth/token',
            {
                params: {
                    GrantType: 'password',
                    Tenant: tokenConfig.tenant,
                    ClientId: tokenConfig.clientId,
                    ClientSecret: tokenConfig.clientSecret,
                    Username: tokenConfig.username,
                    Pwd: tokenConfig.password
                },
                maxRedirects: 0,
                failOnStatusCode: false
            }
        ).catch(() => {
            throw new Error(
                'Authentication request could not be completed'
            );
        });

        try {
            if (!response.ok()) {
                throw new Error(
                    `Authentication failed with HTTP ${response.status()}`
                );
            }

            const body: unknown = await response.json().catch(() => {
                throw new Error(
                    'Authentication response is not valid JSON'
                );
            });

            if (
                typeof body !== 'object' ||
                body === null ||
                !('Token' in body) ||
                typeof body.Token !== 'string' ||
                body.Token.trim() === '' ||
                !('TokenExpires' in body) ||
                typeof body.TokenExpires !== 'number' ||
                !Number.isSafeInteger(body.TokenExpires) ||
                body.TokenExpires <= 0
            ) {
                throw new Error(
                    'Authentication response contains invalid token data'
                );
            }

            return {
                Token: body.Token,
                TokenExpires: body.TokenExpires
            };

        } finally {
            await response.dispose();
        }
    }
}