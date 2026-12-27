import { test, expect } from '@playwright/test';

import {
    buildWelfareCheckRequest
} from '../../test-data/welfare-check.data';

import {
    validateWelfareCheckResponse
} from '../../src/schemas/task.schema';

const request = buildWelfareCheckRequest({

    ClientUuid: '11111111-1111-4111-8111-111111111111',
    FileUuid: '22222222-2222-4222-8222-222222222222',
    Category: '33333333-3333-4333-8333-333333333333',

    Ten: 'INS',

    StartAt: '2026-01-01T00:00:00+00:00',
    EndAt: '2026-01-02T00:00:00',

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

const validResponse = {

    ...request,

    Schedules: [
        {
            Uuid: '55555555-5555-4555-8555-555555555555',

            ScheduleName: 'Morning',

            ScheduleTime: {
                DayOfMonth: null,
                Weekday: null,
                Hours: 7,
                Minutes: 30,
                TimeOfDay: '0001-01-01T07:30:00',
                Occurrence: 'Daily'
            },

            Duration: null
        }
    ],

    ScheduleQueues: [],

    Goal: null,

    CurrentScheduleUuid: null,

    UpdAt: request.CreAt + 1
};

test('Accept a valid Welfare Check response', () => {

    const body =
        validateWelfareCheckResponse(validResponse);

    expect(body.SubType).toBe('WelfareCheck');

    expect(body.Schedules).toHaveLength(1);

    expect(
        body.Schedules[0].ScheduleTime.Hours
    ).toBe(7);
});

test('Reject an incorrect boolean data type', () => {

    const invalidResponse = {
        ...validResponse,
        ImpactsAdherence: 'false'
    };

    expect(() => {
        validateWelfareCheckResponse(invalidResponse);
    }).toThrow('ImpactsAdherence');
});

test('Reject an invalid schedule hour', () => {

    const invalidResponse = {

        ...validResponse,

        Schedules: [
            {
                ...validResponse.Schedules[0],

                ScheduleTime: {
                    ...validResponse.Schedules[0].ScheduleTime,
                    Hours: 24
                }
            }
        ]
    };

    expect(() => {
        validateWelfareCheckResponse(invalidResponse);
    }).toThrow('Schedules.0.ScheduleTime.Hours');
});