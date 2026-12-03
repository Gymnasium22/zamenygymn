import React, { useState, useRef, useEffect } from 'react';
import { useStaticData } from '../context/DataContext';
import DOMPurify from 'dompurify';
import { DateInput } from '../components/DateInput';
import { Icon } from '../components/Icons';
import { Modal, useToast } from '../components/UI';
import { Shift, SHIFT_PERIODS, Bell } from '../types';
import { formatDateEuropean, formatTimeHM } from '../utils/helpers';
import { exportService } from '../services/exportService';
import { DEFAULT_BELLS } from '../constants';
import { generateId, formatDateISO } from '../utils/helpers';
import { findShortDayPreset, isShortDayOn } from '../utils/bellsForDate';
import { parseTelegramChatIds } from '../utils/telegramChatIds';
import { logger } from '../utils/logger';


// Helper functions for time manipulation
const timeToMin = (t: string) => {
    if (!t) return 0;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
};

const minToTime = (m: number) => {
    let h = Math.floor(m / 60);
    const min = m % 60;
    if (h >= 24) h -= 24;
    if (h < 0) h += 24;
    return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
};

// Ключ для локального состояния инпута времени
const getTimeKey = (shift: Shift, period: number, field: 'start' | 'end') => `${shift}_${period}_${field}`;

