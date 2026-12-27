import { randomUUID } from 'node:crypto';

import type {
    CreateWelfareCheckRequest
} from '../src/models/task.model';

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