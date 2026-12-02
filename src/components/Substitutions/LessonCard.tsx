import React from 'react';
import { Icon } from '../Icons';
import { ScheduleItem, Substitution, SubstitutionParams, Teacher, Subject, ClassEntity, Room, Shift } from '../../types';
import { effectiveRoomId, isRoomSubstitution, roomLabel } from '../../utils/roomSubstitution';

interface LessonCardProps {
    lesson: ScheduleItem;
    isResolved: boolean;
    substitutions: Substitution[];
    selectedDate: string;
    teachers: Teacher[];
    subjects: Subject[];
    classes: ClassEntity[];
    rooms: Room[];
    isCompactMode: boolean;
    draggedTeacherId: string | null;
    dragOverLessonId: string | null;
    onDragOver: (e: React.DragEvent, id: string) => void;
    onDragLeave: () => void;
    onDrop: (e: React.DragEvent, lesson: ScheduleItem) => void;
    onEdit: (lesson: ScheduleItem, sub: Substitution) => void;
    onAssign: (params: SubstitutionParams) => void;
    onRemove: (id: string) => void;
    onChangeRoom: (lesson: ScheduleItem) => void;
    onRemoveRoom: (lessonId: string) => void;
    onTelegramClick: (params: TelegramClickParams) => void;
}

interface TelegramClickParams {
    teacherId: string;
    lessonId: string;
    roomName: string;
    className: string;
    subjectName: string;
    period: number;
    roomChanged: boolean;
}

