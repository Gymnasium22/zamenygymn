import { u as useStaticData, a as useScheduleData, r as reactExports, e as formatDateISO, S as Shift, v as getScheduleForDate, w as getDateOrToday, x as DAYS, j as jsxRuntimeExports, I as Icon, D as DateInput, l as SHIFT_PERIODS } from './index-9kzRMtco.js';

const AdminPage = () => {
  const { subjects, teachers, rooms, settings } = useStaticData();
  const { schedule1, schedule2 } = useScheduleData();
  const [activeTab, setActiveTab] = reactExports.useState("teachers");
  const [selectedDate, setSelectedDate] = reactExports.useState(formatDateISO());
  const [teacherShift, setTeacherShift] = reactExports.useState(Shift.First);
  const [afterPeriod, setAfterPeriod] = reactExports.useState(1);
  const [roomShift, setRoomShift] = reactExports.useState(Shift.First);
  const [roomPeriod, setRoomPeriod] = reactExports.useState(1);
  const activeSchedule = reactExports.useMemo(() => {
    const data = { schedule: schedule1, schedule2, settings };
    const schedule = getScheduleForDate(getDateOrToday(selectedDate), data);
    return schedule;
  }, [selectedDate, schedule1, schedule2, settings]);
  reactExports.useEffect(() => {
    setAfterPeriod(teacherShift === Shift.First ? 1 : 0);
  }, [teacherShift]);
  reactExports.useEffect(() => {
    setRoomPeriod(roomShift === Shift.First ? 1 : 0);
  }, [roomShift]);
  const selectedDayOfWeek = reactExports.useMemo(() => {
    const idx = getDateOrToday(selectedDate).getDay();
    if (idx === 0 || idx === 6) return null;
    return DAYS[idx - 1];
  }, [selectedDate]);
  const periodsForShift = SHIFT_PERIODS[teacherShift];
  const freeTeachers = reactExports.useMemo(() => {
    if (!selectedDayOfWeek) return [];
    return teachers.filter((teacher) => {
      if (teacher.shifts && !teacher.shifts.includes(teacherShift)) return false;
      if (teacher.unavailableDates.includes(selectedDate)) return false;
      const hasLateLessons = activeSchedule.some(
        (s) => s.teacherId === teacher.id && s.day === selectedDayOfWeek && s.period > afterPeriod && s.shift === teacherShift
      );
      return !hasLateLessons;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [teachers, selectedDate, selectedDayOfWeek, afterPeriod, teacherShift, activeSchedule]);
  const freeRooms = reactExports.useMemo(() => {
    if (!selectedDayOfWeek) return [];
    const occupiedRoomIds = /* @__PURE__ */ new Set();
    activeSchedule.forEach((s) => {
      if (s.day === selectedDayOfWeek && s.period === roomPeriod && s.shift === roomShift && s.roomId) {
        occupiedRoomIds.add(s.roomId);
      }
    });
    const availableDictRooms = rooms.filter((r) => !occupiedRoomIds.has(r.id)).map((r) => r.name);
    return availableDictRooms;
  }, [activeSchedule, rooms, selectedDayOfWeek, roomPeriod, roomShift]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-7xl mx-auto w-full pb-20", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 mb-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "app-mobile-page-head text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Users", className: "text-indigo-600 dark:text-indigo-400" }),
          "Администрация и Поиск"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 bg-slate-100 dark:bg-slate-700 p-1 rounded-xl", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => setActiveTab("teachers"),
              className: `px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === "teachers" ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400 hover:text-slate-700"}`,
              children: "Учителя"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => setActiveTab("rooms"),
              className: `px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === "rooms" ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400 hover:text-slate-700"}`,
              children: "Кабинеты"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 tracking-wider", children: "Дата" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          DateInput,
          {
            value: selectedDate,
            onChange: setSelectedDate,
            className: "border border-slate-200 dark:border-slate-600 p-3 rounded-xl font-bold outline-none focus:border-indigo-500 bg-transparent dark:text-white w-full md:w-auto min-w-[200px]"
          }
        )
      ] }),
      activeTab === "teachers" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-8 items-end", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 tracking-wider", children: "Смена" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1 bg-slate-100 dark:bg-slate-700 p-1 rounded-xl", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setTeacherShift(Shift.First),
                className: `px-6 py-2 rounded-lg text-sm font-bold transition-all ${teacherShift === Shift.First ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400"}`,
                children: "1 смена"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setTeacherShift(Shift.Second),
                className: `px-6 py-2 rounded-lg text-sm font-bold transition-all ${teacherShift === Shift.Second ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400"}`,
                children: "2 смена"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 tracking-wider", children: "Свободен после урока №" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1 bg-slate-100 dark:bg-slate-700 p-1 rounded-xl overflow-x-auto max-w-full min-w-0 mobile-h-scroll", children: periodsForShift.map((num) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => setAfterPeriod(num),
              className: `w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg font-bold text-sm transition-all shrink-0 ${afterPeriod === num ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400 hover:text-slate-700"}`,
              children: num
            },
            num
          )) })
        ] })
      ] }),
      activeTab === "rooms" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-8 items-end", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 tracking-wider", children: "Смена" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1 bg-slate-100 dark:bg-slate-700 p-1 rounded-xl", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setRoomShift(Shift.First),
                className: `px-6 py-2 rounded-lg text-sm font-bold transition-all ${roomShift === Shift.First ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400"}`,
                children: "1 смена"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setRoomShift(Shift.Second),
                className: `px-6 py-2 rounded-lg text-sm font-bold transition-all ${roomShift === Shift.Second ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400"}`,
                children: "2 смена"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 tracking-wider", children: "Урок №" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1 bg-slate-100 dark:bg-slate-700 p-1 rounded-xl overflow-x-auto max-w-full min-w-0 mobile-h-scroll", children: SHIFT_PERIODS[roomShift].map((num) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => setRoomPeriod(num),
              className: `w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg font-bold text-sm transition-all shrink-0 ${roomPeriod === num ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400 hover:text-slate-700"}`,
              children: num
            },
            num
          )) })
        ] })
      ] })
    ] }),
    activeTab === "teachers" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4", children: [
      freeTeachers.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "bg-white dark:bg-dark-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 hover:shadow-md transition-all",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "CheckCircle", size: 22 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-slate-800 dark:text-slate-200 text-lg leading-tight truncate", children: t.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1 mt-1.5", children: t.subjectIds.slice(0, 2).map((sid) => {
                const s = subjects.find((sub) => sub.id === sid);
                return s ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 font-medium",
                    children: s.name
                  },
                  sid
                ) : null;
              }) })
            ] })
          ]
        },
        t.id
      )),
      freeTeachers.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "col-span-full py-12 text-center text-slate-400", children: [
        "Не найдено учителей, свободных после ",
        afterPeriod,
        " урока в ",
        teacherShift
      ] })
    ] }),
    activeTab === "rooms" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4", children: [
      freeRooms.map((roomName) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "bg-white dark:bg-dark-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm text-center flex flex-col items-center justify-center hover:border-indigo-500 transition-all hover:shadow-md group",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2 group-hover:bg-indigo-600 group-hover:text-white transition-colors", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "DoorOpen", size: 20 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xl font-black text-slate-800 dark:text-white", children: roomName }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1", children: "Свободен" })
          ]
        },
        roomName
      )),
      freeRooms.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "col-span-full py-12 text-center text-slate-400", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Icon,
          {
            name: "AlertTriangle",
            size: 48,
            className: "mx-auto mb-4 text-slate-300 dark:text-slate-600"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Нет свободных кабинетов в это время (или расписание не заполнено)." })
      ] })
    ] })
  ] });
};

export { AdminPage };
