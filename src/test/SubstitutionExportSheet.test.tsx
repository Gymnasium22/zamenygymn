import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RoomChangeExportSheet, SubstitutionExportSheet } from '../components/SubstitutionExportSheet';

vi.mock('../context/DataContext', () => ({
    useStaticData: () => ({ settings: { schoolName: 'Гимназия' } })
}));

afterEach(cleanup);

const lesson = {
    id: 'lesson',
    classId: 'class',
    subjectId: 'subject',
    teacherId: 'original',
    roomId: 'r205',
    day: 'Пн',
    period: 1,
    shift: '1 смена'
};
const substitutions = [
    {
        id: 'teacher-sub',
        date: '2026-11-25',
        scheduleItemId: lesson.id,
        originalTeacherId: 'original',
        replacementTeacherId: 'replacement',
        type: 'teacher' as const
    },
    {
        id: 'room-sub',
        date: '2026-11-25',
        scheduleItemId: lesson.id,
        originalTeacherId: 'original',
        replacementTeacherId: 'original',
        originalRoomId: 'r205',
        replacementRoomId: 'r101',
        type: 'room' as const,
        roomChangeScope: 'quarantine' as const
    }
];
const props = {
    exportDate: '2026-11-25',
    shift: '1 смена',
    substitutions,
    getScheduleItemById: (id: string) => (id === lesson.id ? lesson : undefined),
    classesById: new Map([['class', { id: 'class', name: '7В', shift: '1 смена' }]]),
    subjectsById: new Map([['subject', { id: 'subject', name: 'Математика' }]]),
    teachersById: new Map([
        ['original', { id: 'original', name: 'Исходный учитель', subjectIds: [], unavailableDates: [], shifts: ['1 смена'] }],
        ['replacement', { id: 'replacement', name: 'Заменяющий учитель', subjectIds: [], unavailableDates: [], shifts: ['1 смена'] }]
    ]),
    roomsById: new Map([
        ['r205', { id: 'r205', name: '205', type: 'обычный' }],
        ['r101', { id: 'r101', name: '101', type: 'обычный' }]
    ])
};

describe('экспорт сочетания замены учителя и карантина', () => {
    it('не показывает смену кабинета как объединение', () => {
        render(<SubstitutionExportSheet {...props} />);

        expect(screen.queryByText(/ОБЪЕДИНЕНИЕ/)).not.toBeInTheDocument();
        expect(screen.getByText('Заменяющий учитель')).toBeInTheDocument();
    });

    it('озаглавливает общий лист только со сменами кабинетов как замену кабинетов', () => {
        render(<SubstitutionExportSheet {...props} substitutions={[props.substitutions[1]]} />);

        expect(screen.getByRole('heading', { name: 'Замена кабинетов' })).toBeInTheDocument();
        expect(screen.queryByRole('heading', { name: 'Замена Учителей' })).not.toBeInTheDocument();
    });

    it('показывает заменяющего учителя в отдельном листе кабинетов', () => {
        render(<RoomChangeExportSheet {...props} />);

        expect(screen.getByText('Заменяющий учитель')).toBeInTheDocument();
        expect(screen.queryByText('Исходный учитель')).not.toBeInTheDocument();
    });

    it('добавляет вытесненного учителя в компактный блок связанных переселений', () => {
        const evictedLesson = { ...lesson, id: 'evicted', period: 2 };
        render(
            <RoomChangeExportSheet
                {...props}
                substitutions={[
                    ...props.substitutions,
                    {
                        id: 'evicted-room',
                        date: '2026-11-25',
                        scheduleItemId: evictedLesson.id,
                        originalTeacherId: 'original',
                        replacementTeacherId: 'original',
                        originalRoomId: 'r101',
                        replacementRoomId: 'r205',
                        type: 'room',
                        roomChangeScope: 'quarantine'
                    }
                ]}
                getScheduleItemById={(id) =>
                    id === lesson.id ? lesson : id === evictedLesson.id ? evictedLesson : undefined
                }
            />
        );

        expect(screen.getByText('Связанные переселения из-за карантина')).toBeInTheDocument();
        expect(screen.getByText('2 урок · 7В · Исходный учитель')).toBeInTheDocument();
        expect(screen.getByText('101 → 205')).toBeInTheDocument();
    });
});
