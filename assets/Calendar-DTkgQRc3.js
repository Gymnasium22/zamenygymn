import { r as reactExports, j as jsxRuntimeExports, I as Icon, M as Modal, D as DateInput, g as generateId, u as useStaticData, c as useAuth, b as useToast, L as safeLocalStorageGet, ac as safeLocalStorageSet } from './index-B6Tg9B4e.js';

const EVENT_COLORS = {
  holiday: "bg-red-500 text-white border-red-600 shadow-sm shadow-red-500/20",
  celebration: "bg-pink-500 text-white border-pink-600 shadow-sm shadow-pink-500/20",
  exam: "bg-amber-500 text-white border-amber-600 shadow-sm shadow-amber-500/20",
  meeting: "bg-sky-500 text-white border-sky-600 shadow-sm shadow-sky-500/20",
  event: "bg-violet-500 text-white border-violet-600 shadow-sm shadow-violet-500/20",
  short_day: "bg-cyan-500 text-white border-cyan-600 shadow-sm shadow-cyan-500/20",
  other: "bg-slate-500 text-white border-slate-600 shadow-sm"
};
const EVENT_DOT = {
  holiday: "bg-red-500",
  celebration: "bg-pink-500",
  exam: "bg-amber-500",
  meeting: "bg-sky-500",
  event: "bg-violet-500",
  short_day: "bg-cyan-500",
  other: "bg-slate-500"
};
const EVENT_LABELS = {
  holiday: "Каникулы/выходной",
  celebration: "Праздник",
  exam: "Экзамен/контрольная",
  meeting: "Собрание",
  event: "Мероприятие",
  short_day: "Сокращённый день",
  other: "Другое"
};
const SchoolCalendar = ({ events, onEventsChange, readOnly = false }) => {
  const [currentDate, setCurrentDate] = reactExports.useState(/* @__PURE__ */ new Date());
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [editingEvent, setEditingEvent] = reactExports.useState(null);
  const [form, setForm] = reactExports.useState({
    id: "",
    date: "",
    title: "",
    type: "event",
    description: "",
    showInWidget: true
  });
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = reactExports.useMemo(() => new Date(year, month + 1, 0).getDate(), [year, month]);
  const firstDayOfMonth = reactExports.useMemo(() => new Date(year, month, 1).getDay(), [year, month]);
  const monthName = new Date(year, month).toLocaleString("ru-RU", { month: "long", year: "numeric" });
  const eventsByDate = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    events.forEach((e) => {
      const list = map.get(e.date) || [];
      list.push(e);
      map.set(e.date, list);
    });
    return map;
  }, [events]);
  const openAdd = (dateStr) => {
    setEditingEvent(null);
    setForm({ id: generateId(), date: dateStr, title: "", type: "event", description: "", showInWidget: true });
    setIsModalOpen(true);
  };
  const openEdit = (event) => {
    setEditingEvent(event);
    setForm({ ...event });
    setIsModalOpen(true);
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const newEvents = editingEvent ? events.map((ev) => ev.id === editingEvent.id ? form : ev) : [...events, form];
    onEventsChange?.(newEvents);
    setIsModalOpen(false);
  };
  const handleDelete = () => {
    if (!editingEvent) return;
    const newEvents = events.filter((ev) => ev.id !== editingEvent.id);
    onEventsChange?.(newEvents);
    setIsModalOpen(false);
  };
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const today = () => setCurrentDate(/* @__PURE__ */ new Date());
  const calendarDays = [];
  const prevMonthDays = new Date(year, month, 0).getDate();
  const adjustedFirstDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  for (let i = adjustedFirstDay - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const m = month === 0 ? 11 : month - 1;
    const y = month === 0 ? year - 1 : year;
    calendarDays.push({ date: d, dateStr: `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`, isCurrentMonth: false });
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push({ date: i, dateStr: `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`, isCurrentMonth: true });
  }
  const remaining = 42 - calendarDays.length;
  for (let i = 1; i <= remaining; i++) {
    const m = month === 11 ? 0 : month + 1;
    const y = month === 11 ? year + 1 : year;
    calendarDays.push({ date: i, dateStr: `${y}-${String(m + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`, isCurrentMonth: false });
  }
  const isToday = (dateStr) => {
    const t = /* @__PURE__ */ new Date();
    return dateStr === `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  };
  const isWeekend = (dateStr) => {
    const d = new Date(dateStr);
    const day = d.getDay();
    return day === 0 || day === 6;
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "h-full flex flex-col gap-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between shrink-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: prevMonth, className: "p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "ArrowRight", size: 18, className: "rotate-180" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold text-slate-800 dark:text-white capitalize min-w-[200px] text-center", children: monthName }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: nextMonth, className: "p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "ArrowRight", size: 18 }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: today, className: "px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 rounded-lg transition", children: "Сегодня" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-7 grid-rows-6 gap-1 flex-1 min-h-0 lg:w-full lg:min-w-0 lg:overflow-x-hidden", children: [
      ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center text-xs font-bold text-slate-400 dark:text-slate-500 py-1 uppercase", children: d }, d)),
      calendarDays.map((day, i) => {
        const dayEvents = eventsByDate.get(day.dateStr) || [];
        const weekend = isWeekend(day.dateStr);
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: () => !readOnly && day.isCurrentMonth && openAdd(day.dateStr),
            title: `${day.dateStr}${dayEvents.length ? ` • ${dayEvents.length} событий` : ""}`,
            className: `min-h-0 p-1.5 rounded-xl border transition-all cursor-pointer overflow-hidden flex flex-col lg:box-border lg:min-w-0 ${day.isCurrentMonth ? weekend ? "bg-rose-50/50 dark:bg-rose-900/10 border-rose-100 dark:border-rose-900/30 hover:border-rose-200 dark:hover:border-rose-800" : "bg-white dark:bg-dark-800 border-slate-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-700" : "bg-slate-50/50 dark:bg-slate-800/30 border-slate-50 dark:border-slate-800 opacity-50"} ${isToday(day.dateStr) ? "ring-2 ring-indigo-500 ring-offset-1 lg:ring-0 lg:ring-offset-0 lg:shadow-[inset_0_0_0_2px_#6366f1]" : ""}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `text-sm font-bold mb-0.5 shrink-0 ${isToday(day.dateStr) ? "text-indigo-600" : weekend && day.isCurrentMonth ? "text-rose-500 dark:text-rose-400" : "text-slate-700 dark:text-slate-300"}`, children: day.date }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-hidden space-y-1 min-h-0", children: [
                dayEvents.slice(0, 3).map((ev) => {
                  const t = ev.type in EVENT_COLORS ? ev.type : "other";
                  return /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      onClick: (e) => {
                        e.stopPropagation();
                        if (!readOnly) openEdit(ev);
                      },
                      title: `${EVENT_LABELS[t]}: ${ev.title}`,
                      className: `text-[10px] px-1.5 py-0.5 rounded-md border truncate cursor-pointer font-semibold ${EVENT_COLORS[t]}`,
                      children: ev.title
                    },
                    ev.id
                  );
                }),
                dayEvents.length > 3 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[10px] text-slate-400 dark:text-slate-500 px-1.5", children: [
                  "+",
                  dayEvents.length - 3
                ] })
              ] })
            ]
          },
          i
        );
      })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-3 pt-2 shrink-0 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase tracking-wider text-slate-400 w-full sm:w-auto sm:mr-1", children: "Типы:" }),
      Object.entries(EVENT_LABELS).map(([type, label]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `w-3 h-3 rounded-full ${EVENT_DOT[type]}` }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium text-slate-600 dark:text-slate-300", children: label })
      ] }, type))
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { isOpen: isModalOpen, onClose: () => setIsModalOpen(false), title: editingEvent ? "Редактировать событие" : "Новое событие", maxWidth: "max-w-md", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Дата (ДД.ММ.ГГГГ)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          DateInput,
          {
            value: form.date,
            onChange: (v) => setForm({ ...form, date: v }),
            className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500",
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Название" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: form.title,
            onChange: (e) => setForm({ ...form, title: e.target.value }),
            className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500",
            placeholder: "Название события",
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Тип" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2", children: Object.entries(EVENT_LABELS).map(([type, label]) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setForm({ ...form, type }),
            className: `px-3 py-2 rounded-xl text-xs font-medium border transition-all ${form.type === type ? `${EVENT_COLORS[type]} ring-2 ring-offset-1 ring-slate-300` : "bg-slate-50 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:bg-slate-100"}`,
            children: label
          },
          type
        )) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Описание" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            value: form.description,
            onChange: (e) => setForm({ ...form, description: e.target.value }),
            rows: 3,
            className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 resize-none",
            placeholder: "Дополнительная информация..."
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "checkbox",
            checked: form.showInWidget !== false,
            onChange: (e) => setForm({ ...form, showInWidget: e.target.checked }),
            className: "rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          }
        ),
        "Показывать на рабочем столе"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 pt-2", children: [
        editingEvent && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleDelete,
            className: "px-4 py-2.5 text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 rounded-xl transition-colors text-sm font-medium",
            children: "Удалить"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setIsModalOpen(false),
            className: "px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium",
            children: "Отмена"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "submit",
            className: "px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors text-sm font-medium",
            children: "Сохранить"
          }
        )
      ] })
    ] }) })
  ] });
};

