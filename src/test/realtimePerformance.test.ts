import { describe, expect, it, vi } from 'vitest';
import { createCoalescedLoader, getChangedScheduleRows } from '../services/dbSupabase';

describe('createCoalescedLoader', () => {
    it('объединяет серию realtime-событий в одну загрузку', async () => {
        vi.useFakeTimers();
        const load = vi.fn().mockResolvedValue(undefined);
        const loader = createCoalescedLoader(load, 500);

        loader.request();
        await vi.advanceTimersByTimeAsync(200);
        loader.request();
        await vi.advanceTimersByTimeAsync(499);
        expect(load).not.toHaveBeenCalled();

        await vi.advanceTimersByTimeAsync(1);
        expect(load).toHaveBeenCalledTimes(1);
        loader.dispose();
        vi.useRealTimers();
    });

    it('не запускает параллельные загрузки и повторяет одну после активной', async () => {
        vi.useFakeTimers();
        let finish!: () => void;
        const load = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
        const loader = createCoalescedLoader(load, 500);

        loader.request(true);
        await vi.advanceTimersByTimeAsync(0);
        loader.request();
        loader.request();
        expect(load).toHaveBeenCalledTimes(1);

        finish();
        await vi.advanceTimersByTimeAsync(500);
        expect(load).toHaveBeenCalledTimes(2);
        loader.dispose();
        vi.useRealTimers();
    });
});

describe('getChangedScheduleRows', () => {
    const existing = {
        id: 'lesson-1',
        organization_id: 'org-1',
        semester: 1,
        day: 'Пн',
        period: 1,
        shift: '1',
        class_id: 'class-1',
        subject_id: 'subject-1',
        teacher_id: 'teacher-1',
        room_id: null,
        direction: null,
        academic_year: 2026,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z'
    };

    it('не перезаписывает неизменённые строки независимо от updated_at', () => {
        expect(getChangedScheduleRows([{ ...existing, updated_at: '2026-12-09T00:00:00Z' }], [existing])).toEqual([]);
    });

    it('отправляет новые и действительно изменённые уроки', () => {
        const changed = { ...existing, id: 'lesson-2', period: 2 };
        expect(getChangedScheduleRows([existing, changed], [existing])).toEqual([changed]);
    });
});