// Преобразование введённых цифр в формат HH:MM (используется на blur)
const formatDigitsToTime = (raw: string, fallback: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (!digits) return fallback;

    let hours = 0;
    let minutes = 0;

    if (digits.length <= 2) {
        hours = Number(digits);
        minutes = 0;
    } else if (digits.length === 3) {
        hours = Number(digits.slice(0, 2));
        minutes = Number(digits[2]) * 10;
    } else {
        hours = Number(digits.slice(0, 2));
        minutes = Number(digits.slice(2, 4));
    }

    if (hours > 23) hours = 23;
    if (minutes > 59) minutes = 59;

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const ShiftTimeline = ({
    shift,
    currentPresetBells,
    bulkShiftSchedule,
    bulkSetDuration,
    handleBellChange,
    toggleBellCancellation,
    timeInputs,
    setTimeInputValue
}: {
    shift: Shift;
    currentPresetBells: Bell[];
    bulkShiftSchedule: (shift: Shift, minutes: number) => void;
    bulkSetDuration: (shift: Shift, duration: number) => void;
    handleBellChange: (shift: string, period: number, field: 'start' | 'end', value: string) => void;
    toggleBellCancellation: (shift: string, period: number) => void;
    timeInputs: Record<string, string>;
    setTimeInputValue: (key: string, value: string) => void;
}) => {
    const periods = SHIFT_PERIODS[shift];
    const shiftBells = currentPresetBells.filter((b) => b.shift === shift && b.day === 'default');

    return (
        <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col h-full">
            <div
                className={`p-4 font-bold text-lg text-white text-center bg-gradient-to-r ${shift === Shift.First ? 'from-indigo-600 to-indigo-700' : 'from-purple-600 to-purple-700'}`}
            >
                {shift}
            </div>

            <div className="bg-slate-50 dark:bg-slate-700/50 p-2 flex justify-center gap-2 border-b border-slate-200 dark:border-slate-600">
                <button
                    onClick={() => bulkShiftSchedule(shift, -5)}
                    className="px-2 py-1 text-xs font-bold text-slate-500 hover:bg-white dark:hover:bg-slate-600 rounded shadow-sm border border-slate-200 dark:border-slate-500"
                >
                    -5 мин
                </button>
                <button
                    onClick={() => bulkShiftSchedule(shift, 5)}
                    className="px-2 py-1 text-xs font-bold text-slate-500 hover:bg-white dark:hover:bg-slate-600 rounded shadow-sm border border-slate-200 dark:border-slate-500"
                >
                    +5 мин
                </button>
                <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                <button
                    onClick={() => bulkSetDuration(shift, 45)}
                    className="px-2 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded border border-indigo-200 dark:border-indigo-800"
                >
                    45 мин
                </button>
                <button
                    onClick={() => bulkSetDuration(shift, 40)}
                    className="px-2 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded border border-indigo-200 dark:border-indigo-800"
                >
                    40 мин
                </button>
            </div>

            <div className="p-4 space-y-2 relative flex-1 overflow-y-auto custom-scrollbar">
                <div className="absolute left-[2.85rem] top-4 bottom-4 w-0.5 bg-slate-200 dark:bg-slate-700 z-0"></div>

                {periods.map((period, index) => {
                    const bell = (shiftBells.find((b) => b.period === period) || {
                        start: '00:00',
                        end: '00:00',
                        cancelled: false
                    }) as Bell;
                    const startKey = getTimeKey(shift, period, 'start');
                    const endKey = getTimeKey(shift, period, 'end');
                    const startValue = timeInputs[startKey] ?? bell.start;
                    const endValue = timeInputs[endKey] ?? bell.end;
                    const prevBell = index > 0 ? shiftBells.find((b) => b.period === periods[index - 1]) : null;

                    const hasOverlap = !!(prevBell && timeToMin(bell.start) < timeToMin(prevBell.end));
                    const isInvalid = timeToMin(bell.end) <= timeToMin(bell.start);

                    let breakDuration = 0;
                    if (prevBell) {
                        breakDuration = timeToMin(bell.start) - timeToMin(prevBell.end);
                    }

                    return (
                        <React.Fragment key={period}>
                            {index > 0 && (
                                <div className="flex items-center gap-4 relative z-10 my-1">
                                    <div className="w-12 flex justify-center">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-500"></div>
                                    </div>
                                    <div
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${breakDuration < 5 ? 'bg-red-100 text-red-600' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}
                                    >
                                        <Icon name="Coffee" size={10} />
                                        {breakDuration} мин
                                    </div>
                                </div>
                            )}

                            <div
                                className={`relative z-10 flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                                    bell.cancelled
                                        ? 'bg-[linear-gradient(45deg,#fef2f2_25%,#fee2e2_25%,#fee2e2_50%,#fef2f2_50%,#fef2f2_75%,#fee2e2_75%,#fee2e2_100%)] bg-[length:20px_20px] border-red-200 dark:border-red-900/50'
                                        : 'bg-white dark:bg-slate-700/30 border-slate-100 dark:border-slate-600 hover:border-indigo-200 dark:hover:border-indigo-500'
                                }`}
                            >
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-lg shadow-sm border-2 ${
                                        bell.cancelled
                                            ? 'bg-white text-red-400 border-red-100'
                                            : 'bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-600 dark:to-slate-700 text-slate-600 dark:text-slate-300 border-white dark:border-slate-500'
                                    }`}
                                >
                                    {period}
                                </div>

                                {bell.cancelled ? (
                                    <div className="flex-1 flex items-center justify-between">
                                        <span className="text-red-500 font-bold uppercase text-xs tracking-wider bg-white/80 px-2 py-1 rounded">
                                            Урок снят
                                        </span>
                                        <button
                                            onClick={() => toggleBellCancellation(shift, period)}
                                            className="p-2 bg-white text-emerald-600 hover:bg-emerald-50 rounded-lg transition shadow-sm"
                                        >
                                            <Icon name="RotateCcw" size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={startValue}
                                                    inputMode="numeric"
                                                    maxLength={5}
                                                    placeholder="чч:мм"
                                                    onChange={(e) => {
                                                        const next = e.target.value.replace(/[^\d:]/g, '').slice(0, 5);
                                                        setTimeInputValue(startKey, next);
                                                    }}
                                                    onBlur={() => {
                                                        const formatted = formatDigitsToTime(startValue, bell.start);
                                                        setTimeInputValue(startKey, formatted);
                                                        if (formatted !== bell.start) {
                                                            handleBellChange(shift, period, 'start', formatted);
                                                        }
                                                    }}
                                                    className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-lg px-2 py-1 text-center font-mono font-bold text-lg outline-none focus:ring-2 focus:ring-indigo-500 ${
                                                        hasOverlap
                                                            ? 'border-red-500 text-red-600'
                                                            : 'border-slate-200 dark:border-slate-600 dark:text-white'
                                                    }`}
                                                />
                                                {hasOverlap && (
                                                    <div className="absolute -top-2 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                                )}
                                            </div>
                                            <span className="text-slate-300 dark:text-slate-600 font-bold">-</span>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={endValue}
                                                    inputMode="numeric"
                                                    maxLength={5}
                                                    placeholder="чч:мм"
                                                    onChange={(e) => {
                                                        const next = e.target.value.replace(/[^\d:]/g, '').slice(0, 5);
                                                        setTimeInputValue(endKey, next);
                                                    }}
                                                    onBlur={() => {
                                                        const formatted = formatDigitsToTime(endValue, bell.end);
                                                        setTimeInputValue(endKey, formatted);
                                                        if (formatted !== bell.end) {
                                                            handleBellChange(shift, period, 'end', formatted);
                                                        }
                                                    }}
                                                    className={`w-full bg-slate-50 dark:bg-slate-800 border rounded-lg px-2 py-1 text-center font-mono font-bold text-lg outline-none focus:ring-2 focus:ring-indigo-500 ${
                                                        isInvalid
                                                            ? 'border-red-500 text-red-600'
                                                            : 'border-slate-200 dark:border-slate-600 dark:text-white'
                                                    }`}
                                                />
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => toggleBellCancellation(shift, period)}
                                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-slate-50 dark:hover:bg-slate-600 rounded-lg transition"
                                        >
                                            <Icon name="X" size={16} />
                                        </button>
                                    </>
                                )}
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
};

export const BellsPage = () => {
    const { settings, privateSettings, saveStaticData } = useStaticData();
    const { addToast } = useToast();

    const [selectedPresetId, setSelectedPresetId] = useState<string>('preset_normal');
    const [currentPresetBells, setCurrentPresetBells] = useState<Bell[]>([]);
    const [timeInputs, setTimeInputs] = useState<Record<string, string>>({});
    const [activeBellShift, setActiveBellShift] = useState<Shift>(Shift.First);

    const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
    const [newPresetName, setNewPresetName] = useState('');

    const [shortDayHint, setShortDayHint] = useState<string | null>(null);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [exportDate, setExportDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [exportShift, setExportShift] = useState<'both' | Shift>('both');
    const [isSendingTelegram, setIsSendingTelegram] = useState(false);
    const exportRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const today = formatDateISO();
        if (!isShortDayOn(today, settings.calendarEvents)) {
            setShortDayHint(null);
            return;
        }
        const preset = findShortDayPreset(settings);
        setShortDayHint(preset?.name || 'сокращённый (пресет не найден — создайте режим с «сокращ» в названии)');
        if (preset) setSelectedPresetId(preset.id);
    }, [settings]);

    // Initialize bells on load
    useEffect(() => {
        if (settings.bellPresets && settings.bellPresets.length > 0) {
            const preset = settings.bellPresets.find((p) => p.id === selectedPresetId);
            if (preset) {
                setCurrentPresetBells(preset.bells);
                setTimeInputs({});
                return;
            }
        }
        setCurrentPresetBells(DEFAULT_BELLS);
        setTimeInputs({});
    }, [selectedPresetId, settings.bellPresets]);

    const setTimeInputValue = (key: string, value: string) => {
        setTimeInputs((prev) => ({ ...prev, [key]: value }));
    };

    const handleBellChange = (shift: string, period: number, field: 'start' | 'end', value: string) => {
        const newBells = [...currentPresetBells];
        let idx = newBells.findIndex((b) => b.shift === shift && b.period === period && b.day === 'default');

        if (idx === -1) {
            newBells.push({ shift, period, [field]: value, start: '00:00', end: '00:00', day: 'default' } as Bell);
            idx = newBells.length - 1;
        }

        const currentBell = newBells[idx];

        if (field === 'start') {
            const oldStart = timeToMin(currentBell.start);
            const oldEnd = timeToMin(currentBell.end);
            const duration = oldEnd - oldStart;

            const newStartMin = timeToMin(value);
            const newEndMin = newStartMin + (duration > 0 ? duration : 45);

            newBells[idx] = { ...currentBell, start: value, end: minToTime(newEndMin) };
        } else {
            newBells[idx] = { ...currentBell, end: value };
        }

        setCurrentPresetBells(newBells);
    };

    const toggleBellCancellation = (shift: string, period: number) => {
        const newBells = [...currentPresetBells];
        const idx = newBells.findIndex((b) => b.shift === shift && b.period === period && b.day === 'default');

        if (idx >= 0) {
            newBells[idx] = { ...newBells[idx], cancelled: !newBells[idx].cancelled };
        } else {
            newBells.push({ shift, period, start: '00:00', end: '00:00', day: 'default', cancelled: true } as Bell);
        }
        setCurrentPresetBells(newBells);
    };

    const bulkShiftSchedule = (shift: Shift, minutes: number) => {
        const newBells = currentPresetBells.map((b) => {
            if (b.shift !== shift) return b;
            const start = timeToMin(b.start) + minutes;
            const end = timeToMin(b.end) + minutes;
            return { ...b, start: minToTime(start), end: minToTime(end) };
        });
        setCurrentPresetBells(newBells);
    };

    const bulkSetDuration = (shift: Shift, duration: number) => {
        const newBells = currentPresetBells.map((b) => {
            if (b.shift !== shift) return b;
            const start = timeToMin(b.start);
            return { ...b, end: minToTime(start + duration) };
        });
        setCurrentPresetBells(newBells);
    };

    const savePreset = async () => {
        const presets = [...(settings.bellPresets || [])];
        const index = presets.findIndex((p) => p.id === selectedPresetId);

        if (index >= 0) {
            presets[index] = { ...presets[index], bells: currentPresetBells };
        } else {
            presets.push({
                id: selectedPresetId,
                name: newPresetName || 'Новый режим',
                bells: currentPresetBells
            });
        }

        await saveStaticData({ settings: { ...settings, bellPresets: presets } });
        addToast({ type: 'success', title: 'Успешно', message: 'Пресет сохранен!' });
    };

    const createNewPreset = () => {
        setNewPresetName('');
        setIsPresetModalOpen(true);
    };

    const duplicatePreset = () => {
        const currentPreset = settings.bellPresets?.find((p) => p.id === selectedPresetId);
        setNewPresetName((currentPreset?.name || 'Копия') + ' (Копия)');
        setIsPresetModalOpen(true);
    };

    const confirmCreatePreset = async () => {
        if (!newPresetName) return;
        const newId = `preset_${generateId()}`;
        const presets = [...(settings.bellPresets || [])];

        presets.push({
            id: newId,
            name: newPresetName,
            bells: JSON.parse(JSON.stringify(currentPresetBells))
        });

        await saveStaticData({ settings: { ...settings, bellPresets: presets } });
        setSelectedPresetId(newId);
        setIsPresetModalOpen(false);
    };

    const deletePreset = async () => {
        if (selectedPresetId === 'preset_normal') {
            addToast({ type: 'danger', title: 'Ошибка', message: 'Нельзя удалить базовый пресет.' });
            return;
        }
        if (!window.confirm('Удалить этот режим звонков?')) return;

        const presets = (settings.bellPresets || []).filter((p) => p.id !== selectedPresetId);
        const nextId = presets[0]?.id || 'preset_normal';
        setSelectedPresetId(nextId);

        await saveStaticData({ settings: { ...settings, bellPresets: presets } });
    };

    const applyPreset = async () => {
        if (
            window.confirm(
                `Применить режим звонков "${
                    settings.bellPresets?.find((p) => p.id === selectedPresetId)?.name
                }" для всего расписания?`
            )
        ) {
            await saveStaticData({ bellSchedule: currentPresetBells });
            addToast({ type: 'success', title: 'Успешно', message: 'Режим звонков применен!' });
        }
    };

    const exportShifts = exportShift === 'both' ? [Shift.First, Shift.Second] : [exportShift];
    const exportShiftLabel = exportShift === 'both' ? 'Обе смены' : exportShift;
    const exportShiftSuffix = exportShift === 'both' ? '' : `_${exportShift.replace(/\s/g, '_')}`;

    const getExportContent = () => {
        const safeExportDate = exportDate ? escapeHtml(formatDateEuropean(exportDate)) : '';
        const badge = (period: number, cancelled: boolean) => `
            <table cellpadding="0" cellspacing="0" style="width:40px; height:40px; border-collapse:collapse; background:${cancelled ? '#fee2e2' : '#e2e8f0'}; border-radius:20px;">
                <tr>
                    <td style="width:40px; height:40px; text-align:center; vertical-align:middle; color:${cancelled ? '#991b1b' : '#475569'}; font-weight:700; font-size:18px; line-height:18px; font-family:Arial, sans-serif; padding:0;">${period}</td>
                </tr>
            </table>`;
        const row = (period: number, bell: { start: string; end: string; cancelled?: boolean }) => {
            const shell = bell.cancelled
                ? 'background:#fef2f2; border:1px solid #fecaca;'
                : 'background:#f8fafc; border:1px solid #e2e8f0;';
            const middle = bell.cancelled
                ? `<td style="vertical-align:middle; text-align:left; padding:0 0 0 12px; color:#dc2626; font-weight:700; font-size:14px; line-height:18px; font-family:Arial, sans-serif;">УРОК СНЯТ</td>`
                : `
                    <td style="vertical-align:middle; text-align:left; width:110px; padding:0 0 0 8px; color:#0f172a; font-weight:700; font-size:26px; line-height:26px; font-family:Arial, sans-serif;">${escapeHtml(bell.start)}</td>
                    <td style="vertical-align:middle; text-align:center; width:28px; color:#94a3b8; font-size:22px; line-height:22px; font-family:Arial, sans-serif;">—</td>
                    <td style="vertical-align:middle; text-align:right; width:110px; color:#0f172a; font-weight:700; font-size:26px; line-height:26px; font-family:Arial, sans-serif;">${escapeHtml(bell.end)}</td>`;
            return `
                <tr>
                    <td style="padding:0 0 10px 0;">
                        <table cellpadding="0" cellspacing="0" style="width:100%; border-collapse:separate; border-spacing:0; ${shell} border-radius:10px;">
                            <tr>
                                <td style="padding:8px 12px;">
                                    <table cellpadding="0" cellspacing="0" style="width:100%; border-collapse:collapse;">
                                        <tr>
                                            <td style="width:40px; vertical-align:middle; padding:0;">${badge(period, !!bell.cancelled)}</td>
                                            ${middle}
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>`;
        };

        const column = (shift: Shift) => {
            const shiftBells = currentPresetBells.filter((b) => b.shift === shift);
            const headerBg = shift === Shift.First ? '#4f46e5' : '#7c3aed';
            const lessons = SHIFT_PERIODS[shift]
                .map((period) => {
                    const bell = shiftBells.find((b) => b.period === period && b.day === 'default') || {
                        start: '00:00',
                        end: '00:00',
                        cancelled: false
                    };
                    return row(period, bell);
                })
                .join('');
            return `
                <table cellpadding="0" cellspacing="0" style="width:100%; border-collapse:separate; border-spacing:0; background:#ffffff; border:2px solid #e2e8f0; border-radius:16px;">
                    <tr>
                        <td style="background:${headerBg}; color:#ffffff; text-align:center; font-weight:700; font-size:16px; line-height:20px; font-family:Arial, sans-serif; padding:14px 12px; text-transform:uppercase;">
                            ${escapeHtml(shift)}
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:16px 16px 6px 16px;">
                            <table cellpadding="0" cellspacing="0" style="width:100%; border-collapse:collapse;">
                                ${lessons}
                            </table>
                        </td>
                    </tr>
                </table>`;
        };

        const isSingleShift = exportShifts.length === 1;
        return `
            <div style="font-family: Arial, sans-serif; padding: 16px 36px 24px 36px; background:#ffffff; width:${isSingleShift ? '520px' : '1000px'}; color:#1e293b; box-sizing:border-box;">
                <table cellpadding="0" cellspacing="0" style="width:100%; border-collapse:collapse; margin-bottom:22px;">
                    <tr>
                        <td style="text-align:center; padding:8px 0 0 0;">
                            <div style="font-size:30px; font-weight:700; line-height:36px; color:#1e293b; text-transform:uppercase; font-family:Arial, sans-serif;">Расписание звонков</div>
                            ${
                                exportDate
                                    ? `<div style="font-size:18px; line-height:24px; color:#64748b; font-weight:700; margin-top:6px; font-family:Arial, sans-serif;">на ${safeExportDate}</div>`
                                    : ''
                            }
                            <div style="height:6px; width:80px; background:#4f46e5; margin:14px auto 0 auto; border-radius:4px;"></div>
                        </td>
                    </tr>
                </table>
                <table cellpadding="0" cellspacing="0" style="width:100%; border-collapse:separate; border-spacing:${isSingleShift ? '0' : '28px 0'};">
                    <tr>
                        ${exportShifts
                            .map(
                                (shift) =>
                                    `<td style="width:${isSingleShift ? '100%' : '50%'}; vertical-align:top;">${column(shift)}</td>`
                            )
                            .join('')}
                    </tr>
                </table>
                <table cellpadding="0" cellspacing="0" style="width:100%; border-collapse:collapse; margin-top:28px; border-top:2px solid #e2e8f0;">
                    <tr>
                        <td style="padding-top:14px; vertical-align:bottom; text-align:left;">
                            <div style="font-size:12px; line-height:16px; font-weight:700; color:#64748b; text-transform:uppercase; font-family:Arial, sans-serif;">Утверждаю</div>
                            <div style="font-size:13px; line-height:18px; font-weight:700; color:#0f172a; margin-top:4px; font-family:Arial, sans-serif;">Директор гимназии</div>
                        </td>
                        <td style="padding-top:14px; vertical-align:bottom; text-align:right; width:220px;">
                            <div style="border-bottom:2px solid #94a3b8; width:180px; height:18px; margin-left:auto;"></div>
                            <div style="font-size:10px; line-height:14px; color:#94a3b8; text-transform:uppercase; margin-top:4px; font-family:Arial, sans-serif;">подпись</div>
                        </td>
                    </tr>
                </table>
            </div>
        `;
    };

    const exportBellsToPng = async () => {
        if (!exportRef.current) return;
        const preset = settings.bellPresets?.find((p) => p.id === selectedPresetId);
        await exportService.captureAndDownloadPng(exportRef.current, `Звонки_${preset?.name || 'Расписание'}${exportShiftSuffix}.png`);
    };

    const sendBellsToTelegram = async () => {
        if (!exportRef.current) return;
        if (!privateSettings.telegramToken) {
            addToast({ type: 'warning', title: 'Ошибка', message: 'Telegram не настроен: нет токена бота' });
            return;
        }
        const chatIds = parseTelegramChatIds(settings.telegramTemplates?.substitutionChatIds);
        if (chatIds.length === 0) {
            addToast({
                type: 'warning',
                title: 'Куда слать?',
                message: 'В Настройках → Интеграции укажите Chat ID для замен — туда же уйдёт картинка звонков.'
            });
            return;
        }
        const preset = settings.bellPresets?.find((p) => p.id === selectedPresetId);
        const dateStr = exportDate ? formatDateEuropean(exportDate) : '';
        const fileName = `Звонки_${preset?.name || 'Расписание'}${exportShiftSuffix}.png`;
        const caption = [`Расписание звонков`, exportShiftLabel, preset?.name, dateStr].filter(Boolean).join(' · ');
        setIsSendingTelegram(true);
        try {
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const blob = await exportService.capturePngBlob(exportRef.current);
            for (const chatId of chatIds) {
                await exportService.sendTelegramPhoto(privateSettings.telegramToken, chatId, blob, fileName, caption);
            }
            addToast({
                type: 'success',
                title: 'Отправлено',
                message: `Картинка звонков ушла в ${chatIds.length} чат(а)`
            });
        } catch (e) {
            logger.error(e);
            addToast({ type: 'danger', title: 'Ошибка', message: `Не удалось отправить: ${e}` });
        } finally {
            setIsSendingTelegram(false);
        }
    };

    const exportBellsToPdf = async () => {
        if (!exportRef.current) return;
        const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
            import('html2canvas'),
            import('jspdf')
        ]);
        const canvas = await html2canvas(exportRef.current, { scale: 2, backgroundColor: '#ffffff' });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const width = pdf.internal.pageSize.getWidth();
        const height = (canvas.height * width) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, width, height);
        const preset = settings.bellPresets?.find((p) => p.id === selectedPresetId);
        pdf.save(`Звонки_${preset?.name || 'Расписание'}${exportShiftSuffix}.pdf`);
    };

    const exportBellsToExcel = () => {
        const preset = settings.bellPresets?.find((p) => p.id === selectedPresetId);
        let content = exportService.getApprovalBlock();

        content += `
            <table>
                <tr><td colspan="4" class="title-main">РАСПИСАНИЕ ЗВОНКОВ</td></tr>
                ${exportDate ? `<tr><td colspan="4" class="title-sub">на ${formatDateEuropean(exportDate)}</td></tr>` : ''}
                <tr><td colspan="4" class="title-sub">Режим: ${escapeHtml(preset?.name || 'Обычный')}</td></tr>
                <tr class="empty-row"><td colspan="4" style="border:none"></td></tr>
                <tr class="header">
                    <th>Смена</th>
                    <th>Урок №</th>
                    <th>Время начала</th>
                    <th>Время окончания</th>
                </tr>
        `;

        exportShifts.forEach((shift) => {
            const shiftName = shift === Shift.First ? '1-я смена' : '2-я смена';

            SHIFT_PERIODS[shift].forEach((period, index) => {
                const bell =
                    currentPresetBells.find((b) => b.shift === shift && b.period === period && b.day === 'default') ||
                    ({ start: '00:00', end: '00:00', cancelled: false } as Bell);

                content += `
                    <tr>
                        ${index === 0 ? `<td rowspan="${SHIFT_PERIODS[shift].length}" class="font-bold text-center">${shiftName}</td>` : ''}
                        <td class="text-center">${period}</td>
                        ${
                            bell.cancelled
                                ? `<td colspan="2" style="background-color: #fef2f2; color: #dc2626; text-align: center; font-weight: bold;">УРОК СНЯТ</td>`
                                : `<td class="text-center">${escapeHtml(bell.start)}</td><td class="text-center">${escapeHtml(bell.end)}</td>`
                        }
                    </tr>
                `;
            });

            content += '<tr class="empty-row"><td colspan="4" style="border:none"></td></tr>';
        });

        content += `
                <tr class="empty-row"><td colspan="4" style="border:none"></td></tr>
                <tr>
                    <td colspan="4" class="footer-block">
                        Экспортировано: ${formatDateEuropean(new Date())} в ${formatTimeHM(new Date())}
                    </td>
                </tr>
            </table>
        `;

        const dateStr = exportDate ? `_${formatDateEuropean(exportDate).replace(/\./g, '-')}` : '';
        exportService.saveAsExcel(content, `Расписание_звонков_${preset?.name || 'Обычное'}${dateStr}`);
    };

    return (
        <div className="max-w-7xl mx-auto w-full h-full flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 shrink-0 app-mobile-page-head">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-md">
                        <Icon name="Bell" size={22} />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800 dark:text-white">Режимы звонков</h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Управление расписанием звонков и экспорт документов
                        </p>
                    </div>
                </div>
            </div>
            {shortDayHint && (
                <div className="mb-4 px-4 py-2.5 rounded-xl bg-cyan-50 dark:bg-cyan-900/20 text-cyan-800 dark:text-cyan-200 text-sm font-semibold border border-cyan-100 dark:border-cyan-800">
                    Сегодня в календаре сокращённый день — показан режим «{shortDayHint}». Виджет звонков на рабочем столе тоже переключается.
                </div>
            )}

            <div className="flex-1 overflow-y-auto pb-20 custom-scrollbar pr-2">
                <div className="flex flex-col gap-6">
                    {/* Presets & Main Actions */}
                    <div className="bg-white dark:bg-dark-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col gap-4 sticky top-0 z-20">
                        {/* Header row with preset count and action buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                                    Режим звонков
                                </span>
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                                    {(settings.bellPresets || []).length}
                                </span>
                            </div>
                            <div className="flex gap-2 flex-wrap items-center justify-start sm:justify-end">
                                <button
                                    onClick={savePreset}
                                    className="px-3 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900 rounded-xl font-bold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition text-sm flex items-center gap-1.5"
                                >
                                    <Icon name="Save" size={16} /> Сохранить
                                </button>
                                <button
                                    onClick={applyPreset}
                                    className="px-3 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 dark:shadow-none text-sm flex items-center gap-1.5"
                                >
                                    <Icon name="CheckCircle" size={16} /> Применить
                                </button>
                                <button
                                    onClick={() => setIsExportModalOpen(true)}
                                    className="px-3 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 dark:shadow-none text-sm flex items-center gap-1.5"
                                >
                                    <Icon name="Printer" size={16} /> Экспорт
                                </button>
                            </div>
                        </div>

                        {/* Preset pills with wrap */}
                        <div className="flex flex-wrap gap-2">
                            {(settings.bellPresets || []).map((p) => (
                                <div
                                    key={p.id}
                                    onClick={() => setSelectedPresetId(p.id)}
                                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border transition-all cursor-pointer group select-none ${
                                        selectedPresetId === p.id
                                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                                            : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-600'
                                    }`}
                                    title={p.name}
                                >
                                    <span className="text-sm font-bold truncate max-w-[140px]">{p.name}</span>
                                    {selectedPresetId === p.id && (
                                        <div className="flex items-center gap-0.5 border-l border-indigo-400 pl-1.5 ml-0.5">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    duplicatePreset();
                                                }}
                                                className="text-indigo-100 hover:text-white p-1 rounded hover:bg-indigo-500/50 transition-colors"
                                                title="Дублировать"
                                            >
                                                <Icon name="Copy" size={13} />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deletePreset();
                                                }}
                                                className="text-indigo-200 hover:text-red-200 p-1 rounded hover:bg-red-500/20 transition-colors"
                                                title="Удалить"
                                            >
                                                <Icon name="Trash2" size={13} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                            <button
                                onClick={createNewPreset}
                                className="flex items-center gap-1 px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl border border-transparent hover:border-slate-300 dark:hover:border-slate-500 transition text-sm font-bold"
                                title="Создать новый"
                            >
                                <Icon name="Plus" size={16} /> Новый
                            </button>
                        </div>
                    </div>

                    {/* Mobile Shift Toggle */}
                    <div className="lg:hidden flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl">
                        <button
                            onClick={() => setActiveBellShift(Shift.First)}
                            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                                activeBellShift === Shift.First
                                    ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white'
                                    : 'text-slate-500 dark:text-slate-400'
                            }`}
                        >
                            1 смена
                        </button>
                        <button
                            onClick={() => setActiveBellShift(Shift.Second)}
                            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                                activeBellShift === Shift.Second
                                    ? 'bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white'
                                    : 'text-slate-500 dark:text-slate-400'
                            }`}
                        >
                            2 смена
                        </button>
                    </div>

                    {/* Main Editor Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                        <div className={`${activeBellShift === Shift.First ? 'block' : 'hidden lg:block'}`}>
                            <ShiftTimeline
                                shift={Shift.First}
                                currentPresetBells={currentPresetBells}
                                bulkShiftSchedule={bulkShiftSchedule}
                                bulkSetDuration={bulkSetDuration}
                                handleBellChange={handleBellChange}
                                toggleBellCancellation={toggleBellCancellation}
                                timeInputs={timeInputs}
                                setTimeInputValue={setTimeInputValue}
                            />
                        </div>

                        <div className={`${activeBellShift === Shift.Second ? 'block' : 'hidden lg:block'}`}>
                            <ShiftTimeline
                                shift={Shift.Second}
                                currentPresetBells={currentPresetBells}
                                bulkShiftSchedule={bulkShiftSchedule}
                                bulkSetDuration={bulkSetDuration}
                                handleBellChange={handleBellChange}
                                toggleBellCancellation={toggleBellCancellation}
                                timeInputs={timeInputs}
                                setTimeInputValue={setTimeInputValue}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* New Preset Modal */}
            <Modal isOpen={isPresetModalOpen} onClose={() => setIsPresetModalOpen(false)} title="Новый режим звонков">
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                            Название режима
                        </label>
                        <input
                            className="w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
                            placeholder="Например: Праздничный (30 мин)"
                            value={newPresetName}
                            onChange={(e) => setNewPresetName(e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="flex justify-end pt-2">
                        <button
                            onClick={confirmCreatePreset}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-bold"
                        >
                            Создать
                        </button>
                    </div>
                </div>
            </Modal>

            {/* EXPORT PREVIEW MODAL */}
            <Modal
                isOpen={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                title="Экспорт расписания звонков"
                maxWidth="max-w-6xl"
            >
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50 dark:bg-slate-700/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-600">
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-4">
                                <label className="text-sm font-bold text-slate-600 dark:text-slate-300">
                                    Дата для документа:
                                </label>
                                <DateInput
                                    value={exportDate}
                                    onChange={setExportDate}
                                    className="border border-slate-200 dark:border-slate-600 p-2 rounded-xl text-sm font-bold bg-white dark:bg-slate-800 dark:text-white"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-slate-600 dark:text-slate-300 mr-2">Смена:</span>
                                {([
                                    ['both', 'Обе смены'],
                                    [Shift.First, '1 смена'],
                                    [Shift.Second, '2 смена']
                                ] as const).map(([value, label]) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setExportShift(value)}
                                        aria-pressed={exportShift === value}
                                        className={`px-3 py-2 rounded-xl text-sm font-bold transition ${
                                            exportShift === value
                                                ? 'bg-indigo-600 text-white shadow-sm'
                                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:border-indigo-400'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex gap-2 flex-wrap justify-center">
                            <button
                                onClick={exportBellsToPng}
                                className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition flex items-center gap-2 text-sm shadow-lg shadow-emerald-200 dark:shadow-none"
                            >
                                <Icon name="Image" size={18} /> Скачать PNG
                            </button>
                            <button
                                type="button"
                                onClick={() => void sendBellsToTelegram()}
                                disabled={isSendingTelegram}
                                className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition flex items-center gap-2 text-sm shadow-lg shadow-blue-200 dark:shadow-none disabled:opacity-50"
                                aria-label="Отправить PNG звонков в Telegram"
                            >
                                {isSendingTelegram ? (
                                    <Icon name="Loader" className="animate-spin" size={18} />
                                ) : (
                                    <Icon name="Send" size={18} />
                                )}
                                Telegram
                            </button>
                            <button
                                onClick={exportBellsToPdf}
                                className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition flex items-center gap-2 text-sm shadow-lg shadow-red-200 dark:shadow-none"
                            >
                                <Icon name="FileSpreadsheet" size={18} /> Скачать PDF
                            </button>
                            <button
                                onClick={exportBellsToExcel}
                                className="px-4 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition flex items-center gap-2 text-sm shadow-lg shadow-green-200 dark:shadow-none"
                            >
                                <Icon name="Table" size={18} /> Скачать Excel
                            </button>
                        </div>
                    </div>

                    <div className="overflow-auto bg-slate-200 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-300 dark:border-slate-700 flex justify-center">
                        <div ref={exportRef} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(getExportContent(), { USE_PROFILES: { html: true } }) }} />
                    </div>
                </div>
            </Modal>
        </div>
    );
};
