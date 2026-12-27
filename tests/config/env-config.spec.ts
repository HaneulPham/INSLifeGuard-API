import { test } from '@playwright/test';
import {
    getTokenConfig,
    getRequestAuthConfig
} from '../../config/env.config';

test("Verify staging authentication configuration", () => {
    getTokenConfig();
    getRequestAuthConfig();
})