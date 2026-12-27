import { test, expect } from '../../src/fixtures/api.fixture';

test('Initialize authentication fixture', ({ getAuthHeaders }) => {

    expect(typeof getAuthHeaders).toBe('function');
});

test('Initialize Task API client', ({ taskClient }) => {

    expect(
        typeof taskClient.createWelfareCheck
    ).toBe('function');
});