export const LessonCard: React.FC<LessonCardProps> = ({
    lesson: l,
    isResolved,
    substitutions,
    selectedDate,
    teachers,
    subjects,
    classes,
    rooms,
    isCompactMode,
    draggedTeacherId,
    dragOverLessonId,
    onDragOver,
    onDragLeave,
    onDrop,
    onEdit,
    onAssign,
    onRemove,
    onChangeRoom,
    onRemoveRoom,
    onTelegramClick
}) => {
    const subs = substitutions.filter((s) => s.scheduleItemId === l.id && s.date === selectedDate);
    const roomSub = subs.find(isRoomSubstitution) || null;
    const teacherSubs = subs.filter((s) => !isRoomSubstitution(s));
    const displaySubs = teacherSubs.length > 0 ? teacherSubs : subs;
    const hasSubs = displaySubs.length > 0;
    const firstSub = hasSubs ? displaySubs[0] : null;

    const rep =
        firstSub && !['conducted', 'cancelled'].includes(firstSub.replacementTeacherId)
            ? teachers.find((t) => t.id === firstSub.replacementTeacherId)
            : null;

    // Объединение с классом, разбитым на подгруппы, даёт по строке замены на каждую подгруппу
    // (разные учителя при одном и том же уроке) — показываем всех заменяющих.
    const repEntries = displaySubs
        .filter((s) => s.replacementTeacherId && !['conducted', 'cancelled'].includes(s.replacementTeacherId))
        .map((s) => ({ sub: s, teacher: teachers.find((t) => t.id === s.replacementTeacherId) }))
        .filter((e): e is { sub: Substitution; teacher: Teacher } => Boolean(e.teacher));
    const uniqueReps = repEntries.filter(
        (e, idx) => repEntries.findIndex((o) => o.teacher.id === e.teacher.id) === idx
    );
    const isMergedGroup = uniqueReps.length > 1 || Boolean(firstSub?.isMerger);
    const repName = uniqueReps.length > 0 ? uniqueReps.map((e) => e.teacher.name).join(', ') : rep?.name;
    const orig = teachers.find((t) => t.id === l.teacherId);
    const subj = subjects.find((s) => s.id === l.subjectId);
    const cls = classes.find((c) => c.id === l.classId);

    const originalRoomName = rooms.find((r) => r.id === l.roomId)?.name || l.roomId || '—';

    // Кабинеты берём по каждой строке замены отдельно: при объединении с классом на подгруппах
    // подгруппы сидят в разных кабинетах, и на карточке должны быть видны все кабинеты замены.
    const roomNameOf = (id?: string | null) => (id ? rooms.find((r) => r.id === id)?.name || id : null);
    const roomEntries = (roomSub ? [roomSub] : displaySubs)
        .map((s) => ({ sub: s, name: roomSub && !roomSub.replacementRoomId ? 'без кабинета' : roomNameOf(s.replacementRoomId) }))
        .filter((e): e is { sub: Substitution; name: string } => Boolean(e.name));
    const uniqueRoomNames = roomEntries
        .map((e) => e.name)
        .filter((name, idx, arr) => arr.indexOf(name) === idx);

    const replacementRoomName = uniqueRoomNames.length > 0 ? uniqueRoomNames.join(', ') : null;
    const isRoomChanged = Boolean(roomSub) || (uniqueRoomNames.length > 0 && uniqueRoomNames.some((name) => name !== originalRoomName));
    const roomArrow = roomSub
        ? `${roomLabel(rooms, roomSub.originalRoomId || l.roomId)} → ${roomLabel(rooms, roomSub.replacementRoomId)}`
        : null;

    const isCancelled = firstSub?.replacementTeacherId === 'cancelled';
    const isConducted = firstSub?.replacementTeacherId === 'conducted';
    const comment = firstSub?.comment;

    // У каждого заменяющего свой кабинет (у подгрупп он может отличаться).
    const telegramRoomFor = (sub: Substitution | null | undefined) => {
        const effectiveId = roomSub ? effectiveRoomId(l, subs) : sub?.replacementRoomId;
        const own = effectiveId === null ? 'без кабинета' : roomNameOf(effectiveId);
        if (!own) return originalRoomName;
        return own !== originalRoomName ? `${originalRoomName} -> ${own}` : own;
    };
    const telegramRoomChangedFor = (sub: Substitution | null | undefined) => {
        const effectiveId = roomSub ? effectiveRoomId(l, subs) : sub?.replacementRoomId;
        const own = effectiveId === null ? 'без кабинета' : roomNameOf(effectiveId);
        return Boolean(own && own !== originalRoomName);
    };

    if (isCompactMode) {
        return (
            <div
                onDragOver={(e) => onDragOver(e, l.id)}
                onDragLeave={onDragLeave}
                onDrop={(e) => onDrop(e, l)}
                className={`subs-compact relative flex items-center gap-3 p-2 rounded-lg border transition-all 
                    ${dragOverLessonId === l.id ? 'ring-2 ring-indigo-500 bg-indigo-50 border-indigo-500 z-10' : 'bg-white dark:bg-dark-800 border-slate-100 dark:border-slate-700'} 
                    ${draggedTeacherId && !isResolved && dragOverLessonId !== l.id ? 'border-dashed border-indigo-300' : ''} overflow-hidden`}
            >
                {draggedTeacherId && !isResolved && dragOverLessonId !== l.id && (
                    <div className="absolute inset-0 bg-indigo-50/10 pointer-events-none" />
                )}

                <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${isResolved ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}
                >
                    {l.period}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="subs-class font-bold text-slate-800 dark:text-slate-200 text-sm truncate">
                            {cls?.name}
                        </span>
                        <span className="text-xs text-slate-400 truncate">{subj?.name}</span>
                    </div>
                    <div className="subs-card-teachers flex items-center gap-2 text-xs min-w-0">
                        <span className={`subs-card-teacher min-w-0 font-medium ${isResolved ? 'text-slate-400 line-through' : 'text-red-500'}`}>
                            {orig?.name}
                        </span>
                        {isResolved && <Icon name="ArrowRight" size={10} className="subs-card-teacher-arrow text-slate-300 shrink-0" />}
                        {isResolved && (
                            <span
                                className={`subs-card-teacher min-w-0 font-bold ${isCancelled ? 'text-red-600' : isConducted ? 'text-blue-600' : 'text-emerald-600'}`}
                            >
                                {isCancelled ? 'СНЯТ' : isConducted ? 'ПРОВЕДЕН' : repName}
                            </span>
                        )}
                    </div>
                    {comment && <div className="text-[10px] text-slate-500 italic mt-0.5 line-clamp-2">{comment}</div>}
                </div>

                <div className="flex items-center gap-2">
                    {roomArrow ? (
                        <div
                            className="flex items-center gap-1 text-xs bg-indigo-50 dark:bg-indigo-900/30 px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-800"
                            title={roomSub?.roomChangeReason || undefined}
                        >
                            <span className="text-slate-400 line-through">{roomLabel(rooms, roomSub?.originalRoomId || l.roomId)}</span>
                            <Icon name="ArrowRight" size={10} className="text-indigo-400" />
                            <span className="font-bold text-indigo-700 dark:text-indigo-300">{roomLabel(rooms, roomSub?.replacementRoomId)}</span>
                            {roomSub?.roomConflict && (
                                <Icon
                                    name="AlertTriangle"
                                    size={12}
                                    className="text-rose-600 shrink-0"
                                    title={`Конфликт кабинета${roomSub.roomChangeReason ? `: ${roomSub.roomChangeReason}` : ''}`}
                                />
                            )}
                        </div>
                    ) : isRoomChanged ? (
                        <div className="flex items-center gap-1 text-xs bg-indigo-50 dark:bg-indigo-900/30 px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-800">
                            <span className="text-slate-400 line-through">{originalRoomName}</span>
                            <Icon name="ArrowRight" size={10} className="text-indigo-400" />
                            <span className="font-bold text-indigo-700 dark:text-indigo-300">{replacementRoomName}</span>
                        </div>
                    ) : (
                        <div className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-bold text-slate-500">
                            {replacementRoomName && !isRoomChanged ? replacementRoomName : originalRoomName}
                        </div>
                    )}

                    {!isResolved ? (
                        <>
                        <button
                            onClick={() =>
                                onAssign({
                                    scheduleItemId: l.id,
                                    subjectId: l.subjectId,
                                    period: l.period,
                                    shift: l.shift,
                                    classId: l.classId,
                                    teacherId: l.teacherId,
                                    roomId: l.roomId,
                                    day: l.day
                                })
                            }
                            className="subs-lesson-assign min-h-[40px] min-w-[40px] p-2 sm:p-1.5 bg-indigo-100 text-indigo-600 rounded-lg hover:bg-indigo-200"
                        >
                            <Icon name="Edit" size={14} />
                        </button>
                        <button type="button" onClick={() => onChangeRoom(l)} className="min-h-[40px] min-w-[40px] p-2 text-indigo-600" title="Изменить кабинет">
                            <Icon name="DoorOpen" size={14} />
                        </button>
                        </>
                    ) : (
                        <div className="flex gap-1 items-center">
                            {!isCancelled &&
                                !isConducted &&
                                (uniqueReps.length > 0 ? uniqueReps : rep ? [{ sub: firstSub!, teacher: rep }] : [])
                                    .filter((e) => e.teacher.telegramChatId)
                                    .map((e) => (
                                        <button
                                            key={e.teacher.id}
                                            type="button"
                                            onClick={() => {
                                                onTelegramClick({
                                                    teacherId: e.teacher.id,
                                                    lessonId: l.id,
                                                    roomName: telegramRoomFor(e.sub),
                                                    className: cls?.name || '?',
                                                    subjectName: subj?.name || '?',
                                                    period: l.period,
                                                    roomChanged: telegramRoomChangedFor(e.sub)
                                                });
                                            }}
                                            className="min-h-[36px] min-w-[36px] p-1.5 bg-blue-50 text-blue-600 rounded-lg"
                                            title={`Отправить в Telegram: ${e.teacher.name}`}
                                            aria-label={`Отправить в Telegram: ${e.teacher.name}`}
                                        >
                                            <Icon name="Send" size={14} />
                                        </button>
                                    ))}
                            {firstSub && (
                                <button
                                    onClick={() => onEdit(l, firstSub)}
                                    className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100"
                                >
                                    <Icon name="Edit" size={14} />
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => onChangeRoom(l)}
                                className="p-1.5 text-indigo-500 rounded-lg hover:bg-indigo-50"
                                title="Изменить кабинет"
                            >
                                <Icon name="DoorOpen" size={14} />
                            </button>
                            {roomSub && teacherSubs.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => onRemoveRoom(l.id)}
                                    className="p-1.5 text-rose-400 rounded-lg"
                                    title="Снять смену кабинета"
                                >
                                    <Icon name="X" size={14} />
                                </button>
                            )}
                            <button
                                onClick={() => onRemove(l.id)}
                                className="p-1.5 text-slate-300 hover:text-red-500 rounded-lg hover:bg-red-50"
                            >
                                <Icon name="X" size={14} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div
            onDragOver={(e) => onDragOver(e, l.id)}
            onDragLeave={onDragLeave}
            onDrop={(e) => onDrop(e, l)}
            className={`relative p-5 rounded-2xl border transition-all overflow-hidden
                ${dragOverLessonId === l.id ? 'ring-2 ring-indigo-500 bg-indigo-50 border-indigo-500 z-10 scale-[1.02] shadow-md' : 'bg-white dark:bg-dark-800 border-slate-100 dark:border-slate-700 shadow-sm'} 
                ${draggedTeacherId && !isResolved && dragOverLessonId !== l.id ? 'border-dashed border-indigo-300' : ''}`}
        >
            {draggedTeacherId && !isResolved && dragOverLessonId !== l.id && (
                <div className="absolute inset-0 bg-indigo-50/10 pointer-events-none z-10" />
            )}

            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-4">
                    <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl ${isResolved ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}
                    >
                        {l.period}
                    </div>
                    <div>
                        <div className="font-bold text-slate-800 dark:text-slate-200 text-lg">{cls?.name}</div>
                        <div className="text-sm text-slate-500">{subj?.name}</div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-xs font-bold text-slate-400 uppercase">
                        {l.shift === Shift.First ? '1 смена' : '2 смена'}
                    </div>
                    <div className="mt-1">
                        {roomArrow ? (
                            <div
                                className="flex items-center justify-end gap-1.5 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded border border-indigo-100 dark:border-indigo-800"
                                title={roomSub?.roomChangeReason || undefined}
                            >
                                <span className="text-xs font-mono text-slate-400 line-through">
                                    {roomLabel(rooms, roomSub?.originalRoomId || l.roomId)}
                                </span>
                                <Icon name="ArrowRight" size={10} className="text-indigo-400" />
                                <span className="text-xs font-mono font-black text-indigo-700 dark:text-indigo-300">
                                    {roomLabel(rooms, roomSub?.replacementRoomId)}
                                </span>
                                {roomSub?.roomConflict && (
                                    <Icon
                                        name="AlertTriangle"
                                        size={14}
                                        className="text-rose-600 shrink-0"
                                        title={`Конфликт кабинета${roomSub.roomChangeReason ? `: ${roomSub.roomChangeReason}` : ''}`}
                                    />
                                )}
                            </div>
                        ) : isRoomChanged ? (
                            <div className="flex items-center justify-end gap-1.5 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded border border-indigo-100 dark:border-indigo-800">
                                <span className="text-xs font-mono text-slate-400 line-through">
                                    {originalRoomName}
                                </span>
                                <Icon name="ArrowRight" size={10} className="text-indigo-400" />
                                <span className="text-xs font-mono font-black text-indigo-700 dark:text-indigo-300">
                                    {replacementRoomName}
                                </span>
                            </div>
                        ) : (
                            <div className="text-xs font-mono bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded inline-block font-bold">
                                {replacementRoomName && !isRoomChanged ? replacementRoomName : originalRoomName}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="subs-card-foot flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                <div className={`subs-card-teacher min-w-0 text-base font-medium ${isResolved ? 'text-slate-400 line-through' : 'text-red-500'}`}>
                    {orig?.name}
                </div>
                {!isResolved ? (
                    <div className="flex items-center gap-2">
                    <button
                        onClick={() =>
                            onAssign({
                                scheduleItemId: l.id,
                                subjectId: l.subjectId,
                                period: l.period,
                                shift: l.shift,
                                classId: l.classId,
                                teacherId: l.teacherId,
                                roomId: l.roomId,
                                day: l.day
                            })
                        }
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition"
                    >
                        Заменить
                    </button>
                    <button
                        type="button"
                        onClick={() => onChangeRoom(l)}
                        className="subs-room-btn px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold"
                    >
                        Изменить кабинет
                    </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-3 justify-end">
                        {isCancelled ? (
                            <span className="text-red-600 font-black text-sm uppercase">УРОК СНЯТ</span>
                        ) : isConducted ? (
                            <span className="text-blue-600 font-bold text-sm">ПРОВЕДЕН</span>
                        ) : (
                            <div className="flex flex-col items-end">
                                <span className="subs-rep-name text-emerald-600 font-bold text-base">{repName || 'Замена'}</span>
                                {isMergedGroup && (
                                    <span className="text-[10px] text-purple-500 font-bold">ОБЪЕДИНЕНИЕ</span>
                                )}
                            </div>
                        )}

                        {comment && (
                            <span className="text-[11px] text-slate-500 italic mt-1 max-w-xs text-right">
                                {comment}
                            </span>
                        )}

                        {!isCancelled &&
                            !isConducted &&
                            (uniqueReps.length > 0 ? uniqueReps : rep ? [{ sub: firstSub!, teacher: rep }] : [])
                                .filter((e) => e.teacher.telegramChatId)
                                .map((e) => (
                                    <button
                                        key={e.teacher.id}
                                        onClick={() => {
                                            onTelegramClick({
                                                teacherId: e.teacher.id,
                                                lessonId: l.id,
                                                roomName: telegramRoomFor(e.sub),
                                                className: cls?.name || '?',
                                                subjectName: subj?.name || '?',
                                                period: l.period,
                                                roomChanged: telegramRoomChangedFor(e.sub)
                                            });
                                        }}
                                        className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                                        title={`Отправить в Telegram: ${e.teacher.name}`}
                                        aria-label={`Отправить в Telegram: ${e.teacher.name}`}
                                    >
                                        <Icon name="Send" size={16} />
                                    </button>
                                ))}

                        {firstSub && (
                            <button
                                onClick={() => onEdit(l, firstSub)}
                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Редактировать замену"
                            >
                                <Icon name="Edit" size={18} />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => onChangeRoom(l)}
                            className="subs-room-btn px-3 py-2 text-indigo-700 bg-indigo-50 rounded-lg text-sm font-bold"
                        >
                            Изменить кабинет
                        </button>
                        {roomSub && (
                            <button
                                type="button"
                                onClick={() => onRemoveRoom(l.id)}
                                className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                                title="Снять смену кабинета"
                            >
                                <Icon name="X" size={18} />
                            </button>
                        )}
                        <button
                            onClick={() => onRemove(l.id)}
                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title={teacherSubs.length > 0 ? 'Снять замену учителя' : 'Снять замену'}
                        >
                            <Icon name="X" size={18} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
