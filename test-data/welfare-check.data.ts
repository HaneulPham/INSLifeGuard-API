
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

import type {
    CreateWelfareCheckRequest
} from '../src/models/task.model';

import {
    getTaskActorConfig
} from '../config/env.config';

// ==========================================
// Welfare Check input type
// ==========================================

type WelfareCheckTestInput = Pick<
    CreateWelfareCheckRequest,
    | 'ClientUuid'
    | 'FileUuid'
    | 'Ten'
    | 'Category'
    | 'StartAt'
    | 'EndAt'
    | 'Schedules'
    | 'RemindAfter'
    | 'RemindType'
    | 'EscAfter'
    | 'EscType'
    | 'CreBy'
    | 'CreUuid'
>;

// ==========================================
// Build Welfare Check request
// ==========================================

export function buildWelfareCheckRequest(
    input: WelfareCheckTestInput
): CreateWelfareCheckRequest {

    const createdAt = Date.now();
    const uniqueId = randomUUID().slice(0, 8);

    return {

        ...input,

        CreAt: createdAt,

        Title: `Hang QA Daily Welfare Check - ${createdAt}-${uniqueId}`,

        Style: 'Grid',
        Occurrence: 'Daily',

        Schedules: input.Schedules.map(schedule => ({
            ScheduleName: schedule.ScheduleName,
            ScheduleTime: {
                ...schedule.ScheduleTime
            }
        })),

        Instructions:
            'Please check in to let your loved one know you’re okay',

        ImpactsAdherence: false,
        ButtonText: 'Grid Check-in',

        Type: 'Task',
        SubType: 'WelfareCheck',
        Status: 'Active',

        RemindType: [...input.RemindType],
        EscType: [...input.EscType],

        HasTaskOccurrences: false,

        UpdBy: input.CreBy,
        UpdUuid: input.CreUuid
    };
}

// ==========================================
// Validate private Welfare Check settings
// ==========================================

const welfareCheckSettingsSchema = z.object({

    WelfareCheck: z.object({

        ClientUuid: z.guid(),

        FileUuid: z.guid(),

        Category: z.guid(),

        StartAt: z.iso.datetime({
            offset: true
        }),

        EndAt: z.iso.datetime({
            local: true
        }).refine(
            value => !value.endsWith('Z'),
            'EndAt must be a local date-time'
        ),

        Schedules: z.array(
            z.object({

                ScheduleName: z.string().min(1),

                ScheduleTime: z.object({

                    Hours: z.number().int().min(0).max(23),

                    Minutes: z.number().int().min(0).max(59)
                })
            })
        ).min(1),

        RemindAfter: z.number().int().nonnegative(),

        RemindType: z.array(z.string().min(1)).min(1),

        EscAfter: z.number().int().nonnegative(),

        EscType: z.array(z.string().min(1)).min(1)
    })
});

// ==========================================
// Load and build Welfare Check request
// ==========================================

export function loadWelfareCheckRequest():
    CreateWelfareCheckRequest {

    const filePath = resolve(
        process.cwd(),
        'test-data/aws-lifeguard/tasks/task.settings.json'
    );

    let rawSettings: unknown;

    try {

        rawSettings = JSON.parse(
            readFileSync(filePath, 'utf8')
        );

    } catch {

        throw new Error(
            'Unable to load Task test settings'
        );
    }

    const result =
        welfareCheckSettingsSchema.safeParse(rawSettings);

    if (!result.success) {

        const invalidFields = result.error.issues.map(
            issue => issue.path.map(String).join('.')
        );

        throw new Error(
            `Invalid Task settings: ${invalidFields.join(', ')}`
        );
    }

    const actor = getTaskActorConfig();

    if (!z.guid().safeParse(actor.CreUuid).success) {

        throw new Error(
            'CP_HANG_USER_UUID must be a valid GUID'
        );
    }

    if (actor.Ten !== 'INS') {

        throw new Error(
            'Welfare Check test requires the INS tenant'
        );
    }

    return buildWelfareCheckRequest({

        ...result.data.WelfareCheck,

        ...actor
    });
}
