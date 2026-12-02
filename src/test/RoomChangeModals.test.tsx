import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ClassQuarantineModal, FreeRoomDayModal } from '../components/Substitutions/RoomChangeModals';

afterEach(cleanup);

const lesson = (id: string, classId: string, period: number, roomId: string) => ({
    id,
    classId,
    subjectId: 'math',
    teacherId: `teacher-${classId}`,
    roomId,
    day: 'Пн',
    period,
    shift: '1 смена'
});

const data = {
    rooms: [
        { id: 'r101', name: '101', type: 'обычный', floor: 1, capacity: 30 },
        { id: 'r205', name: '205', type: 'обычный', floor: 2 },
        { id: 'r301', name: '301', type: 'обычный', floor: 3 }
    ],
    classes: [
        { id: 'c7v', name: '7В', shift: '1 смена', studentsCount: 25 },
        { id: 'c5a', name: '5А', shift: '1 смена', studentsCount: 20 }
    ],
    teachers: [],
    subjects: [],
    schedule: [
        lesson('class', 'c7v', 1, 'r205'),
        lesson('evicted', 'c5a', 2, 'r101'),
        lesson('staying', 'c5a', 2, 'r205')
    ],
    substitutions: []
};

describe('FreeRoomDayModal', () => {
    it('обнаруживает один кабинет, вручную назначенный двум урокам одного слота', () => {
        render(
            <FreeRoomDayModal
                date="2026-11-25"
                dayName="Пн"
                vacation={false}
                data={{
                    ...data,
                    schedule: [lesson('first', 'c7v', 1, 'r101'), lesson('second', 'c5a', 1, 'r101')]
                }}
                onClose={vi.fn()}
                onApply={vi.fn()}
            />
        );

        fireEvent.change(screen.getByLabelText('Кабинет'), { target: { value: 'r101' } });
        const roomSelects = screen.getAllByLabelText('Кабинет для урока 1');
        fireEvent.change(roomSelects[0], { target: { value: 'r205' } });
        fireEvent.change(roomSelects[1], { target: { value: 'r205' } });

        expect(screen.getAllByText('конфликт')).toHaveLength(2);
    });
});

describe('ClassQuarantineModal', () => {
    it('позволяет вручную выбрать другой свободный кабинет, если кабинеты класса заняты', () => {
        const onApply = vi.fn();
        render(
            <ClassQuarantineModal
                date="2026-11-25"
                dayName="Пн"
                vacation={false}
                data={data}
                onClose={vi.fn()}
                onApply={onApply}
            />
        );

        fireEvent.change(screen.getByLabelText('Класс на карантине'), { target: { value: 'c7v' } });
        fireEvent.change(screen.getByLabelText('Кабинет на весь день'), { target: { value: 'r101' } });

        const apply = screen.getByRole('button', { name: 'Применить' });
        expect(apply).toBeDisabled();
        expect(screen.getByText(/Нельзя применить неполный план/)).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText('Кабинет для 5А, урок 2'), { target: { value: 'r301' } });
        expect(apply).toBeEnabled();
        fireEvent.click(apply);

        expect(onApply).toHaveBeenCalledWith(expect.objectContaining({
            rows: expect.arrayContaining([
                expect.objectContaining({ kind: 'evicted', roomId: 'r301', source: 'manual', conflict: false })
            ])
        }));
    });

    it('не теряет параллельные уроки класса и требует развести их по кабинетам', () => {
        const onApply = vi.fn();
        render(
            <ClassQuarantineModal
                date="2026-11-25"
                dayName="Пн"
                vacation={false}
                data={{
                    ...data,
                    schedule: [lesson('class-a', 'c7v', 4, 'r205'), lesson('class-b', 'c7v', 4, 'r301')]
                }}
                onClose={vi.fn()}
                onApply={onApply}
            />
        );

        fireEvent.change(screen.getByLabelText('Класс на карантине'), { target: { value: 'c7v' } });
        fireEvent.change(screen.getByLabelText('Кабинет на весь день'), { target: { value: 'r101' } });

        const apply = screen.getByRole('button', { name: 'Применить' });
        expect(apply).toBeDisabled();
        expect(screen.getAllByText('Кабинет занят в итоговом плане — выберите другой.')).toHaveLength(2);

        fireEvent.change(screen.getAllByLabelText('Кабинет для 7В, урок 4')[1], { target: { value: 'r205' } });
        expect(apply).toBeEnabled();
        fireEvent.click(apply);

        const payload = onApply.mock.calls[0][0];
        expect(payload.rows).toHaveLength(2);
        expect(payload.rows.map((row: { roomId: string }) => row.roomId).sort()).toEqual(['r101', 'r205']);
    });

    it('разрешает общий кабинет подгруппам и назначает одного учителя на обе записи', () => {
        const onApply = vi.fn();
        const first = { ...lesson('class-a', 'c7v', 4, 'r205'), teacherId: 't1' };
        const second = { ...lesson('class-b', 'c7v', 4, 'r301'), teacherId: 't2' };
        render(
            <ClassQuarantineModal
                date="2026-11-25"
                dayName="Пн"
                vacation={false}
                data={{
                    ...data,
                    teachers: [
                        { id: 't1', name: 'Первый учитель', subjectIds: ['math'], unavailableDates: [], shifts: ['1 смена'] },
                        { id: 't2', name: 'Второй учитель', subjectIds: ['math'], unavailableDates: [], shifts: ['1 смена'] }
                    ],
                    schedule: [first, second]
                }}
                onClose={vi.fn()}
                onApply={onApply}
            />
        );

        fireEvent.change(screen.getByLabelText('Класс на карантине'), { target: { value: 'c7v' } });
        fireEvent.change(screen.getByLabelText('Кабинет на весь день'), { target: { value: 'r101' } });
        const apply = screen.getByRole('button', { name: 'Применить' });
        expect(apply).toBeDisabled();

        fireEvent.click(screen.getByRole('checkbox', { name: 'Разрешить подгруппам этого класса общий кабинет' }));
        expect(apply).toBeEnabled();
        expect(screen.queryByText('Кабинет занят в итоговом плане — выберите другой.')).not.toBeInTheDocument();

        fireEvent.change(screen.getByLabelText('Учитель для объединённых подгрупп, урок 4'), { target: { value: 't2' } });
        fireEvent.click(apply);

        const payload = onApply.mock.calls[0][0];
        expect(payload.rows.map((row: { roomId: string }) => row.roomId)).toEqual(['r101', 'r101']);
        expect(payload.teacherAssignments).toEqual([
            { lesson: first, replacementTeacherId: 't2' },
            { lesson: second, replacementTeacherId: 't2' }
        ]);
    });
});
