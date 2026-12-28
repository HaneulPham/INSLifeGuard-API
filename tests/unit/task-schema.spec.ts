import { test, expect } from '@playwright/test';

import {
    buildWelfareCheckRequest
} from '../../test-data/welfare-check.data';

import {
    validateWelfareCheckResponse
} from '../../src/schemas/task.schema';

interface InvalidResponseScenario {
    id: string;
    title: string;
    invalidResponse: unknown;
    expectedError: string;
}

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

const invalidResponseScenarios: InvalidResponseScenario[] = [
    {
        id: 'SCHEMA001',
        title: 'Reject an incorrect boolean data type',

        invalidResponse: {
            ...validResponse,
            ImpactsAdherence: 'false'
        },

        expectedError: 'ImpactsAdherence'
    },
    {
        id: 'SCHEMA002',
        title: 'Reject an invalid schedule hour',

        invalidResponse: {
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
        },

        expectedError: 'Schedules.0.ScheduleTime.Hours'
    },
    {
        id: 'SCHEMA003',
        title: 'Reject an invalid hour below minimum',

        invalidResponse: {
            ...validResponse,

            Schedules: [
                {
                    ...validResponse.Schedules[0],

                    ScheduleTime: {
                        ...validResponse.Schedules[0].ScheduleTime,
                        Hours: -1
                    }
                }
            ]
        },

        expectedError: 'Schedules.0.ScheduleTime.Hours'
    },
    {
        id: 'SCHEMA004',
        title: 'Reject an invalid minute above maximum',

        invalidResponse: {
            ...validResponse,

            Schedules: [
                {
                    ...validResponse.Schedules[0],

                    ScheduleTime: {
                        ...validResponse.Schedules[0].ScheduleTime,
                        Minutes: 60
                    }
                }
            ]
        },

        expectedError: 'Schedules.0.ScheduleTime.Minutes'
    },
    {
        id: 'SCHEMA005',
        title: 'Reject an invalid minute below minimum',

        invalidResponse: {
            ...validResponse,

            Schedules: [
                {
                    ...validResponse.Schedules[0],

                    ScheduleTime: {
                        ...validResponse.Schedules[0].ScheduleTime,
                        Minutes: -1
                    }
                }
            ]
        },

        expectedError: 'Schedules.0.ScheduleTime.Minutes'
    },
    {
        id: 'SCHEMA006',
        title: 'Reject an invalid empty schedules',

        invalidResponse: {
            ...validResponse,

            Schedules: [
            ]
        },

        expectedError: 'Schedules'
    }
];

for (const scenario of invalidResponseScenarios) {

    test(
        `${scenario.id} - ${scenario.title}`,
        async () => {

            const invalidResponse = await test.step(
                'Arrange: Prepare invalid response',
                async () => {
                    return scenario.invalidResponse;
                }
            );

            await test.step(
                'Act and Assert: Reject invalid response',
                async () => {

                    expect(() => {

                        validateWelfareCheckResponse(
                            invalidResponse
                        );

                    }).toThrow(scenario.expectedError);

                }
            );
        }
    );
}