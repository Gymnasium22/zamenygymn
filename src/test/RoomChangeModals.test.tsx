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
    it('не разрешает применить карантин или выбрать посторонний кабинет, если кабинеты класса заняты', () => {
        render(
            <ClassQuarantineModal
                date="2026-11-25"
                dayName="Пн"
                vacation={false}
                data={data}
                onClose={vi.fn()}
                onApply={vi.fn()}
            />
        );

        fireEvent.change(screen.getByLabelText('Класс на карантине'), { target: { value: 'c7v' } });
        fireEvent.change(screen.getByLabelText('Кабинет на весь день'), { target: { value: 'r101' } });

        const apply = screen.getByRole('button', { name: 'Применить' });
        expect(apply).toBeDisabled();
        expect(screen.getByText(/Нельзя применить неполный план/)).toBeInTheDocument();
        expect(screen.queryByLabelText('Кабинет для урока 2')).not.toBeInTheDocument();
        expect(screen.getByText('свободных кабинетов класса нет')).toBeInTheDocument();
    });
});