const STORAGE_KEY = "gym_calendar_events";
const CalendarPage = () => {
  const { settings, saveStaticData } = useStaticData();
  const { hasPermission, organizationId } = useAuth();
  const { addToast } = useToast();
  const storageKey = organizationId ? `${STORAGE_KEY}_${organizationId}` : STORAGE_KEY;
  const [events, setEvents] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const canEdit = hasPermission("edit_calendar");
  reactExports.useEffect(() => {
    if (settings?.calendarEvents && settings.calendarEvents.length > 0) {
      setEvents(settings.calendarEvents);
    } else {
      const stored = safeLocalStorageGet(storageKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setEvents(parsed);
        } catch {
        }
      }
    }
    setLoading(false);
  }, [settings?.calendarEvents, storageKey]);
  const handleEventsChange = async (newEvents) => {
    if (!canEdit) {
      addToast({ type: "warning", title: "Нет прав", message: "Календарь открыт только для просмотра" });
      return;
    }
    setEvents(newEvents);
    safeLocalStorageSet(storageKey, JSON.stringify(newEvents));
    try {
      await saveStaticData({ settings: { ...settings, calendarEvents: newEvents } });
      addToast({ type: "success", title: "Сохранено", message: "Календарь обновлён" });
    } catch (err) {
      console.error(err);
      addToast({
        type: "danger",
        title: "Не удалось сохранить",
        message: "Проверьте интернет. Изменения остались в браузере, но могут не попасть в облако."
      });
    }
  };
  const exportEvents = () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `school_calendar_${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const importEvents = (file) => {
    if (!canEdit) {
      addToast({ type: "warning", title: "Нет прав", message: "Импорт календаря доступен только редакторам" });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result);
        if (Array.isArray(parsed)) {
          setEvents(parsed);
          safeLocalStorageSet(storageKey, JSON.stringify(parsed));
          saveStaticData({ settings: { ...settings, calendarEvents: parsed } }).catch(() => {
            addToast({ type: "danger", title: "Ошибка", message: "Не удалось сохранить импорт в облако" });
          });
          addToast({ type: "success", title: "Импорт", message: "События загружены" });
        }
      } catch {
        addToast({ type: "danger", title: "Ошибка", message: "Неверный формат файла" });
      }
    };
    reader.readAsText(file);
  };
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-full flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Loader", size: 32, className: "animate-spin text-indigo-600" }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "h-full flex flex-col w-full", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "shrink-0 mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-page-head", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Calendar", className: "text-indigo-600 dark:text-indigo-400" }),
          "Школьный календарь"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500 dark:text-slate-400 text-sm mt-1", children: "Каникулы, экзамены, собрания и мероприятия" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        canEdit && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "file",
              accept: ".json",
              onChange: (e) => e.target.files?.[0] && importEvents(e.target.files[0]),
              className: "hidden",
              id: "calendar-import"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "label",
            {
              htmlFor: "calendar-import",
              className: "px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer",
              children: "Импорт"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: exportEvents,
            className: "px-3 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 rounded-xl transition",
            children: "Экспорт"
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-hidden min-h-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SchoolCalendar, { events, onEventsChange: canEdit ? handleEventsChange : void 0, readOnly: !canEdit }) })
  ] });
};

export { CalendarPage };
