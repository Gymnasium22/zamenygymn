import { r as reactExports, j as jsxRuntimeExports, I as Icon, a8 as EmptyState, f as formatDateEuropean, U as DayOfWeek } from './index-Dv9b53Hd.js';

const TABS = [
  { id: "schedule1", label: "Расписание 1 пол.", icon: "Calendar" },
  { id: "schedule2", label: "Расписание 2 пол.", icon: "Calendar" },
  { id: "substitutions", label: "Замены", icon: "Repeat" },
  { id: "duty", label: "Дежурство", icon: "Shield" },
  { id: "nutrition", label: "Питание", icon: "Coffee" },
  { id: "absenteeism", label: "Пропуски", icon: "UserX" }
];
const DAY_ORDER = {
  [DayOfWeek.Monday]: 1,
  [DayOfWeek.Tuesday]: 2,
  [DayOfWeek.Wednesday]: 3,
  [DayOfWeek.Thursday]: 4,
  [DayOfWeek.Friday]: 5
};
const sortByDayAndPeriod = (a, b) => {
  const dayDiff = (DAY_ORDER[a.day] || 9) - (DAY_ORDER[b.day] || 9);
  if (dayDiff !== 0) return dayDiff;
  return a.period - b.period;
};
const matchesSearch = (item, query) => {
  if (!query) return true;
  const q = query.toLowerCase().trim();
  if (!q) return true;
  const rec = item;
  const teacherFields = [
    rec.teacherName,
    rec.originalTeacherName,
    rec.replacementTeacherName
  ].filter(Boolean).map(String).join(" ").toLowerCase();
  const classFields = [rec.className, rec.replacementClassName].filter(Boolean).map(String).join(" ").toLowerCase();
  if (teacherFields.includes(q) || classFields.includes(q)) return true;
  return JSON.stringify(item).toLowerCase().includes(q);
};
const matchesTeacherClass = (item, teacherQ, classQ) => {
  const t = teacherQ.toLowerCase().trim();
  const c = classQ.toLowerCase().trim();
  if (!t && !c) return true;
  const rec = item;
  const teacherFields = [
    rec.teacherName,
    rec.originalTeacherName,
    rec.replacementTeacherName
  ].filter(Boolean).map(String).join(" ").toLowerCase();
  const classFields = [rec.className, rec.replacementClassName].filter(Boolean).map(String).join(" ").toLowerCase();
  if (t && !teacherFields.includes(t)) return false;
  if (c && !classFields.includes(c)) return false;
  return true;
};
const StatCard = ({ label, value, icon }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 flex items-center gap-3", children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: icon, size: 20 }) }),
  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xl font-black text-slate-800 dark:text-white", children: value })
  ] })
] });
const SectionHeader = ({
  archive,
  activeTab,
  onTabChange,
  search,
  onSearchChange,
  teacherFilter,
  onTeacherFilterChange,
  classFilter,
  onClassFilterChange
}) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 mb-4", children: [
  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-xl font-black text-slate-800 dark:text-white", children: [
        "Архив ",
        archive.yearLabel
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-slate-500 dark:text-slate-400", children: [
        "Создан ",
        formatDateEuropean(new Date(archive.archivedAt))
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row flex-wrap gap-2 w-full lg:w-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Icon,
          {
            name: "User",
            size: 16,
            className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: teacherFilter,
            onChange: (e) => onTeacherFilterChange(e.target.value),
            placeholder: "Учитель...",
            className: "w-full sm:w-40 pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Icon,
          {
            name: "GraduationCap",
            size: 16,
            className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: classFilter,
            onChange: (e) => onClassFilterChange(e.target.value),
            placeholder: "Класс...",
            className: "w-full sm:w-36 pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Icon,
          {
            name: "Search",
            size: 16,
            className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: search,
            onChange: (e) => onSearchChange(e.target.value),
            placeholder: "Общий поиск...",
            className: "w-full sm:w-44 pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          }
        )
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: TABS.map((tab) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "button",
    {
      onClick: () => onTabChange(tab.id),
      className: `px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition ${activeTab === tab.id ? "bg-indigo-600 text-white shadow-md" : "bg-white dark:bg-dark-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: tab.icon, size: 16 }),
        tab.label
      ]
    },
    tab.id
  )) })
] });
const ScheduleTable = ({ items }) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "День" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Урок" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Класс" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Предмет" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Учитель" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Кабинет" })
  ] }) }),
  /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-800", children: [
    items.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 6, className: "px-4 py-8 text-center text-slate-500 dark:text-slate-400", children: "Нет данных" }) }),
    items.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-800/50", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.day }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.period }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 font-semibold text-slate-800 dark:text-white", children: item.className }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.subjectName }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.teacherName }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.roomName || "—" })
    ] }, item.id))
  ] })
] }) });
const SubstitutionsTable = ({ items }) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Дата" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Класс" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Предмет" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Кого заменяют" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Замена" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Кабинет" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Комментарий" })
  ] }) }),
  /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-800", children: [
    items.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 7, className: "px-4 py-8 text-center text-slate-500 dark:text-slate-400", children: "Нет данных" }) }),
    items.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-800/50", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap", children: formatDateEuropean(new Date(item.date)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 font-semibold text-slate-800 dark:text-white", children: item.className }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.subjectName }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.originalTeacherName }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.type === "room" ? "Кабинет" : item.replacementTeacherName }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.type === "room" || item.replacementRoomName ? `${item.roomName || item.originalRoomId || "—"} → ${item.replacementRoomName || "без кабинета"}${item.roomConflict ? " · конфликт кабинета" : ""}` : item.roomName || "—" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.roomChangeReason || item.comment || "—" })
    ] }, item.id))
  ] })
] }) });
const DutyTable = ({ items }) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "День" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Смена" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Зона" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Учитель" })
  ] }) }),
  /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-800", children: [
    items.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 4, className: "px-4 py-8 text-center text-slate-500 dark:text-slate-400", children: "Нет данных" }) }),
    items.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-800/50", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.day }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.shift }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 font-semibold text-slate-800 dark:text-white", children: item.zoneName }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: item.teacherName })
    ] }, item.id))
  ] })
] }) });
const NutritionTable = ({ items }) => {
  const totals = reactExports.useMemo(
    () => items.reduce(
      (acc, r) => {
        acc.total += r.totalCount;
        acc.benefit += r.benefitCount;
        acc.regular += r.regularCount ?? r.totalCount - r.benefitCount;
        return acc;
      },
      { total: 0, benefit: 0, regular: 0 }
    ),
    [items]
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-3 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 uppercase", children: "Всего" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-black text-slate-800 dark:text-white", children: totals.total })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 uppercase", children: "Льготные" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-black text-slate-800 dark:text-white", children: totals.benefit })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-slate-50 dark:bg-slate-700/30 rounded-xl p-3 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 uppercase", children: "Обычные" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-black text-slate-800 dark:text-white", children: totals.regular })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Дата" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Класс" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-right px-4 py-3 font-bold", children: "Всего" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-right px-4 py-3 font-bold", children: "Льгот" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-right px-4 py-3 font-bold", children: "Обычные" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-800", children: [
        items.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 5, className: "px-4 py-8 text-center text-slate-500 dark:text-slate-400", children: "Нет данных" }) }),
        items.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-800/50", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap", children: formatDateEuropean(new Date(item.date)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 font-semibold text-slate-800 dark:text-white", children: item.className }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-right text-slate-700 dark:text-slate-300", children: item.totalCount }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-right text-slate-700 dark:text-slate-300", children: item.benefitCount }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-right text-slate-700 dark:text-slate-300", children: item.regularCount ?? item.totalCount - item.benefitCount })
        ] }, item.id))
      ] })
    ] }) })
  ] });
};
const AbsenteeismTable = ({ items }) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Дата" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Класс" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-right px-4 py-3 font-bold", children: "Отсутствующих" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-3 font-bold", children: "Причины" })
  ] }) }),
  /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-800", children: [
    items.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 4, className: "px-4 py-8 text-center text-slate-500 dark:text-slate-400", children: "Нет данных" }) }),
    items.map((item) => {
      const reasons = item.absences.reduce((acc, a) => {
        const key = a.reason === "other" && a.otherReason ? a.otherReason : a.reason;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-800/50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap", children: formatDateEuropean(new Date(item.date)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 font-semibold text-slate-800 dark:text-white", children: item.className }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-right text-slate-700 dark:text-slate-300", children: item.absences.length }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-slate-700 dark:text-slate-300", children: Object.entries(reasons).map(([r, c]) => `${r}: ${c}`).join(", ") || "—" })
      ] }, item.id);
    })
  ] })
] }) });
const validateArchive = (payload) => {
  if (!payload || typeof payload !== "object") return null;
  const p = payload;
  if (p.version !== "1.0") return null;
  if (!p.yearLabel || typeof p.yearLabel !== "string") return null;
  if (!Array.isArray(p.schedule1)) return null;
  return p;
};
const ArchivePage = () => {
  const [archive, setArchive] = reactExports.useState(null);
  const [error, setError] = reactExports.useState(null);
  const [activeTab, setActiveTab] = reactExports.useState("schedule1");
  const [search, setSearch] = reactExports.useState("");
  const [teacherFilter, setTeacherFilter] = reactExports.useState("");
  const [classFilter, setClassFilter] = reactExports.useState("");
  const handleFileChange = (file) => {
    setError(null);
    setArchive(null);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const valid = validateArchive(parsed);
        if (!valid) {
          setError("Выбранный файл не является корректным архивом учебного года.");
          return;
        }
        setArchive(valid);
      } catch {
        setError("Не удалось распознать JSON-файл.");
      }
    };
    reader.onerror = () => setError("Ошибка чтения файла.");
    reader.readAsText(file);
  };
  const passFilters = (item) => matchesSearch(item, search) && matchesTeacherClass(item, teacherFilter, classFilter);
  const filteredItems = reactExports.useMemo(() => {
    if (!archive) return [];
    switch (activeTab) {
      case "schedule1":
        return archive.schedule1.filter(passFilters).sort(sortByDayAndPeriod);
      case "schedule2":
        return archive.schedule2.filter(passFilters).sort(sortByDayAndPeriod);
      case "substitutions":
        return archive.substitutions.filter(passFilters).sort((a, b) => b.date.localeCompare(a.date));
      case "duty":
        return archive.dutySchedule.filter(passFilters);
      case "nutrition":
        return archive.nutritionRecords.filter(passFilters).sort((a, b) => b.date.localeCompare(a.date));
      case "absenteeism":
        return archive.absenteeismRecords.filter(passFilters).sort((a, b) => b.date.localeCompare(a.date));
      default:
        return [];
    }
  }, [archive, activeTab, search, teacherFilter, classFilter]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-page-head", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-black text-slate-800 dark:text-white", children: "Архив" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-500 dark:text-slate-400", children: "Загрузите сохранённый JSON-архив учебного года для просмотра" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Upload", size: 16 }),
        "Загрузить архив",
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "file",
            accept: ".json,application/json",
            className: "hidden",
            onChange: (e) => {
              handleFileChange(e.target.files?.[0] || null);
              e.currentTarget.value = "";
            }
          }
        )
      ] })
    ] }),
    !archive && !error && /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        icon: "Archive",
        title: "Архив не загружен",
        description: "Загрузите JSON-файл учебного года (archive_YYYY-YYYY.json), чтобы просмотреть расписание, замены и журналы.",
        actionLabel: "Выбрать файл",
        onAction: () => {
          const input = document.querySelector('input[type=file][accept*="json"]');
          input?.click();
        }
      }
    ),
    error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-red-700 dark:text-red-300 flex items-start gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "AlertTriangle", size: 20, className: "shrink-0 mt-0.5" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold", children: "Ошибка" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm", children: error })
      ] })
    ] }),
    archive && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Расписание 1 пол.", value: archive.schedule1.length, icon: "Calendar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Расписание 2 пол.", value: archive.schedule2.length, icon: "Calendar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Замены", value: archive.substitutions.length, icon: "Repeat" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Дежурства", value: archive.dutySchedule.length, icon: "Shield" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Питание", value: archive.nutritionRecords.length, icon: "Coffee" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Пропуски", value: archive.absenteeismRecords.length, icon: "UserX" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 lg:p-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SectionHeader,
          {
            archive,
            activeTab,
            onTabChange: setActiveTab,
            search,
            onSearchChange: setSearch,
            teacherFilter,
            onTeacherFilterChange: setTeacherFilter,
            classFilter,
            onClassFilterChange: setClassFilter
          }
        ),
        activeTab === "schedule1" && /* @__PURE__ */ jsxRuntimeExports.jsx(ScheduleTable, { items: filteredItems }),
        activeTab === "schedule2" && /* @__PURE__ */ jsxRuntimeExports.jsx(ScheduleTable, { items: filteredItems }),
        activeTab === "substitutions" && /* @__PURE__ */ jsxRuntimeExports.jsx(SubstitutionsTable, { items: filteredItems }),
        activeTab === "duty" && /* @__PURE__ */ jsxRuntimeExports.jsx(DutyTable, { items: filteredItems }),
        activeTab === "nutrition" && /* @__PURE__ */ jsxRuntimeExports.jsx(NutritionTable, { items: filteredItems }),
        activeTab === "absenteeism" && /* @__PURE__ */ jsxRuntimeExports.jsx(AbsenteeismTable, { items: filteredItems })
      ] })
    ] })
  ] });
};

export { ArchivePage };
