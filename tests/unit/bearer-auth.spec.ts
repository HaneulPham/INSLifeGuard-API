import {
    test as apiTest,
    expect
} from '../../src/fixtures/api.fixture';

import { TokenManager } from '../../src/utils/token-manager';

const test = apiTest.extend<{}, {
    tokenManager: TokenManager
}>({

    tokenManager: [

        async ({}, use) => {

            const fakeAuthClient = {

                async requestToken() {

                    return {
                        Token: 'fake-token',
                        TokenExpires: Date.now() + 120_000
                    };
                }
            };

            await use(new TokenManager(fakeAuthClient));
        },

        { scope: 'worker' }
    ]
});

test('Generate bearer-only authentication headers', async ({
    getBearerAuthHeaders
}) => {

    const headers = await getBearerAuthHeaders(
        '/lg/task/v2'
    );

    expect(headers).toEqual({
        Authorization: 'Bearer fake-token'
    });
});