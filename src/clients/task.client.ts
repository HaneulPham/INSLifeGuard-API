import type {
    APIRequestContext,
    APIResponse
} from '@playwright/test';

import type {
    CreateWelfareCheckRequest
} from '../models/task.model';

type BearerHeaderProvider = (
    endpoint: string
) => Promise<{
    Authorization: string;
}>;

export class TaskClient {

    constructor(
        private readonly request: APIRequestContext,
        private readonly getBearerAuthHeaders: BearerHeaderProvider
    ) {}

    async createWelfareCheck(
        payload: CreateWelfareCheckRequest
    ): Promise<APIResponse> {

        const endpoint = '/lg/task/v2';

        const headers =
            await this.getBearerAuthHeaders(endpoint);

        return await this.request.post(endpoint, {

            headers: {
                'Content-Type': 'application/json',
                Authorization: headers.Authorization
            },

            data: payload,

            maxRedirects: 0,

            failOnStatusCode: false

        }).catch(() => {
            throw new Error(
                'Create Welfare Check request could not be completed'
            );
        });
    }
}