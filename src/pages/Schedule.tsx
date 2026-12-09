import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { LRUCache } from 'lru-cache';
import { useStaticData, useScheduleData } from '../context/DataContext';
import { Icon } from '../components/Icons';
import { Modal, ContextMenu, useToast } from '../components/UI';
import { Shift, DayOfWeek, DAYS, SHIFT_PERIODS, ScheduleItem } from '../types';
import { formatDateEuropean, generateId } from '../utils/helpers';
import useMedia from 'use-media';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { appendLessonHistory, formatHistoryTime, getLessonHistory } from '../utils/lessonHistory';
import { offerUndo } from '../components/CloudSaveStatus';

interface SchedulePageProps {
    readOnly?: boolean;
    semester?: 1 | 2;
}

interface ContextMenuState {
    visible: boolean;
    x: number;
    y: number;
    item: ScheduleItem | null;
    cell: { rowId: string; colKey: string | number } | null;
}

interface CellInfo {
    rowId: string;
    colKey: string | number;
}

const MultiPick: React.FC<{
    label: string;
    options: { value: string; label: string }[];
    values: string[];
    onChange: (ids: string[]) => void;
    placeholder?: string;
}> = ({ label, options, values, onChange, placeholder }) => {
    const [q, setQ] = useState('');
    const query = q.trim().toLowerCase();
    const filtered = options.filter((o) => !query || o.label.toLowerCase().includes(query));
    const toggle = (id: string) =>
        onChange(values.includes(id) ? values.filter((x) => x !== id) : [...values, id]);
    return (
        <div className="min-w-0 flex flex-col">
            <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {label}
                </span>
                <span className="text-[11px] font-black text-indigo-600 dark:text-indigo-300">
                    {values.length || '—'}
                </span>
                <button
                    type="button"
                    className="ml-auto text-[10px] font-bold text-slate-400 hover:text-indigo-600"
                    onClick={() => onChange(filtered.map((o) => o.value))}
                >
                    все
                </button>
                {values.length > 0 && (
                    <button
                        type="button"
                        className="text-[10px] font-bold text-slate-400 hover:text-red-500"
                        onClick={() => onChange([])}
                    >
                        сброс
                    </button>
                )}
            </div>
            <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={placeholder || 'Поиск'}
                className="w-full border border-slate-200 dark:border-slate-600 px-2.5 py-1.5 rounded-lg text-xs outline-none bg-white dark:bg-slate-700 dark:text-white focus:border-indigo-500 mb-1.5"
            />
            <div className="flex flex-wrap gap-1 content-start max-h-[9.5rem] overflow-y-auto custom-scrollbar p-1 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                {filtered.map((o) => {
                    const on = values.includes(o.value);
                    return (
                        <button
                            key={o.value}
                            type="button"
                            onClick={() => toggle(o.value)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-semibold leading-tight max-w-full truncate ${
                                on
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-200 border border-slate-200 dark:border-slate-600'
                            }`}
                            title={o.label}
                        >
                            {o.label}
                        </button>
                    );
                })}
                {filtered.length === 0 && (
                    <span className="px-2 py-1 text-[11px] text-slate-400">Ничего не найдено</span>
                )}
            </div>
        </div>
    );
};

export const SchedulePage = ({ readOnly: readOnlyProp = false, semester = 1 }: SchedulePageProps) => {
    const { subjects, teachers, classes, rooms, settings } = useStaticData();
    const readOnly = readOnlyProp || settings.isScheduleLocked;
    const { schedule1, schedule2, saveSemesterSchedule, canUndo, canRedo, undo, redo } = useScheduleData();
    const { addToast } = useToast();
    const { user, organizationId } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const activeSemester: 1 | 2 = searchParams.get('semester') === '2' ? 2 : semester;

    // Выбираем нужный массив данных в зависимости от пропса semester
    const schedule = activeSemester === 2 ? schedule2 : schedule1;

    // Ref для предотвращения race condition при быстрых drag-and-drop / удалениях
    const scheduleRef = useRef(schedule);
    scheduleRef.current = schedule;

    // Ref для очистки drag-and-drop таймаута
    const dragTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Вспомогательная функция для сохранения, которая знает о текущем семестре
    const saveCurrentSchedule = async (newScheduleData: ScheduleItem[]) => {
        await saveSemesterSchedule(activeSemester, newScheduleData);
    };

    const [selectedShift, setSelectedShift] = useState(Shift.First);
    const [selectedDay, setSelectedDay] = useState<DayOfWeek>(DayOfWeek.Monday);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [tempItem, setTempItem] = useState<Partial<ScheduleItem>>({});
    const [viewMode, setViewMode] = useState<'class' | 'teacher' | 'subject' | 'week'>('class');
    const [filterId, setFilterId] = useState('');
    const [filterRoom, setFilterRoom] = useState('');
    const [filterDirection, setFilterDirection] = useState('');
    const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
    const [contextMenu, setContextMenu] = useState<ContextMenuState>({
        visible: false,
        x: 0,
        y: 0,
        item: null,
        cell: null
    });
    const [clipboard, setClipboard] = useState<ScheduleItem | null>(null);
    const clipboardRef = useRef<ScheduleItem | null>(null);
    clipboardRef.current = clipboard;
    const hoverCellRef = useRef<CellInfo | null>(null);
    const lastItemRef = useRef<ScheduleItem | null>(null);
    const [repeatDays, setRepeatDays] = useState<DayOfWeek[]>([]);
    const [dayPeriods, setDayPeriods] = useState<Partial<Record<DayOfWeek, number>>>({});
    const [repeatClassIds, setRepeatClassIds] = useState<string[]>([]);
    const [repeatSubjectIds, setRepeatSubjectIds] = useState<string[]>([]);
    const [repeatTeacherIds, setRepeatTeacherIds] = useState<string[]>([]);

    const [validationWarnings, setValidationWarnings] = useState<string[]>([]);

    // Interactive Conflicts State
    const [conflictModalOpen, setConflictModalOpen] = useState(false);
    const [activeConflictDetails, setActiveConflictDetails] = useState<{
        item: ScheduleItem;
        conflicts: Array<{ type: string; description: string }>;
    } | null>(null);

    const [draggedItem, setDraggedItem] = useState<ScheduleItem | null>(null);
    const [dragOverCell, setDragOverCell] = useState<string | null>(null);

    const isMobile = useMedia({ maxWidth: 1023 });
    const [mobileListView, setMobileListView] = useState(true);
    const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

    // --- Mobile Swipe Navigation for Days ---
    const swipeAreaRef = useRef<HTMLDivElement>(null);
    const touchStartX = useRef<number | null>(null);
    const touchStartY = useRef<number | null>(null);
    const [swipeHint, setSwipeHint] = useState<'left' | 'right' | null>(null);

    const goToNextDay = useCallback(() => {
        const currentIndex = DAYS.indexOf(selectedDay);
        if (currentIndex < DAYS.length - 1) {
            setSelectedDay(DAYS[currentIndex + 1]);
            if (navigator.vibrate) navigator.vibrate(10);
        }
    }, [selectedDay]);

    const goToPrevDay = useCallback(() => {
        const currentIndex = DAYS.indexOf(selectedDay);
        if (currentIndex > 0) {
            setSelectedDay(DAYS[currentIndex - 1]);
            if (navigator.vibrate) navigator.vibrate(10);
        }
    }, [selectedDay]);

    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
    }, []);

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        if (touchStartX.current === null || touchStartY.current === null) return;
        const dx = e.touches[0].clientX - touchStartX.current;
        const dy = e.touches[0].clientY - touchStartY.current;
        // Only horizontal swipes
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) {
            setSwipeHint(dx > 0 ? 'right' : 'left');
        }
    }, []);

    const handleTouchEnd = useCallback((e: React.TouchEvent) => {
        setSwipeHint(null);
        if (touchStartX.current === null || touchStartY.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        const dy = e.changedTouches[0].clientY - touchStartY.current;
        // Threshold: 60px horizontal, less vertical
        if (Math.abs(dx) > 60 && Math.abs(dy) < 100) {
            if (dx > 0) {
                goToPrevDay();
            } else {
                goToNextDay();
            }
        }
        touchStartX.current = null;
        touchStartY.current = null;
    }, [goToNextDay, goToPrevDay]);

    const [isMassOperationsModalOpen, setIsMassOperationsModalOpen] = useState(false);
    const [massOpConfirm, setMassOpConfirm] = useState({ isOpen: false, type: '', day: '', classId: '' });

    // Conflict save confirmation modal
    const [saveConflictModalOpen, setSaveConflictModalOpen] = useState(false);
    const [saveConflictMessage, setSaveConflictMessage] = useState('');

    // State for Mass Ops Modal Selections
    const [massOpSelectedDay, setMassOpSelectedDay] = useState<string>(DayOfWeek.Monday);
    const [massOpSelectedClass, setMassOpSelectedClass] = useState<string>('');

    // --- NEW: URL Params Handling ---
    useEffect(() => {
        const view = searchParams.get('view');
        const id = searchParams.get('id');
        const day = searchParams.get('day');
        const shift = searchParams.get('shift');

        if (view && ['class', 'teacher', 'subject', 'week'].includes(view)) {
            setViewMode(view as typeof viewMode);
            if (id) setFilterId(id);
            if (day && DAYS.includes(day as DayOfWeek)) {
                setSelectedDay(day as DayOfWeek);
            }
            if (shift) {
                if (shift === '1') setSelectedShift(Shift.First);
                if (shift === '2') setSelectedShift(Shift.Second);
            }
        }
    }, [searchParams]);
    // --------------------------------

    const currentPeriods = SHIFT_PERIODS[selectedShift];

    const rows = useMemo(() => {
        if (viewMode === 'week')
            return SHIFT_PERIODS[selectedShift].map((p) => ({ id: p.toString(), name: `${p} урок` }));
        if (viewMode === 'class')
            return filterId
                ? classes.filter((c) => c.id === filterId && c.shift === selectedShift)
                : classes.filter((c) => c.shift === selectedShift);
        if (viewMode === 'teacher') return filterId ? teachers.filter((t) => t.id === filterId) : teachers;
        if (viewMode === 'subject') return filterId ? subjects.filter((s) => s.id === filterId) : subjects;
        return [];
    }, [viewMode, filterId, classes, teachers, subjects, selectedShift]);


    // --- Оптимизированные Map'ы для O(1) доступа к сущностям ---
    const subjectsById = useMemo(() => {
        const map = new Map<string, typeof subjects[0]>();
        subjects.forEach((s) => map.set(s.id, s));
        return map;
    }, [subjects]);

    const teachersById = useMemo(() => {
        const map = new Map<string, typeof teachers[0]>();
        teachers.forEach((t) => map.set(t.id, t));
        return map;
    }, [teachers]);

    const classesById = useMemo(() => {
        const map = new Map<string, typeof classes[0]>();
        classes.forEach((c) => map.set(c.id, c));
        return map;
    }, [classes]);

    const roomsById = useMemo(() => {
        const map = new Map<string, typeof rooms[0]>();
        rooms.forEach((r) => map.set(r.id, r));
        return map;
    }, [rooms]);

    // Группировка расписания по слоту для быстрого поиска конфликтов
    const scheduleSlotMap = useMemo(() => {
        const map = new Map<string, ScheduleItem[]>();
        schedule.forEach((item) => {
            const key = `${item.day}_${item.period}_${item.shift}`;
            const arr = map.get(key) || [];
            arr.push(item);
            map.set(key, arr);
        });
        return map;
    }, [schedule]);

    // Стабильный кэш через useRef (не вызывает ререндеров при мутациях)
    const scheduleItemsCache = useRef(
        new LRUCache<string, ScheduleItem[]>({ max: 500 })
    );

    // Очищаем кеш при изменении расписания или фильтров
    useEffect(() => {
        scheduleItemsCache.current.clear();
    }, [schedule, viewMode, selectedShift, selectedDay, filterId, filterRoom, filterDirection]);

    const getScheduleItems = useCallback(
        (rowId: string, colKey: string | number): ScheduleItem[] => {
            const cacheKey = `${viewMode}-${rowId}-${colKey}-${selectedShift}-${selectedDay}-${filterId}-${filterRoom}-${filterDirection}`;
            const cache = scheduleItemsCache.current;

            if (cache.has(cacheKey)) {
                return cache.get(cacheKey)!;
            }

            let items: ScheduleItem[] = [];
            if (viewMode === 'week') {
                const period = parseInt(rowId);
                if (isNaN(period)) return [];
                const day = String(colKey);
                items = schedule.filter((s) => s.shift === selectedShift && s.period === period && s.day === day);
                if (filterId) items = items.filter((s) => s.classId === filterId);
            } else {
                const period = typeof colKey === 'string' ? parseInt(colKey) : colKey;
                if (isNaN(period)) return [];
                if (viewMode === 'class')
                    items = schedule.filter(
                        (s) =>
                            s.classId === rowId &&
                            s.period === period &&
                            s.day === selectedDay &&
                            s.shift === selectedShift
                    );
                if (viewMode === 'teacher')
                    items = schedule.filter(
                        (s) =>
                            s.teacherId === rowId &&
                            s.period === period &&
                            s.day === selectedDay &&
                            s.shift === selectedShift
                    );
                if (viewMode === 'subject')
                    items = schedule.filter(
                        (s) =>
                            s.subjectId === rowId &&
                            s.period === period &&
                            s.day === selectedDay &&
                            s.shift === selectedShift
                    );
            }

            if (filterRoom) {
                items = items.filter((s) => {
                    if (!s.roomId) return false;
                    const room = roomsById.get(s.roomId);
                    const roomName = room ? room.name : s.roomId;
                    return (roomName || '').toLowerCase().includes(filterRoom.toLowerCase());
                });
            }
            if (filterDirection)
                items = items.filter((s) => s.direction?.toLowerCase().includes(filterDirection.toLowerCase()));

            cache.set(cacheKey, items);
            return items;
        },
        [viewMode, schedule, selectedShift, selectedDay, filterId, filterRoom, filterDirection, roomsById]
    );

    const checkConflicts = useCallback(
        (item: ScheduleItem): string[] => {
            const conflicts: string[] = [];
            const key = `${item.day}_${item.period}_${item.shift}`;
            const slotItems = scheduleSlotMap.get(key) || [];
            const others = slotItems.filter((s) => s.id !== item.id);

            const teacherBusy = others.find((s) => s.teacherId === item.teacherId);
            if (teacherBusy) conflicts.push('teacher');

            const classBusy = others.find((s) => {
                if (s.classId !== item.classId) return false;
                if (s.direction && item.direction && s.direction !== item.direction) return false;
                return true;
            });
            if (classBusy) conflicts.push('class');

            if (item.roomId) {
                const roomBusy = others.find((s) => s.roomId === item.roomId);
                if (roomBusy) conflicts.push('room');
            }

            return conflicts;
        },
        [scheduleSlotMap]
    );

    // Ленивый кэш конфликтов (сбрасывается при изменении расписания)
    const conflictCacheRef = useRef(new Map<string, string[]>());
    useEffect(() => {
        conflictCacheRef.current.clear();
    }, [scheduleSlotMap]);

    const getConflicts = useCallback(
        (item: ScheduleItem) => {
            let cached = conflictCacheRef.current.get(item.id);
            if (!cached) {
                cached = checkConflicts(item);
                conflictCacheRef.current.set(item.id, cached);
            }
            return cached;
        },
        [checkConflicts]
    );

    const getDetailedConflicts = useCallback(
        (item: ScheduleItem) => {
            const detailed: Array<{ type: string; description: string }> = [];
            const key = `${item.day}_${item.period}_${item.shift}`;
            const slotItems = scheduleSlotMap.get(key) || [];
            const others = slotItems.filter((s) => s.id !== item.id);

            // Teacher Conflict
            const teacherBusy = others.filter((s) => s.teacherId === item.teacherId);
            teacherBusy.forEach((t) => {
                const cls = classesById.get(t.classId)?.name;
                const rm = roomsById.get(t.roomId || '')?.name || t.roomId;
                detailed.push({
                    type: 'Учитель',
                    description: `Ведет урок у ${cls} в каб. ${rm || '?'}`
                });
            });

            // Class Conflict
            const classBusy = others.filter((s) => {
                if (s.classId !== item.classId) return false;
                if (s.direction && item.direction && s.direction !== item.direction) return false;
                return true;
            });
            classBusy.forEach((c) => {
                const subj = subjectsById.get(c.subjectId)?.name;
                detailed.push({
                    type: 'Класс',
                    description: `Уже имеет урок "${subj}"`
                });
            });

            // Room Conflict
            if (item.roomId) {
                const roomBusy = others.filter((s) => s.roomId === item.roomId);
                roomBusy.forEach((r) => {
                    const teacher = teachersById.get(r.teacherId)?.name;
                    const cls = classesById.get(r.classId)?.name;
                    detailed.push({
                        type: 'Кабинет',
                        description: `Занят: ${cls}, ${teacher}`
                    });
                });
            }

            return detailed;
        },
        [scheduleSlotMap, classesById, roomsById, subjectsById, teachersById]
    );

    const handleConflictClick = (e: React.MouseEvent, item: ScheduleItem) => {
        e.stopPropagation();
        const details = getDetailedConflicts(item);
        setActiveConflictDetails({ item, conflicts: details });
        setConflictModalOpen(true);
    };

    const validateRoom = (classId: string, subjectId: string, roomId: string) => {
        const warnings: string[] = [];
        const cls = classesById.get(classId);
        const subj = subjectsById.get(subjectId);
        const room = roomsById.get(roomId);

        if (!room) return warnings;

        if (cls && (room.capacity || 0) < cls.studentsCount) {
            warnings.push(`⚠️ Мало мест! В классе ${cls.studentsCount} уч., а в кабинете только ${room.capacity}.`);
        }

        if (
            subj &&
            subj.requiredRoomType &&
            subj.requiredRoomType !== 'Обычный' &&
            room.type !== subj.requiredRoomType
        ) {
            warnings.push(`🚫 Не тот тип! Предмет требует "${subj.requiredRoomType}", а кабинет "${room.type}".`);
        }

        return warnings;
    };

    const updateValidation = (item: Partial<ScheduleItem>) => {
        if (!item.classId || !item.subjectId || !item.roomId) {
            setValidationWarnings([]);
            return;
        }
        const warns = validateRoom(item.classId, item.subjectId, item.roomId);
        setValidationWarnings(warns);
    };

    const handleEditItem = (item: ScheduleItem) => {
        if (readOnly) return;
        lastItemRef.current = item;
        setTempItem(item);
        setRepeatDays([item.day as DayOfWeek]);
        setDayPeriods({});
        setRepeatClassIds(item.classId ? [item.classId] : []);
        setRepeatSubjectIds(item.subjectId ? [item.subjectId] : []);
        setRepeatTeacherIds(item.teacherId ? [item.teacherId] : []);
        updateValidation(item);
        setIsEditorOpen(true);
    };
    const handleAddItem = (rowId: string, period: number, day: DayOfWeek = selectedDay) => {
        if (readOnly) return;
        const base: Partial<ScheduleItem> = { period, day, shift: selectedShift, id: generateId() };
        if (viewMode === 'class') base.classId = rowId;
        if (viewMode === 'teacher') base.teacherId = rowId;
        if (viewMode === 'subject') base.subjectId = rowId;
        if (viewMode === 'week') {
            base.period = parseInt(rowId);
            base.day = day;
            if (filterId && classesById.has(filterId)) base.classId = filterId;
        }
        setTempItem(base);
        setRepeatDays([base.day as DayOfWeek]);
        setDayPeriods({});
        setRepeatClassIds(base.classId ? [base.classId] : []);
        setRepeatSubjectIds(base.subjectId ? [base.subjectId] : []);
        setRepeatTeacherIds(base.teacherId ? [base.teacherId] : []);
        setValidationWarnings([]);
        setIsEditorOpen(true);
    };

    const lessonCombos = useMemo(() => {
        const days = (repeatDays.length ? repeatDays : tempItem.day ? [tempItem.day as DayOfWeek] : []) as DayOfWeek[];
        const classIds = repeatClassIds.length ? repeatClassIds : tempItem.classId ? [tempItem.classId] : [];
        const subjectIds = repeatSubjectIds.length ? repeatSubjectIds : tempItem.subjectId ? [tempItem.subjectId] : [];
        const teacherIds = repeatTeacherIds.length ? repeatTeacherIds : tempItem.teacherId ? [tempItem.teacherId] : [];
        const out: Array<Pick<ScheduleItem, 'day' | 'period' | 'classId' | 'subjectId' | 'teacherId' | 'shift'> & Partial<ScheduleItem>> =
            [];
        for (const day of days) {
            const period = dayPeriods[day] ?? tempItem.period ?? 1;
            for (const classId of classIds) {
                for (const subjectId of subjectIds) {
                    for (const teacherId of teacherIds) {
                        out.push({
                            day,
                            period,
                            classId,
                            subjectId,
                            teacherId,
                            shift: (tempItem.shift as string) || selectedShift,
                            roomId: tempItem.roomId,
                            direction: tempItem.direction
                        });
                    }
                }
            }
        }
        return out;
    }, [
        repeatDays,
        dayPeriods,
        repeatClassIds,
        repeatSubjectIds,
        repeatTeacherIds,
        tempItem,
        selectedShift
    ]);

    const executeSaveItem = async () => {
        const currentSchedule = scheduleRef.current;
        const originalId = tempItem.id;
        let newSchedule = [...currentSchedule];
        lessonCombos.forEach((combo, i) => {
            const item: ScheduleItem = {
                ...(tempItem as ScheduleItem),
                ...combo,
                id: i === 0 && originalId ? originalId : generateId()
            };
            const who = user?.email || user?.id || 'пользователь';
            appendLessonHistory(
                item.id,
                {
                    at: new Date().toISOString(),
                    by: who,
                    summary: `${classesById.get(item.classId)?.name || ''} · ${subjectsById.get(item.subjectId)?.name || ''} · ${item.day} ${item.period} ур.`
                },
                organizationId
            );
            const idx = newSchedule.findIndex((s) => s.id === item.id);
            if (idx >= 0) newSchedule[idx] = item;
            else newSchedule.push(item);
        });
        const saving = saveCurrentSchedule(newSchedule);
        setIsEditorOpen(false);
        setSaveConflictModalOpen(false);
        await saving.catch(() => undefined);
    };

    const handleSaveItem = async () => {
        if (lessonCombos.length === 0) {
            addToast({
                type: 'warning',
                title: 'Нечего сохранять',
                message: 'Выберите хотя бы один день, класс, предмет и учителя.'
            });
            return;
        }
        if (lessonCombos.length > 80) {
            addToast({
                type: 'danger',
                title: 'Слишком много уроков',
                message: `Получается ${lessonCombos.length} записей. Уменьшите набор дней/классов/предметов/учителей.`
            });
            return;
        }

        const shiftKey = (tempItem.shift || selectedShift) as Shift;
        const validPeriods = SHIFT_PERIODS[shiftKey] || [];
        const validationErrors: string[] = [];
        for (const c of lessonCombos) {
            if (!validPeriods.includes(c.period)) {
                validationErrors.push(`Период ${c.period} недопустим для смены "${shiftKey}"`);
                break;
            }
            if (!teachersById.get(c.teacherId)) validationErrors.push('Учитель не найден');
            if (!subjectsById.get(c.subjectId)) validationErrors.push('Предмет не найден');
            if (!classesById.get(c.classId)) validationErrors.push('Класс не найден');
            if (validationErrors.length > 3) break;
        }
        if (tempItem.roomId && !roomsById.get(tempItem.roomId)) {
            validationErrors.push('Кабинет не найден');
        }
        if (validationErrors.length > 0) {
            addToast({ type: 'danger', title: 'Ошибки валидации', message: [...new Set(validationErrors)].join('\n') });
            return;
        }

        const conflicted = lessonCombos.filter(
            (c) =>
                checkConflicts({
                    ...(tempItem as ScheduleItem),
                    ...c,
                    id: tempItem.id || 'new'
                }).length > 0
        );
        if (conflicted.length > 0) {
            setSaveConflictMessage(
                `${conflicted.length} из ${lessonCombos.length} слотов пересекаются с уже стоящими уроками`
            );
            setSaveConflictModalOpen(true);
            return;
        }

        await executeSaveItem();
    };
    const handleDeleteItem = async (id?: string) => {
        const currentSchedule = scheduleRef.current;
        const newSchedule = currentSchedule.filter((s) => s.id !== (id || tempItem.id));
        await saveCurrentSchedule(newSchedule);
        setIsEditorOpen(false);
        offerUndo('Урок удалён из расписания', () => undo());
    };

    const handleContextMenu = (e: React.MouseEvent, item: ScheduleItem | null, cellInfo: CellInfo | null) => {
        if (readOnly) return;
        e.preventDefault();
        e.stopPropagation();
        if (item) lastItemRef.current = item;
        setContextMenu({ visible: true, x: e.clientX, y: e.clientY, item, cell: cellInfo });
    };

    const pasteIntoCell = useCallback(
        async (cell: CellInfo) => {
            const clip = clipboardRef.current;
            if (!clip || readOnly) return;
            const newItem = {
                ...clip,
                id: generateId(),
                day: selectedDay,
                shift: selectedShift,
                period: cell.colKey
            } as ScheduleItem;
            if (viewMode === 'week') {
                newItem.day = cell.colKey as string;
                newItem.period = parseInt(String(cell.rowId), 10);
            }
            if (viewMode === 'class') newItem.classId = cell.rowId;
            else if (viewMode === 'teacher') newItem.teacherId = cell.rowId;
            else if (viewMode === 'subject') newItem.subjectId = cell.rowId;

            await saveCurrentSchedule([...scheduleRef.current, newItem]);
            addToast({ type: 'success', title: 'Вставлено', message: 'Буфер сохранён — вставьте в другие дни и уроки' });
        },
        [readOnly, selectedDay, selectedShift, viewMode, addToast]
    );

    useEffect(() => {
        if (readOnly) return;
        const onKey = (e: KeyboardEvent) => {
            const el = e.target as HTMLElement | null;
            const tag = el?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) return;
            if (isEditorOpen) return;
            const mod = e.ctrlKey || e.metaKey;
            if (mod && (e.key === 'c' || e.key === 'C')) {
                const src = contextMenu.item || lastItemRef.current;
                if (src) {
                    e.preventDefault();
                    setClipboard(src);
                    addToast({ type: 'info', title: 'Скопировано' });
                }
            }
            if (mod && (e.key === 'v' || e.key === 'V')) {
                if (clipboardRef.current && hoverCellRef.current) {
                    e.preventDefault();
                    pasteIntoCell(hoverCellRef.current);
                }
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [readOnly, isEditorOpen, contextMenu.item, pasteIntoCell, addToast]);

    const handleDragStart = (e: React.DragEvent, item: ScheduleItem) => {
        if (readOnly) return;
        setDraggedItem(item);
        e.dataTransfer.effectAllowed = 'move';
        const el = e.currentTarget as HTMLElement;
        if (dragTimeoutRef.current) clearTimeout(dragTimeoutRef.current);
        dragTimeoutRef.current = setTimeout(() => {
            dragTimeoutRef.current = null;
            el.classList.add('dragging');
        }, 0);
    };

    const handleDragEnd = (e: React.DragEvent) => {
        if (dragTimeoutRef.current) {
            clearTimeout(dragTimeoutRef.current);
            dragTimeoutRef.current = null;
        }
        const el = e.currentTarget as HTMLElement;
        el.classList.remove('dragging');
        setDraggedItem(null);
        setDragOverCell(null);
    };

    const handleDragOver = (e: React.DragEvent, cellInfo: CellInfo) => {
        e.preventDefault();
        if (readOnly) return;
        setDragOverCell(`${cellInfo.rowId}-${cellInfo.colKey}`);
    };

    const handleDrop = async (e: React.DragEvent, cellInfo: CellInfo) => {
        e.preventDefault();
        if (!draggedItem || readOnly) return;

        const newItem = { ...draggedItem };

        if (viewMode === 'week') {
            newItem.period = parseInt(cellInfo.rowId);
            newItem.day = cellInfo.colKey as string;
        } else {
            newItem.period = cellInfo.colKey as number;
            newItem.day = selectedDay;
            if (viewMode === 'class') newItem.classId = cellInfo.rowId;
            if (viewMode === 'teacher') newItem.teacherId = cellInfo.rowId;
            if (viewMode === 'subject') newItem.subjectId = cellInfo.rowId;
        }

        // Check for conflicts before saving
        const currentSchedule = scheduleRef.current;
        const potentialSchedule = currentSchedule.map((s) => (s.id === newItem.id ? newItem : s));
        const conflicts = findScheduleConflicts(potentialSchedule, newItem);

        if (conflicts.length > 0) {
            const conflictMessages = conflicts.map((conflict) => {
                switch (conflict.type) {
                    case 'teacher':
                        return `Учитель ${conflict.entityName} уже занят в это время`;
                    case 'room':
                        return `Кабинет ${conflict.entityName} уже занят в это время`;
                    case 'class':
                        return `Класс ${conflict.entityName} уже имеет урок в это время`;
                    default:
                        return 'Обнаружен конфликт расписания';
                }
            });

            addToast({
                type: 'danger',
                title: 'Ошибка',
                message: `Невозможно переместить урок:\n${conflictMessages.join('\n')}`
            });
            setDraggedItem(null);
            setDragOverCell(null);
            return;
        }

        const newSchedule = potentialSchedule;
        await saveCurrentSchedule(newSchedule);
        setDraggedItem(null);
        setDragOverCell(null);
    };

    const findScheduleConflicts = (scheduleItems: ScheduleItem[], newItem: ScheduleItem) => {
        const conflicts: Array<{ type: 'teacher' | 'room' | 'class'; entityName: string }> = [];

        const conflictingItems = scheduleItems.filter(
            (item) =>
                item.id !== newItem.id &&
                item.day === newItem.day &&
                item.period === newItem.period &&
                item.shift === newItem.shift
        );

        const teacherConflict = conflictingItems.find((item) => item.teacherId === newItem.teacherId);
        if (teacherConflict) {
            conflicts.push({
                type: 'teacher',
                entityName: teachersById.get(newItem.teacherId)?.name || newItem.teacherId
            });
        }

        if (newItem.roomId) {
            const roomConflict = conflictingItems.find((item) => item.roomId === newItem.roomId);
            if (roomConflict) {
                conflicts.push({
                    type: 'room',
                    entityName: roomsById.get(newItem.roomId)?.name || newItem.roomId
                });
            }
        }

        const classConflict = conflictingItems.find((item) => {
            if (item.classId !== newItem.classId) return false;
            if (item.direction && newItem.direction && item.direction !== newItem.direction) return false;
            return true;
        });
        if (classConflict) {
            conflicts.push({
                type: 'class',
                entityName: classesById.get(newItem.classId)?.name || newItem.classId
            });
        }

        return conflicts;
    };

    const contextActions = [];
    if (contextMenu.item) {
        contextActions.push(
            {
                label: 'Копировать',
                icon: 'Copy',
                onClick: () => {
                    setClipboard(contextMenu.item);
                    addToast({ type: 'info', title: 'Скопировано', message: 'ПКМ по ячейке → Вставить, или Ctrl+V' });
                }
            },
            {
                label: 'Удалить',
                icon: 'Trash2',
                color: 'text-red-600',
                onClick: () => handleDeleteItem(contextMenu.item!.id)
            }
        );
    } else if (contextMenu.cell) {
        // Capture cell in a const to guarantee strict null check safety within closures
        const cell = contextMenu.cell;
        if (clipboard) {
            contextActions.push({
                label: 'Вставить',
                icon: 'Clipboard',
                onClick: () => pasteIntoCell(cell)
            });
        }
        contextActions.push({
            label: 'Добавить урок',
            icon: 'Plus',
            onClick: () =>
                handleAddItem(
                    cell.rowId || '',
                    typeof cell.colKey === 'number' ? cell.colKey : parseInt(cell.rowId || '0'),
                    viewMode === 'week' ? (cell.colKey as DayOfWeek) : selectedDay
                )
        });
    }

    const subjectFilterIds = repeatSubjectIds.length
        ? repeatSubjectIds
        : tempItem.subjectId
          ? [tempItem.subjectId]
          : [];
    const recommendedTeachers = subjectFilterIds.length
        ? teachers.filter((t) => t.subjectIds?.some((id) => subjectFilterIds.includes(id)))
        : [];
    const recommendedIdSet = new Set(recommendedTeachers.map((t) => t.id));
    const otherTeachers = subjectFilterIds.length
        ? teachers.filter((t) => !recommendedIdSet.has(t.id))
        : teachers;

    const printTitle = useMemo(() => {
        const semesterSuffix = semester === 2 ? ' (2-е полугодие)' : '';
        if (filterId) {
            if (viewMode === 'teacher') {
                const teacher = teachersById.get(filterId);
                return teacher ? teacher.name + semesterSuffix : 'Учитель' + semesterSuffix;
            }
            if (viewMode === 'class') {
                const classItem = classesById.get(filterId);
                return classItem ? classItem.name + semesterSuffix : 'Класс' + semesterSuffix;
            }
            if (viewMode === 'subject') {
                const subject = subjectsById.get(filterId);
                return subject ? subject.name + semesterSuffix : 'Предмет' + semesterSuffix;
            }
            if (viewMode === 'week') {
                const classItem = classesById.get(filterId);
                return classItem ? classItem.name + semesterSuffix : 'Неделя' + semesterSuffix;
            }
        }
        return `Расписание на ${selectedDay}` + semesterSuffix;
    }, [filterId, viewMode, teachersById, classesById, subjectsById, selectedDay, semester]);

    // --- PRINT LOGIC START ---
    const isWeeklyPrint = !!filterId;

    const printCols = useMemo(() => {
        if (isWeeklyPrint) return DAYS;
        return currentPeriods;
    }, [isWeeklyPrint, currentPeriods]);

    const printRows = useMemo(() => {
        if (isWeeklyPrint) return SHIFT_PERIODS[selectedShift].map((p) => ({ id: p.toString(), name: `${p} урок` }));
        return rows;
    }, [isWeeklyPrint, selectedShift, rows]);

    const getPrintItems = (rowId: string, colKey: string | number): ScheduleItem[] => {
        if (isWeeklyPrint) {
            const period = parseInt(rowId);
            const day = colKey as string;
            let items = schedule.filter((s) => s.shift === selectedShift && s.period === period && s.day === day);

            if (viewMode === 'class' || viewMode === 'week') items = items.filter((s) => s.classId === filterId);
            else if (viewMode === 'teacher') items = items.filter((s) => s.teacherId === filterId);
            else if (viewMode === 'subject') items = items.filter((s) => s.subjectId === filterId);

            return items;
        } else {
            return getScheduleItems(rowId, colKey);
        }
    };
    // --- PRINT LOGIC END ---

    const cols = viewMode === 'week' ? DAYS : currentPeriods;

    const handleMassClear = (type: string, day?: string, classId?: string) => {
        setMassOpConfirm({ isOpen: true, type, day: day || '', classId: classId || '' });
    };

    const confirmMassClear = async () => {
        let newSchedule = [...schedule];
        if (massOpConfirm.type === 'clearAll') {
            newSchedule = [];
        } else if (massOpConfirm.type === 'clearDay' && massOpConfirm.day) {
            newSchedule = newSchedule.filter((item) => item.day !== massOpConfirm.day);
        } else if (massOpConfirm.type === 'clearClass' && massOpConfirm.classId) {
            newSchedule = newSchedule.filter((item) => item.classId !== massOpConfirm.classId);
        }
        await saveCurrentSchedule(newSchedule);
        setMassOpConfirm({ isOpen: false, type: '', day: '', classId: '' });
        setIsMassOperationsModalOpen(false);
    };

    const renderScheduleItemsContent = (items: ScheduleItem[], colKey: string | number, rowId: string) => {
        if (readOnly && items.length === 0) return null;

        return (
            <div className="h-full flex flex-col gap-1">
                {items.map((item) => {
                    const subj = subjectsById.get(item.subjectId);
                    const teacher = teachersById.get(item.teacherId);
                    const cls = classesById.get(item.classId);
                    const conflicts = getConflicts(item);
                    const room = roomsById.get(item.roomId || '');
                    const roomName = room ? room.name : item.roomId;

                    return (
                        <div
                            key={item.id}
                            draggable={!readOnly}
                            onDragStart={!readOnly ? (e) => handleDragStart(e, item) : undefined}
                            onDragEnd={!readOnly ? handleDragEnd : undefined}
                            onClick={!readOnly ? () => handleEditItem(item) : undefined}
                            onContextMenu={!readOnly ? (e) => handleContextMenu(e, item, null) : undefined}
                            className={`rounded-lg p-2 text-xs shadow-sm ${!readOnly ? 'hover:shadow-md cursor-grab active:cursor-grabbing' : ''} border flex flex-col gap-0.5 flex-1 relative group transition-all ${conflicts.length > 0 ? 'border-red-300 bg-red-50 dark:bg-red-900/20 ring-1 ring-red-200 conflict-glow-card' : 'border-slate-100 dark:border-slate-600'}`}
                            style={conflicts.length === 0 && subj?.color ? { backgroundColor: `${subj.color}40` } : {}}
                        >
                            <div className="flex justify-between items-center gap-1">
                                <span className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                                    {viewMode === 'subject' || viewMode === 'week' ? cls?.name : subj?.name}
                                </span>
                                {item.direction && (
                                    <span className="text-[9px] px-1 rounded bg-white/80 dark:bg-black/30 font-bold text-slate-600 dark:text-slate-300">
                                        {item.direction}
                                    </span>
                                )}
                            </div>
                            {viewMode === 'week' && (
                                <div className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                                    {subj?.name}
                                </div>
                            )}
                            <div className="flex justify-between items-center mt-auto">
                                <div
                                    className="text-slate-600 dark:text-slate-400 text-[10px] flex items-center gap-1 leading-tight overflow-hidden"
                                    title={teacher?.name}
                                >
                                    <Icon
                                        name={viewMode === 'teacher' ? 'GraduationCap' : 'User'}
                                        size={10}
                                        className="shrink-0"
                                    />
                                    <span className="truncate">
                                        {viewMode === 'teacher' ? cls?.name : teacher?.name}
                                    </span>
                                </div>
                                {roomName && (
                                    <div
                                        className="text-[9px] font-mono text-slate-400 bg-white/50 dark:bg-black/20 rounded px-1 flex items-center gap-0.5 shrink-0"
                                        title={room ? `Вмест: ${room.capacity}, Тип: ${room.type}` : ''}
                                    >
                                        {roomName}
                                    </div>
                                )}
                            </div>
                            {conflicts.length > 0 && (
                                <button
                                    onClick={(e) => handleConflictClick(e, item)}
                                    className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold shadow-md shadow-red-500/25 hover:scale-110 active:scale-95 transition-all z-10 tactile-btn"
                                    title="Нажмите для деталей конфликта"
                                >
                                    !
                                </button>
                            )}
                        </div>
                    );
                })}
                {!readOnly && items.length < 3 && (
                    <button
                        onClick={() =>
                            handleAddItem(
                                rowId,
                                typeof colKey === 'number' ? colKey : parseInt(rowId),
                                viewMode === 'week' ? (colKey as DayOfWeek) : selectedDay
                            )
                        }
                        className="w-full rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-300 dark:text-slate-600 hover:border-indigo-300 hover:text-indigo-400 transition-colors mt-auto h-6"
                    >
                        <Icon name="Plus" size={16} />
                    </button>
                )}
            </div>
        );
    };

    const renderMobileListView = () => {
        if (!filterId) {
            return (
                <div className="p-8 text-center text-slate-400 dark:text-slate-500">
                    Выберите класс, учителя или предмет для просмотра в списке.
                </div>
            );
        }

        const lessonsForDay = schedule
            .filter(
                (s) =>
                    s.day === selectedDay &&
                    s.shift === selectedShift &&
                    ((viewMode === 'class' && s.classId === filterId) ||
                        (viewMode === 'teacher' && s.teacherId === filterId) ||
                        (viewMode === 'subject' && s.subjectId === filterId))
            )
            .sort((a, b) => a.period - b.period);

        if (lessonsForDay.length === 0) {
            return (
                <div className="p-8 text-center text-slate-400 dark:text-slate-500">
                    Нет уроков на {selectedDay} в {selectedShift}.
                </div>
            );
        }

        return (
            <div className="p-4 space-y-3">
                {lessonsForDay.map((item) => {
                    const subj = subjectsById.get(item.subjectId);
                    const teacher = teachersById.get(item.teacherId);
                    const cls = classesById.get(item.classId);
                    const room = roomsById.get(item.roomId || '');
                    const roomName = room ? room.name : item.roomId;
                    const conflicts = getConflicts(item);
                    const subjectColor = subj?.color || '#6366f1';

                    return (
                        <div
                            key={item.id}
                            onClick={!readOnly ? () => handleEditItem(item) : undefined}
                            className={`rounded-2xl p-4 shadow-sm border mobile-card-lift ${conflicts.length > 0 ? 'border-red-300 bg-red-50 dark:bg-red-900/20 ring-1 ring-red-200' : 'border-slate-100 dark:border-slate-600 bg-white dark:bg-dark-800'} transition-colors ${!readOnly ? 'cursor-pointer' : ''}`}
                            style={{ borderLeftWidth: '4px', borderLeftColor: conflicts.length > 0 ? undefined : subjectColor }}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-sm font-black text-slate-700 dark:text-slate-200">
                                        {item.period}
                                    </span>
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                        урок
                                    </span>
                                </div>
                                {conflicts.length > 0 && (
                                    <button
                                        onClick={(e) => handleConflictClick(e, item)}
                                        className="bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold shadow-md shadow-red-500/25 active:scale-90 transition-transform"
                                    >
                                        <Icon name="AlertTriangle" size={14} />
                                    </button>
                                )}
                            </div>
                            <div className="text-base font-black text-slate-800 dark:text-white mb-2 leading-tight">
                                {subj?.name} {item.direction && <span className="text-sm font-medium text-slate-500">({item.direction})</span>}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 px-2.5 py-1 rounded-lg">
                                    <Icon name={viewMode === 'teacher' ? 'GraduationCap' : 'User'} size={14} />
                                    <span className="font-medium">{viewMode === 'teacher' ? cls?.name : teacher?.name}</span>
                                </div>
                                {roomName && (
                                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 px-2.5 py-1 rounded-lg">
                                        <Icon name="MapPin" size={14} />
                                        <span className="font-medium">{roomName}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div
            ref={swipeAreaRef}
            className={`h-full flex flex-col ${isMobile && viewMode !== 'week' ? 'day-swipe-hint' : ''} ${swipeHint === 'left' ? 'show-left' : ''} ${swipeHint === 'right' ? 'show-right' : ''}`}
            onTouchStart={isMobile && viewMode !== 'week' ? handleTouchStart : undefined}
            onTouchMove={isMobile && viewMode !== 'week' ? handleTouchMove : undefined}
            onTouchEnd={isMobile && viewMode !== 'week' ? handleTouchEnd : undefined}
        >
            {/* На mobile shell заголовок уже в app-bar — не дублируем */}
            <div className="schedule-screen-head flex flex-wrap items-center gap-3 mb-4 px-4 pt-2">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Расписание</h2>
                <div className="flex rounded-xl border border-slate-200 dark:border-slate-600 overflow-hidden text-sm font-bold">
                    <button
                        type="button"
                        className={`px-3 py-1.5 ${activeSemester === 1 ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600'}`}
                        onClick={() => navigate('/schedule?semester=1')}
                    >
                        1 полугодие
                    </button>
                    <button
                        type="button"
                        className={`px-3 py-1.5 ${activeSemester === 2 ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600'}`}
                        onClick={() => navigate('/schedule?semester=2')}
                    >
                        2 полугодие
                    </button>
                </div>
            </div>

            {contextMenu.visible && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={() => setContextMenu({ ...contextMenu, visible: false })}
                    actions={contextActions}
                />
            )}
            {clipboard && !readOnly && (
                <div className="mx-0 mb-2 flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-200 text-xs font-semibold">
                    <Icon name="Copy" size={14} />
                    <span className="truncate flex-1">
                        Буфер: {classesById.get(clipboard.classId)?.name || 'класс'} ·{' '}
                        {subjectsById.get(clipboard.subjectId)?.name || 'предмет'} ·{' '}
                        {teachersById.get(clipboard.teacherId)?.name || 'учитель'}. ПКМ → Вставить или Ctrl+V на ячейке
                        (день и урок — из ячейки).
                    </span>
                    <button type="button" className="shrink-0 underline" onClick={() => setClipboard(null)}>
                        Сбросить
                    </button>
                </div>
            )}
            <div className="bg-white dark:bg-dark-800 p-3 sm:p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 mb-4 sm:mb-6 flex flex-col gap-3 no-print w-full min-w-0">
                {/* Primary row: shift + undo + mobile tools toggle */}
                <div className={`schedule-shift-row flex gap-2 items-center flex-wrap ${mobileToolsOpen ? 'is-open' : ''}`}>
                    <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl shrink-0">
                        <button
                            onClick={() => setSelectedShift(Shift.First)}
                            className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-bold transition-all ${selectedShift === Shift.First ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            1 смена
                        </button>
                        <button
                            onClick={() => setSelectedShift(Shift.Second)}
                            className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-bold transition-all ${selectedShift === Shift.Second ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            2 смена
                        </button>
                    </div>
                    {!readOnly && (
                        <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl">
                            <button
                                onClick={undo}
                                disabled={!canUndo}
                                className="p-2 text-slate-500 disabled:opacity-30 hover:bg-white dark:hover:bg-slate-600 rounded-lg transition"
                                title="Отменить"
                            >
                                <Icon name="RotateCcw" size={18} />
                            </button>
                            <button
                                onClick={redo}
                                disabled={!canRedo}
                                className="p-2 text-slate-500 disabled:opacity-30 hover:bg-white dark:hover:bg-slate-600 rounded-lg transition"
                                title="Повторить"
                            >
                                <Icon name="RotateCw" size={18} />
                            </button>
                        </div>
                    )}
                    {isMobile && (
                        <button
                            type="button"
                            onClick={() => setMobileToolsOpen((v) => !v)}
                            className={`ml-auto flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold border transition ${
                                mobileToolsOpen
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-900/30 dark:border-indigo-800 dark:text-indigo-300'
                                    : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-300'
                            }`}
                            aria-expanded={mobileToolsOpen}
                        >
                            <Icon name="Settings" size={16} />
                            Ещё
                        </button>
                    )}
                </div>

                {/* Days */}
                {viewMode !== 'week' && (
                    <div className="flex items-center gap-1 w-full min-w-0">
                        {isMobile && (
                            <button
                                onClick={goToPrevDay}
                                disabled={DAYS.indexOf(selectedDay) === 0}
                                className="lg:hidden p-1.5 rounded-lg text-slate-400 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-700 transition shrink-0"
                                aria-label="Предыдущий день"
                            >
                                <Icon name="ChevronLeft" size={18} />
                            </button>
                        )}
                        <div className="flex overflow-x-auto pb-0.5 gap-1 flex-1 min-w-0 no-scrollbar">
                            {DAYS.map((day) => (
                                <button
                                    key={day}
                                    onClick={() => setSelectedDay(day)}
                                    className={`whitespace-nowrap px-3 sm:px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${selectedDay === day ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                                >
                                    {day}
                                </button>
                            ))}
                        </div>
                        {isMobile && (
                            <button
                                onClick={goToNextDay}
                                disabled={DAYS.indexOf(selectedDay) === DAYS.length - 1}
                                className="lg:hidden p-1.5 rounded-lg text-slate-400 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-700 transition shrink-0"
                                aria-label="Следующий день"
                            >
                                <Icon name="ChevronRight" size={18} />
                            </button>
                        )}
                    </div>
                )}

                {/* Main filter — always visible, full width on phone */}
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl p-2 pl-3 w-full min-w-0">
                    <Icon name="Filter" size={16} className="text-slate-400 shrink-0" />
                    <select
                        value={filterId}
                        onChange={(e) => setFilterId(e.target.value)}
                        className="bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none w-full min-w-0"
                    >
                        <option value="">
                            {viewMode === 'class'
                                ? 'Класс…'
                                : viewMode === 'teacher'
                                  ? 'Учитель…'
                                  : viewMode === 'week'
                                    ? 'Класс (неделя)…'
                                    : 'Предмет…'}
                        </option>
                        {(viewMode === 'class' || viewMode === 'week') &&
                            classes
                                .filter((c) => c.shift === selectedShift)
                                .map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                        {viewMode === 'teacher' &&
                            teachers.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.name}
                                </option>
                            ))}
                        {viewMode === 'subject' &&
                            subjects.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                    </select>
                </div>

                {/* Advanced tools: always on desktop; toggle on mobile */}
                <div
                    className={`flex flex-wrap items-center gap-2 sm:gap-3 w-full ${
                        isMobile ? `schedule-advanced-tools ${mobileToolsOpen ? 'is-open' : ''}` : ''
                    }`}
                >
                    <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-lg">
                        <button
                            onClick={() => {
                                setViewMode('class');
                                setFilterId('');
                            }}
                            className={`p-2 rounded-md ${viewMode === 'class' ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white' : 'text-slate-400'}`}
                            title="По классам"
                        >
                            <Icon name="GraduationCap" size={18} />
                        </button>
                        <button
                            onClick={() => {
                                setViewMode('teacher');
                                setFilterId('');
                            }}
                            className={`p-2 rounded-md ${viewMode === 'teacher' ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white' : 'text-slate-400'}`}
                            title="По учителям"
                        >
                            <Icon name="Users" size={18} />
                        </button>
                        <button
                            onClick={() => {
                                setViewMode('subject');
                                setFilterId('');
                            }}
                            className={`p-2 rounded-md ${viewMode === 'subject' ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white' : 'text-slate-400'}`}
                            title="По предметам"
                        >
                            <Icon name="BookOpen" size={18} />
                        </button>
                        <button
                            onClick={() => {
                                setViewMode('week');
                                setFilterId(classes[0]?.id || '');
                            }}
                            className={`p-2 rounded-md ${viewMode === 'week' ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white' : 'text-slate-400'}`}
                            title="Неделя"
                        >
                            <Icon name="Calendar" size={18} />
                        </button>
                    </div>
                    <input
                        placeholder="Кабинет"
                        value={filterRoom}
                        onChange={(e) => setFilterRoom(e.target.value)}
                        className="w-full sm:w-24 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg p-2 text-xs font-bold"
                    />
                    <input
                        placeholder="Профиль"
                        value={filterDirection}
                        onChange={(e) => setFilterDirection(e.target.value)}
                        className="w-full sm:w-24 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg p-2 text-xs font-bold"
                    />
                    {!readOnly && (
                        <button
                            onClick={() => setIsMassOperationsModalOpen(true)}
                            className="flex items-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-red-200 dark:shadow-none transition-all"
                        >
                            <Icon name="List" size={16} /> Масс. опер.
                        </button>
                    )}
                    {(filterId || viewMode === 'week') && (
                        <button
                            onClick={() => setIsPrintModalOpen(true)}
                            className="btn-primary btn-ripple text-sm flex items-center gap-2"
                        >
                            <Icon name="Printer" size={16} />
                            {!isMobile && <span>Печать</span>}
                        </button>
                    )}
                </div>
            </div>

            {isMobile && !readOnly && filterId && (
                <div className="flex justify-center mb-4 no-print">
                    <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl">
                        <button
                            onClick={() => setMobileListView(false)}
                            className={`flex-1 py-1 px-3 text-xs font-bold rounded-md ${!mobileListView ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}
                            title="Табличный вид"
                        >
                            <Icon name="Columns" size={16} />
                        </button>
                        <button
                            onClick={() => setMobileListView(true)}
                            className={`flex-1 py-1 px-3 text-xs font-bold rounded-md ${mobileListView ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}
                            title="Списочный вид"
                        >
                            <Icon name="Rows" size={16} />
                        </button>
                    </div>
                </div>
            )}

            <div className="flex-1 min-h-0 bg-white dark:bg-dark-800 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden flex flex-col transition-colors duration-300 no-print">
                <div className={`overflow-auto flex-1 min-h-0 custom-scrollbar ${isMobile ? 'mobile-table-scroll' : ''}`}>
                    {isMobile && !filterId && viewMode !== 'week' ? (
                        <div className="flex flex-col items-center justify-center text-center p-8 min-h-[220px] gap-3">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                                <Icon name="Filter" size={28} />
                            </div>
                            <p className="text-base font-bold text-slate-800 dark:text-white">
                                Выберите{' '}
                                {viewMode === 'class' ? 'класс' : viewMode === 'teacher' ? 'учителя' : 'предмет'}
                            </p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                                На телефоне удобнее смотреть расписание одного{' '}
                                {viewMode === 'class' ? 'класса' : viewMode === 'teacher' ? 'учителя' : 'предмета'} — список
                                уроков без широкой таблицы.
                            </p>
                        </div>
                    ) : isMobile && (mobileListView || readOnly) && filterId ? (
                        renderMobileListView()
                    ) : (
                        <table className={`w-full border-collapse ${isMobile ? 'min-w-[640px]' : 'min-w-[1000px]'}`}>
                            <thead className="bg-slate-50 dark:bg-slate-700 sticky top-0 z-20">
                                <tr>
                                    <th className="p-4 border-b border-r border-slate-100 dark:border-slate-600 text-left text-xs font-extrabold text-slate-400 uppercase w-40 sticky left-0 bg-slate-50 dark:bg-slate-700 z-30">
                                        {viewMode === 'week'
                                            ? 'Урок'
                                            : viewMode === 'class'
                                                ? 'Класс'
                                                : viewMode === 'teacher'
                                                    ? 'Учитель'
                                                    : 'Предмет'}
                                    </th>
                                    {cols.map((col) => (
                                        <th
                                            key={col}
                                            className="p-4 border-b border-slate-100 dark:border-slate-600 text-center text-xs font-extrabold text-slate-400 uppercase min-w-[160px]"
                                        >
                                            {viewMode === 'week' ? col : `${col} урок`}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
                                {rows.length > 0 ? (
                                    rows.map((row) => (
                                        <tr key={row.id}>
                                            <td className="p-4 border-r border-slate-100 dark:border-slate-600 font-black text-lg text-slate-700 dark:text-slate-200 sticky left-0 bg-white dark:bg-dark-800 z-10 text-left">
                                                {row.name}
                                            </td>
                                            {cols.map((colKey) => {
                                                const items = getScheduleItems(row.id, colKey);
                                                const cellId = `${row.id}-${colKey}`;
                                                const cellInfo: CellInfo = { rowId: row.id, colKey };
                                                return (
                                                    <td
                                                        key={colKey}
                                                        className={`p-2 border-r border-slate-50 dark:border-slate-700 h-28 align-top transition-colors ${dragOverCell === cellId ? 'drag-over' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}
                                                        onContextMenu={
                                                            !readOnly
                                                                ? (e) => handleContextMenu(e, null, cellInfo)
                                                                : undefined
                                                        }
                                                        onDragOver={
                                                            !readOnly ? (e) => handleDragOver(e, cellInfo) : undefined
                                                        }
                                                        onDrop={!readOnly ? (e) => handleDrop(e, cellInfo) : undefined}
                                                        onMouseEnter={() => {
                                                            hoverCellRef.current = cellInfo;
                                                        }}
                                                    >
                                                        {renderScheduleItemsContent(items, colKey, row.id)}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="p-8 text-center text-slate-400 dark:text-slate-500">
                                            Нет данных для отображения
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            <Modal
                isOpen={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                title={lessonCombos.length > 1 ? 'Составить уроки' : tempItem.id ? 'Урок' : 'Новый урок'}
                maxWidth="max-w-4xl"
                footer={
                    <div className="flex items-center gap-3">
                        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 min-w-0 truncate">
                            {lessonCombos.length > 0 ? (
                                <>
                                    <span className="text-indigo-700 dark:text-indigo-300 font-black">
                                        {lessonCombos.length}
                                    </span>{' '}
                                    ур.
                                    {repeatDays.length > 1 ? ` · ${repeatDays.length} дн.` : ''}
                                    {repeatClassIds.length > 1 ? ` · ${repeatClassIds.length} кл.` : ''}
                                    {repeatSubjectIds.length > 1 ? ` · ${repeatSubjectIds.length} предм.` : ''}
                                    {repeatTeacherIds.length > 1 ? ` · ${repeatTeacherIds.length} уч.` : ''}
                                    <span className="hidden sm:inline text-slate-400">
                                        {' '}
                                        · {tempItem.shift === Shift.Second ? '2 смена' : '1 смена'}
                                    </span>
                                </>
                            ) : (
                                'Выберите день, класс, предмет и учителя'
                            )}
                        </div>
                        <div className="ml-auto flex items-center gap-2 shrink-0">
                            {tempItem.id && (
                                <button
                                    type="button"
                                    onClick={() => handleDeleteItem()}
                                    className="px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg font-bold text-sm"
                                >
                                    Удалить
                                </button>
                            )}
                            <button type="button" onClick={handleSaveItem} className="btn-primary btn-ripple">
                                {lessonCombos.length > 1 ? `Сохранить ${lessonCombos.length}` : 'Сохранить'}
                            </button>
                        </div>
                    </div>
                }
            >
                <div className="space-y-3">
                    {tempItem.id && getLessonHistory(tempItem.id, organizationId).length > 0 && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                            <div className="font-bold uppercase tracking-wide mb-1">История правок</div>
                            <ul className="space-y-0.5 max-h-24 overflow-auto">
                                {getLessonHistory(tempItem.id, organizationId)
                                    .slice()
                                    .reverse()
                                    .slice(0, 8)
                                    .map((h, i) => (
                                        <li key={i}>
                                            {formatHistoryTime(h.at)} · {h.by}
                                            {h.summary ? ` · ${h.summary}` : ''}
                                        </li>
                                    ))}
                            </ul>
                        </div>
                    )}
                    <div>
                        <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Дни и уроки
                            </span>
                            <button
                                type="button"
                                className="ml-auto text-[10px] font-bold text-slate-400 hover:text-indigo-600"
                                onClick={() => setRepeatDays([...DAYS])}
                            >
                                вся неделя
                            </button>
                        </div>
                        <div className="grid grid-cols-5 gap-1.5">
                            {DAYS.map((day) => {
                                const on = repeatDays.includes(day);
                                return (
                                    <div
                                        key={day}
                                        className={`rounded-xl border p-1.5 text-center ${
                                            on
                                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                                                : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setRepeatDays((prev) =>
                                                    on ? prev.filter((d) => d !== day) : [...prev, day]
                                                )
                                            }
                                            className={`w-full text-xs font-black mb-1 ${
                                                on ? 'text-indigo-700 dark:text-indigo-200' : 'text-slate-500'
                                            }`}
                                        >
                                            {day}
                                        </button>
                                        <select
                                            disabled={!on}
                                            className="w-full border-0 bg-transparent text-[11px] font-bold text-center outline-none disabled:opacity-40 dark:text-white"
                                            value={dayPeriods[day] ?? tempItem.period ?? 1}
                                            onChange={(e) =>
                                                setDayPeriods((prev) => ({
                                                    ...prev,
                                                    [day]: Number(e.target.value)
                                                }))
                                            }
                                        >
                                            {(SHIFT_PERIODS[(tempItem.shift || selectedShift) as Shift] || []).map(
                                                (p) => (
                                                    <option key={p} value={p}>
                                                        {p} ур.
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {validationWarnings.length > 0 && (
                        <div className="bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 p-2 rounded-lg text-xs border border-orange-100 dark:border-orange-900">
                            {validationWarnings.map((w) => (
                                <div key={w} className="flex items-center gap-2">
                                    <Icon name="AlertTriangle" size={14} />
                                    {w}
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <MultiPick
                            label="Классы"
                            options={classes
                                .filter((c) => c.shift === selectedShift)
                                .map((c) => ({ value: c.id, label: c.name }))}
                            values={repeatClassIds}
                            onChange={(ids) => {
                                setRepeatClassIds(ids);
                                setTempItem({ ...tempItem, classId: ids[0] });
                                updateValidation({ ...tempItem, classId: ids[0] });
                            }}
                            placeholder="Класс…"
                        />
                        <MultiPick
                            label="Предметы"
                            options={subjects.map((s) => ({ value: s.id, label: s.name }))}
                            values={repeatSubjectIds}
                            onChange={(ids) => {
                                setRepeatSubjectIds(ids);
                                setTempItem({ ...tempItem, subjectId: ids[0] });
                                updateValidation({ ...tempItem, subjectId: ids[0] });
                            }}
                            placeholder="Предмет…"
                        />
                        <MultiPick
                            label="Учителя"
                            options={[
                                ...recommendedTeachers.map((t) => ({ value: t.id, label: t.name })),
                                ...otherTeachers.map((t) => ({ value: t.id, label: t.name }))
                            ]}
                            values={repeatTeacherIds}
                            onChange={(ids) => {
                                setRepeatTeacherIds(ids);
                                setTempItem({ ...tempItem, teacherId: ids[0] });
                            }}
                            placeholder="Учитель…"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                                Кабинет
                            </label>
                            <select
                                className="w-full border border-slate-200 dark:border-slate-600 px-2.5 py-2 rounded-xl text-sm outline-none bg-white dark:bg-slate-700 dark:text-white focus:border-indigo-500"
                                value={tempItem.roomId || ''}
                                onChange={(e) => {
                                    setTempItem({ ...tempItem, roomId: e.target.value });
                                    updateValidation({ ...tempItem, roomId: e.target.value });
                                }}
                            >
                                <option value="">Без кабинета</option>
                                {rooms.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        {r.name} ({r.capacity} мест)
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                                Группа / профиль
                            </label>
                            <input
                                className="w-full border border-slate-200 dark:border-slate-600 px-2.5 py-2 rounded-xl text-sm outline-none bg-white dark:bg-slate-700 dark:text-white focus:border-indigo-500"
                                placeholder="необязательно"
                                value={tempItem.direction || ''}
                                onChange={(e) => setTempItem({ ...tempItem, direction: e.target.value })}
                            />
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Mass Operations Modal */}
            <Modal
                isOpen={isMassOperationsModalOpen}
                onClose={() => setIsMassOperationsModalOpen(false)}
                title="Массовые операции с расписанием"
            >
                <div className="space-y-6">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Внимание: Эти операции необратимы без использования функции "Отменить" сразу после действия.
                    </p>

                    <div>
                        <h4 className="font-bold text-slate-800 dark:text-white mb-1">Очистить всё расписание</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                            Удаляет все уроки из расписания (все дни, все смены, все классы).
                        </p>
                        <button
                            onClick={() => handleMassClear('clearAll')}
                            className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition text-sm"
                        >
                            Очистить полностью
                        </button>
                    </div>

                    <div>
                        <h4 className="font-bold text-slate-800 dark:text-white mb-1">Очистить расписание на день</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                            Удаляет все уроки для выбранного дня недели.
                        </p>
                        <div className="flex gap-2">
                            <select
                                value={massOpSelectedDay}
                                onChange={(e) => setMassOpSelectedDay(e.target.value)}
                                className="border border-slate-200 dark:border-slate-600 rounded-xl p-2 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none w-full"
                            >
                                {DAYS.map((day) => (
                                    <option key={day} value={day}>
                                        {day}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            onClick={() => handleMassClear('clearDay', massOpSelectedDay)}
                            className="mt-2 px-4 py-2 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700 transition text-sm w-full sm:w-auto"
                        >
                            Очистить {massOpSelectedDay}
                        </button>
                    </div>

                    <div>
                        <h4 className="font-bold text-slate-800 dark:text-white mb-1">
                            Очистить расписание для класса
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                            Удаляет все уроки для выбранного класса.
                        </p>
                        <div className="flex gap-2">
                            <select
                                value={massOpSelectedClass}
                                onChange={(e) => setMassOpSelectedClass(e.target.value)}
                                className="border border-slate-200 dark:border-slate-600 rounded-xl p-2 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none w-full"
                            >
                                <option value="" disabled>
                                    Выберите класс
                                </option>
                                {classes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            onClick={() => {
                                if (massOpSelectedClass) handleMassClear('clearClass', undefined, massOpSelectedClass);
                            }}
                            disabled={!massOpSelectedClass}
                            className="mt-2 px-4 py-2 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition text-sm w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Очистить для класса
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={massOpConfirm.isOpen}
                onClose={() => setMassOpConfirm({ ...massOpConfirm, isOpen: false })}
                title="Подтверждение"
            >
                <p className="mb-6 text-slate-600 dark:text-slate-300">
                    Вы уверены? Это действие нельзя будет отменить через историю изменений.
                </p>
                <div className="flex justify-end gap-3">
                    <button
                        onClick={() => setMassOpConfirm({ ...massOpConfirm, isOpen: false })}
                        className="px-4 py-2 bg-slate-100 dark:bg-slate-700 rounded-lg font-bold text-slate-600 dark:text-slate-300"
                    >
                        Отмена
                    </button>
                    <button onClick={confirmMassClear} className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold">
                        Подтвердить
                    </button>
                </div>
            </Modal>

            {/* Save Conflict Confirmation Modal */}
            <Modal isOpen={saveConflictModalOpen} onClose={() => setSaveConflictModalOpen(false)} title="Обнаружены конфликты">
                <div className="space-y-4">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        ⚠️ Обнаружены конфликты: <span className="font-bold text-red-600">{saveConflictMessage}</span> уже заняты в это время.
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        Все равно сохранить урок?
                    </p>
                    <div className="flex justify-end gap-3">
                        <button
                            onClick={() => setSaveConflictModalOpen(false)}
                            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-bold hover:bg-slate-300 transition text-sm"
                        >
                            Отмена
                        </button>
                        <button
                            onClick={executeSaveItem}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition text-sm"
                        >
                            Сохранить
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Conflict Details Modal */}
            <Modal isOpen={conflictModalOpen} onClose={() => setConflictModalOpen(false)} title="Детали конфликта">
                <div className="space-y-4">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Следующие уроки пересекаются с выбранным элементом:
                    </p>
                    <div className="space-y-3">
                        {activeConflictDetails && activeConflictDetails.conflicts.length > 0 ? (
                            activeConflictDetails.conflicts.map((conflict, idx) => (
                                <div
                                    key={idx}
                                    className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 flex items-start gap-3"
                                >
                                    <Icon name="AlertTriangle" className="text-red-500 shrink-0 mt-0.5" size={18} />
                                    <div>
                                        <h4 className="font-bold text-red-700 dark:text-red-300 text-sm mb-1">
                                            {conflict.type}
                                        </h4>
                                        <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                                            {conflict.description}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-slate-400 py-4">Нет конфликтов</p>
                        )}
                    </div>
                    <div className="flex justify-end">
                        <button
                            onClick={() => setConflictModalOpen(false)}
                            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-bold hover:bg-slate-300 transition text-sm"
                        >
                            Закрыть
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Print Overlay */}
            {isPrintModalOpen && (
                <div className="fixed inset-0 z-[100] bg-white flex flex-col">
                    <div className="p-4 border-b flex justify-between items-center bg-slate-50 no-print">
                        <h2 className="font-bold text-lg text-slate-800">Печать расписания</h2>
                        <div className="flex gap-2">
                            <button
                                onClick={() => window.print()}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold flex items-center gap-2 hover:bg-indigo-700"
                            >
                                <Icon name="Printer" size={16} /> Печать
                            </button>
                            <button
                                onClick={() => setIsPrintModalOpen(false)}
                                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-bold hover:bg-slate-300"
                            >
                                Закрыть
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-auto p-8 custom-scrollbar">
                        <div className="max-w-[1100px] mx-auto">
                            <div className="text-center mb-6">
                                <h1 className="text-2xl font-black text-slate-800 uppercase">{printTitle}</h1>
                                <p className="text-slate-500 font-bold">{formatDateEuropean(new Date())}</p>
                            </div>

                            <table className="w-full border-collapse border border-slate-300 text-xs">
                                <thead>
                                    <tr>
                                        <th className="border border-slate-300 p-2 bg-slate-100 w-24 font-bold text-slate-700">
                                            {isWeeklyPrint
                                                ? 'Урок'
                                                : viewMode === 'week'
                                                    ? 'Урок'
                                                    : viewMode === 'class'
                                                        ? 'Класс'
                                                        : viewMode === 'teacher'
                                                            ? 'Учитель'
                                                            : 'Предмет'}
                                        </th>
                                        {printCols.map((c) => (
                                            <th
                                                key={c}
                                                className="border border-slate-300 p-2 bg-slate-100 text-center font-bold text-slate-700"
                                            >
                                                {isWeeklyPrint ? c : viewMode === 'week' ? c : `${c} урок`}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {printRows.map((row) => (
                                        <tr key={row.id}>
                                            <td className="border border-slate-300 p-2 font-bold bg-slate-50 text-slate-800">
                                                {row.name}
                                            </td>
                                            {printCols.map((colKey) => {
                                                const items = getPrintItems(row.id, colKey);
                                                return (
                                                    <td
                                                        key={colKey}
                                                        className="border border-slate-300 p-1 align-top h-20 bg-white"
                                                    >
                                                        {items.map((item) => {
                                                            const subj = subjectsById.get(item.subjectId);
                                                            const teach = teachersById.get(item.teacherId);
                                                            const cls = classesById.get(item.classId);
                                                            const room = roomsById.get(item.roomId || '');
                                                            const roomName = room ? room.name : item.roomId;

                                                            const isTeacherView = viewMode === 'teacher';
                                                            const isWeeklyTeacher = isWeeklyPrint && isTeacherView;
                                                            const isSubjectOrWeek =
                                                                viewMode === 'subject' || viewMode === 'week';

                                                            const mainText =
                                                                isSubjectOrWeek || isWeeklyTeacher
                                                                    ? cls?.name
                                                                    : subj?.name;
                                                            const subText = isTeacherView ? cls?.name : teach?.name;

                                                            return (
                                                                <div key={item.id} className="mb-1">
                                                                    <div className="font-bold text-slate-900 text-[11px] leading-tight">
                                                                        {mainText}
                                                                        {item.direction && ` (${item.direction})`}
                                                                    </div>
                                                                    <div className="text-[9px] text-slate-600 flex justify-between items-center mt-0.5">
                                                                        <span>{subText}</span>
                                                                        {roomName && (
                                                                            <span className="border px-1 rounded bg-slate-50 border-slate-200">
                                                                                {roomName}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
