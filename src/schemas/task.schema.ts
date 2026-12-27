import { z } from 'zod';

import type {
    CreateWelfareCheckResponse
} from '../models/task.model';

// Schedule time response schema.
const scheduleTimeSchema = z.object({

    DayOfMonth: z.number().int().nullable(),

    Weekday: z.string().nullable(),

    Hours: z.number().int().min(0).max(23),

    Minutes: z.number().int().min(0).max(59),

    TimeOfDay: z.iso.datetime({
        local: true
    }),

    Occurrence: z.literal('Daily')
});

// Schedule response schema.
const scheduleSchema = z.object({

    Uuid: z.guid(),

    ScheduleName: z.string(),

    ScheduleTime: scheduleTimeSchema,

    Duration: z.number().nullable()
});

// Daily Welfare Check response schema.
export const createWelfareCheckResponseSchema = z.object({

    ClientUuid: z.guid(),

    CreAt: z.number().int().positive(),

    FileUuid: z.guid(),

    Ten: z.string(),

    Title: z.string().min(1),

    StartAt: z.iso.datetime({
        offset: true,
        local: true
    }),

    EndAt: z.iso.datetime({
        offset: true,
        local: true
    }),

    Occurrence: z.literal('Daily'),

    Schedules: z.array(scheduleSchema).min(1),

    ScheduleQueues: z.array(z.unknown()),

    Instructions: z.string(),

    ImpactsAdherence: z.boolean(),

    Style: z.literal('Grid'),

    ButtonText: z.string(),

    Type: z.literal('Task'),

    SubType: z.literal('WelfareCheck'),

    Goal: z.null(),

    Status: z.literal('Active'),

    Category: z.guid(),

    RemindAfter: z.number().int().nonnegative(),

    RemindType: z.array(z.string()),

    EscAfter: z.number().int().nonnegative(),

    EscType: z.array(z.string()),

    CurrentScheduleUuid: z.guid().nullable(),

    HasTaskOccurrences: z.boolean(),

    CreBy: z.string(),

    CreUuid: z.guid(),

    UpdAt: z.number().int().positive(),

    UpdUuid: z.guid(),

    UpdBy: z.string()
});

// Validate and return the typed response.
export function validateWelfareCheckResponse(
    body: unknown
): CreateWelfareCheckResponse {

    const result =
        createWelfareCheckResponseSchema.safeParse(body);

    if (!result.success) {

        const errors = result.error.issues.map(issue => {

            const field =
                issue.path.map(String).join('.') ||
                'response';

            return `${field} (${issue.code})`;
        });

        throw new Error(
            `Invalid Welfare Check response: ${errors.join(', ')}`
        );
    }

    return result.data;
}