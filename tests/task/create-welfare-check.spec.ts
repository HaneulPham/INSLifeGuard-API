
import {
    test,
    expect
} from '../../src/fixtures/api.fixture';

import {
    ensureWelfareCheckCreationAllowed
} from '../../config/env.config';

import {
    loadWelfareCheckRequest
} from '../../test-data/welfare-check.data';

import {
    validateWelfareCheckResponse
} from '../../src/schemas/task.schema';

test(
    'TC001 - Create a new Welfare Check successfully',
    async ({ taskClient }) => {

        // ==========================================
        // ARRANGE
        // ==========================================

        ensureWelfareCheckCreationAllowed();

        const payload = loadWelfareCheckRequest();

        // ==========================================
        // ACT
        // ==========================================

        const response =
            await taskClient.createWelfareCheck(payload);

        try {

            // ======================================
            // ASSERT: HTTP response
            // ======================================

            expect(response.status()).toBe(200);

            expect(
                response.headers()['content-type']
            ).toMatch(/application\/json/i);

            // ======================================
            // ASSERT: Response schema
            // ======================================

            const rawBody: unknown =
                await response.json().catch(() => {

                    throw new Error(
                        'Welfare Check response is not valid JSON'
                    );
                });

            const body =
                validateWelfareCheckResponse(rawBody);

            // ======================================
            // ASSERT: Client and file information
            // ======================================

            expect(
                body.ClientUuid === payload.ClientUuid,
                'ClientUuid must match the request'
            ).toBe(true);

            expect(
                body.FileUuid === payload.FileUuid,
                'FileUuid must match the request'
            ).toBe(true);

            expect(body.Ten).toBe(payload.Ten);

            expect(
                body.Category === payload.Category,
                'Category must match the request'
            ).toBe(true);

            // ======================================
            // ASSERT: Task information
            // ======================================

            expect(body.Title).toBe(payload.Title);

            expect(body.Type).toBe(payload.Type);

            expect(body.SubType).toBe(payload.SubType);

            expect(body.Status).toBe(payload.Status);

            expect(body.Style).toBe(payload.Style);

            expect(body.Occurrence).toBe(
                payload.Occurrence
            );

            expect(body.Instructions).toBe(
                payload.Instructions
            );

            expect(body.ButtonText).toBe(
                payload.ButtonText
            );

            expect(body.ImpactsAdherence).toBe(
                payload.ImpactsAdherence
            );

            expect(body.HasTaskOccurrences).toBe(
                payload.HasTaskOccurrences
            );

            // ======================================
            // ASSERT: Task dates
            // ======================================

            expect(
                /(?:Z|[+-]\d{2}:\d{2})$/.test(body.StartAt),
                'StartAt must contain a timezone'
            ).toBe(true);

            expect(Date.parse(body.StartAt)).toBe(
                Date.parse(payload.StartAt)
            );

            expect(body.EndAt).toBe(payload.EndAt);

            // ======================================
            // ASSERT: Schedules
            // ======================================

            expect(body.Schedules).toHaveLength(
                payload.Schedules.length
            );

            const actualSchedules = body.Schedules.map(
                schedule => JSON.stringify([
                    schedule.ScheduleName,
                    schedule.ScheduleTime.Hours,
                    schedule.ScheduleTime.Minutes
                ])
            );

            const expectedSchedules = payload.Schedules.map(
                schedule => JSON.stringify([
                    schedule.ScheduleName,
                    schedule.ScheduleTime.Hours,
                    schedule.ScheduleTime.Minutes
                ])
            );

            expect(actualSchedules.sort()).toEqual(
                expectedSchedules.sort()
            );

            const scheduleUuids = body.Schedules.map(
                schedule => schedule.Uuid
            );

            expect(
                new Set(scheduleUuids).size
            ).toBe(payload.Schedules.length);

            // ======================================
            // ASSERT: Reminder configuration
            // ======================================

            expect(body.RemindAfter).toBe(
                payload.RemindAfter
            );

            expect([...body.RemindType].sort()).toEqual(
                [...payload.RemindType].sort()
            );

            // ======================================
            // ASSERT: Escalation configuration
            // ======================================

            expect(body.EscAfter).toBe(
                payload.EscAfter
            );

            expect([...body.EscType].sort()).toEqual(
                [...payload.EscType].sort()
            );

            // ======================================
            // ASSERT: Audit information
            // ======================================

            expect(
                body.CreUuid === payload.CreUuid,
                'CreUuid must match the request'
            ).toBe(true);

            expect(
                body.CreBy === payload.CreBy,
                'CreBy must match the request'
            ).toBe(true);

            expect(
                body.UpdUuid === payload.UpdUuid,
                'UpdUuid must match the request'
            ).toBe(true);

            expect(
                body.UpdBy === payload.UpdBy,
                'UpdBy must match the request'
            ).toBe(true);

            expect(body.CreAt).toBeGreaterThan(0);

            expect(body.UpdAt).toBeGreaterThanOrEqual(
                body.CreAt
            );

        } finally {

            // Release HTTP response data from memory.
            // Do not delete the created Welfare Check.

            await response.dispose();
        }
    }
);
