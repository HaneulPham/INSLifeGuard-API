export interface WelfareCheckScheduleRequest {
    ScheduleName: string;

    ScheduleTime: {
        Hours: number;
        Minutes: number;
    };
}

export interface CreateWelfareCheckRequest {
    ClientUuid: string;
    CreAt: number;
    FileUuid: string;
    Ten: string;

    Title: string;
    Style: 'Grid';
    Occurrence: 'Daily';

    StartAt: string;
    EndAt: string;

    Schedules: WelfareCheckScheduleRequest[];

    Instructions: string;
    ImpactsAdherence: boolean;
    ButtonText: string;

    Type: 'Task';
    SubType: 'WelfareCheck';
    Status: 'Active';

    Category: string;

    RemindAfter: number;
    RemindType: string[];

    EscAfter: number;
    EscType: string[];

    HasTaskOccurrences: boolean;

    CreBy: string;
    CreUuid: string;
    UpdUuid: string;
    UpdBy: string;
}

export interface WelfareCheckScheduleResponse
    extends WelfareCheckScheduleRequest {

    Uuid: string;

    ScheduleTime: {
        DayOfMonth: number | null;
        Weekday: string | null;
        Hours: number;
        Minutes: number;
        TimeOfDay: string;
        Occurrence: 'Daily';
    };

    Duration: number | null;
}

export interface CreateWelfareCheckResponse
    extends Omit<CreateWelfareCheckRequest, 'Schedules'> {

    Schedules: WelfareCheckScheduleResponse[];

    ScheduleQueues: unknown[];

    Goal: null;

    CurrentScheduleUuid: string | null;

    UpdAt: number;
}