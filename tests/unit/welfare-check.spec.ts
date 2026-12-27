import { test, expect } from '@playwright/test';

import {
    buildWelfareCheckRequest
} from '../../test-data/welfare-check.data';

test('Build valid Welfare Check test data', () => {

    const payload = buildWelfareCheckRequest({

        ClientUuid: '11111111-1111-4111-8111-111111111111',

        FileUuid: '22222222-2222-4222-8222-222222222222',

        Category: '33333333-3333-4333-8333-333333333333',

        Ten: 'INS',

        StartAt: '2026-01-01T00:00:00+00:00',
        EndAt: '2026-01-02T00:00:00+00:00',

        Schedules: [
            {
                ScheduleName: 'Morning',
                ScheduleTime: {
                    Hours: 7,
                    Minutes: 30
                }
            }
        ],

        RemindAfter: 2,
        RemindType: ['Client'],

        EscAfter: 2,
        EscType: ['Client'],

        CreBy: 'unit-test',

        CreUuid: '44444444-4444-4444-8444-444444444444'
    });

    expect(payload.Type).toBe('Task');

    expect(payload.SubType).toBe('WelfareCheck');

    expect(payload.Status).toBe('Active');

    expect(payload.Title).toContain(
        'QA Daily Welfare Check'
    );

    expect(payload.Schedules).toHaveLength(1);

    expect(payload.UpdBy).toBe(payload.CreBy);

    expect(payload.UpdUuid).toBe(payload.CreUuid);
    expect(payload.Style).toBe('Grid');
    expect(payload.Occurrence).toBe('Daily');
    expect(payload.ImpactsAdherence).toBe(false);
    expect(payload.HasTaskOccurrences).toBe(false);

    expect(payload.RemindType).toEqual(['Client']);
    expect(payload.EscType).toEqual(['Client']);
});