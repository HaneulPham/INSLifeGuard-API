import { test, expect } from '@playwright/test';
import { TokenManager } from '../../src/utils/token-manager';

test('Reuse a valid token and renew an expired token', async () => {

    let authCalls = 0;
    let currentTime = Date.now();

    const fakeAuthClient = {

        async requestToken() {

            authCalls++;

            return {
                Token: `fake-token-${authCalls}`,
                TokenExpires: currentTime + 60_000
            };
        }
    };

    const tokenManager = new TokenManager(
        fakeAuthClient,
        () => currentTime
    );

    // First request: obtain a new token.
    const firstToken = await tokenManager.getToken();

    expect(firstToken).toBe('fake-token-1');
    expect(authCalls).toBe(1);

    // Second request: reuse the cached token.
    const secondToken = await tokenManager.getToken();

    expect(secondToken).toBe('fake-token-1');
    expect(authCalls).toBe(1);

    // Simulate token expiration.
    currentTime += 61_000;

    // Third request: obtain a new token.
    const thirdToken = await tokenManager.getToken();

    expect(thirdToken).toBe('fake-token-2');
    expect(authCalls).toBe(2);
});