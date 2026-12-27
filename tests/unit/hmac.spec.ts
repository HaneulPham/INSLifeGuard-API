import { test, expect } from '@playwright/test';
import { generateHmacHash } from '../../src/utils/hmac';

test('Generate the expected HMAC-SHA256 signature', () => {

    const pathname = '/shm/task/v2';
    const secret = 'unit-test-secret';
    const date = new Date('2026-01-01T07:30:45.000Z');

    const hash = generateHmacHash(
        pathname,
        secret,
        date
    );

    expect(hash).toBe(
        'ScNS7Whk7XWHMPoga1J279n3bIr7ZWxtsTAaJEiE7cQ='
    );
});

test('Generate the same Hash within the same UTC minute', () => {

    const pathname = '/shm/task/v2';
    const secret = 'unit-test-secret';

    const firstHash = generateHmacHash(
        pathname,
        secret,
        new Date('2026-01-01T07:30:00.000Z')
    );

    const secondHash = generateHmacHash(
        pathname,
        secret,
        new Date('2026-01-01T07:30:59.000Z')
    );

    expect(firstHash).toBe(secondHash);
});