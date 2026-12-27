import type { AuthClient } from '../../src/clients/auth.client';
import type { AuthToken } from '../models/auth.model';

type TokenProvider = Pick<AuthClient, 'requestToken'>;

const REFRESH_BUFFER_MS = 30_000;

export class TokenManager {

    private cachedToken: AuthToken | undefined;

    private refreshPromise: Promise<AuthToken> | undefined;

    constructor(
        private readonly authClient: TokenProvider,
        private readonly now: () => number = Date.now
    ) {}

    async getToken(): Promise<string> {

        // Reuse the cached token if it is still valid.
        if (
            this.cachedToken &&
            this.cachedToken.TokenExpires >
                this.now() + REFRESH_BUFFER_MS
        ) {
            return this.cachedToken.Token;
        }

        // Prevent multiple simultaneous token requests.
        if (!this.refreshPromise) {
            this.refreshPromise = this.refreshToken()
                .finally(() => {
                    this.refreshPromise = undefined;
                });
        }

        const token = await this.refreshPromise;

        return token.Token;
    }

    private async refreshToken(): Promise<AuthToken> {

        const token = await this.authClient.requestToken();

        if (
            token.TokenExpires <=
                this.now() + REFRESH_BUFFER_MS
        ) {
            throw new Error(
                'The authentication token expires too soon'
            );
        }

        this.cachedToken = token;

        return token;
    }
}