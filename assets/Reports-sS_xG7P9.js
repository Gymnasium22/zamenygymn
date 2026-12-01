import { u as useStaticData, a as useScheduleData, r as reactExports, X as getActiveSemester, x as DAYS, n as exportService, j as jsxRuntimeExports, I as Icon, D as DateInput, V as BarChart, f as formatDateEuropean, a4 as isRoomSubstitution } from './index-9oVu6tYg.js';
import { c as countUniqueSubstitutionLessons } from './substitutionReporting-KvSr-GO8.js';

const escapeCsv = (value) => {
  if (value === null || value === void 0) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const PLAN_WEEKS = 4;
const DEFAULT_FIRST_MONTHS = [8, 9, 10, 11];
const DEFAULT_SECOND_MONTHS = [0, 1, 2, 3, 4];
function pad2(n) {
  return String(n).padStart(2, "0");
}
function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}
function toISODate(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}
function academicYearStart(ref) {
  return ref.getMonth() >= 8 ? ref.getFullYear() : ref.getFullYear() - 1;
}
function getSemesterMonths(settings, semester) {
  const cfg = settings?.semesterConfig;
  if (semester === 1) {
    return cfg?.firstSemesterMonths?.length ? cfg.firstSemesterMonths : DEFAULT_FIRST_MONTHS;
  }
  return cfg?.secondSemesterMonths?.length ? cfg.secondSemesterMonths : DEFAULT_SECOND_MONTHS;
}
function getSemesterRange(semester, settings, ref = /* @__PURE__ */ new Date()) {
  const months = [...getSemesterMonths(settings, semester)].sort((a, b) => a - b);
  const ay = academicYearStart(ref);
  const yearOfMonth = (m) => m >= 8 ? ay : ay + 1;
  const firstM = months[0] ?? (semester === 1 ? 8 : 0);
  const lastM = months[months.length - 1] ?? (semester === 1 ? 11 : 4);
  const startYear = yearOfMonth(firstM);
  const endYear = yearOfMonth(lastM);
  const start = toISODate(startYear, firstM, 1);
  const end = toISODate(endYear, lastM, daysInMonth(endYear, lastM));
  const explicitStart = semester === 1 ? settings?.semesterStart1 : settings?.semesterStart2;
  const explicitEnd = semester === 1 ? settings?.semesterEnd1 : settings?.semesterEnd2;
  const rangeStart = explicitStart && /^\d{4}-\d{2}-\d{2}$/.test(explicitStart) ? explicitStart : start;
  const rangeEnd = explicitEnd && /^\d{4}-\d{2}-\d{2}$/.test(explicitEnd) ? explicitEnd : end;
  const label = semester === 1 ? `1-е полугодие (${formatDateEuropean(rangeStart)} – ${formatDateEuropean(rangeEnd)})` : `2-е полугодие (${formatDateEuropean(rangeStart)} – ${formatDateEuropean(rangeEnd)})`;
  return { start: rangeStart, end: rangeEnd, label };
}
function getMonthRange(yearMonth) {
  const [y, m] = yearMonth.split("-").map(Number);
  const monthIndex = m - 1;
  const start = toISODate(y, monthIndex, 1);
  const end = toISODate(y, monthIndex, daysInMonth(y, monthIndex));
  const label = new Date(y, monthIndex, 1).toLocaleString("ru-RU", { month: "long", year: "numeric" });
  return { start, end, label: label.charAt(0).toUpperCase() + label.slice(1) };
}
function dateInRange(isoDate, range) {
  if (!isoDate || isoDate.length < 10) return false;
  const d = isoDate.slice(0, 10);
  return d >= range.start && d <= range.end;
}
function isRealTeacherId(id) {
  return !!id && id !== "conducted" && id !== "cancelled";
}
function isSelfOrRoomOnly(s) {
  return s.replacementTeacherId === "conducted" || isRealTeacherId(s.replacementTeacherId) && s.replacementTeacherId === s.originalTeacherId;
}
function classifySubForTeacher(s, teacherId) {
  if (isSelfOrRoomOnly(s)) {
    return { taken: false, replacedAway: false, cancelled: false };
  }
  const taken = s.replacementTeacherId === teacherId;
  const cancelled = s.originalTeacherId === teacherId && s.replacementTeacherId === "cancelled";
  const replacedAway = s.originalTeacherId === teacherId && isRealTeacherId(s.replacementTeacherId) && s.replacementTeacherId !== teacherId;
  return { taken, replacedAway, cancelled };
}
const REPORT_COLUMNS = [
  { key: "name", label: "ФИО учителя" },
  { key: "weeklyHours", label: "Нагрузка (нед)" },
  { key: "plan4w", label: `План ~${PLAN_WEEKS} нед` },
  { key: "subsTaken", label: "Замены (+)" },
  { key: "replacedAway", label: "Снято (замена)" },
  { key: "cancelled", label: "Отмены" },
  { key: "netEstimate", label: "Оценка (4 нед ± замены)" },
  { key: "subjectsList", label: "Предметы" }
];
const ReportsPage = () => {
  const { subjects, teachers, classes, settings } = useStaticData();
  const { schedule1, schedule2, substitutions } = useScheduleData();
  const [reportTab, setReportTab] = reactExports.useState("load");
  const reportableClasses = reactExports.useMemo(() => classes.filter((c) => !c.excludeFromReports), [classes]);
  const [selectedClassId, setSelectedClassId] = reactExports.useState(() => reportableClasses[0]?.id || classes[0]?.id || "");
  reactExports.useEffect(() => {
    if (!selectedClassId && reportableClasses.length > 0) {
      setSelectedClassId(reportableClasses[0].id);
    } else if (selectedClassId && reportableClasses.length > 0 && !reportableClasses.some((c) => c.id === selectedClassId)) {
      setSelectedClassId(reportableClasses[0].id);
    }
  }, [reportableClasses, selectedClassId]);
  const [selectedSemester, setSelectedSemester] = reactExports.useState(() => getActiveSemester(/* @__PURE__ */ new Date(), settings) ?? 1);
  const [periodMode, setPeriodMode] = reactExports.useState("semester");
  const [selectedMonth, setSelectedMonth] = reactExports.useState(() => {
    const now = /* @__PURE__ */ new Date();
    return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
  });
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [hideZeroLoad, setHideZeroLoad] = reactExports.useState(true);
  const [sortKey, setSortKey] = reactExports.useState("netEstimate");
  const [sortDir, setSortDir] = reactExports.useState("desc");
  const [selectedColumns, setSelectedColumns] = reactExports.useState([
    "name",
    "weeklyHours",
    "plan4w",
    "subsTaken",
    "replacedAway",
    "cancelled",
    "netEstimate"
  ]);
  const activeSchedule = reactExports.useMemo(() => {
    const raw = selectedSemester === 2 ? schedule2 : schedule1;
    const excluded = new Set(classes.filter((c) => c.excludeFromReports).map((c) => c.id));
    if (excluded.size === 0) return raw;
    return raw.filter((s) => !excluded.has(s.classId));
  }, [selectedSemester, schedule1, schedule2, classes]);
  const periodRange = reactExports.useMemo(() => {
    if (periodMode === "month") return getMonthRange(selectedMonth);
    return getSemesterRange(selectedSemester, settings);
  }, [periodMode, selectedMonth, selectedSemester, settings]);
  const periodSubs = reactExports.useMemo(
    () => substitutions.filter((s) => dateInRange(s.date, periodRange)),
    [substitutions, periodRange]
  );
  const tariffData = reactExports.useMemo(() => {
    return teachers.map((t) => {
      const weeklyLessons = activeSchedule.filter((s) => s.teacherId === t.id);
      const weeklyHours = weeklyLessons.length;
      const plan4w = weeklyHours * PLAN_WEEKS;
      const subsTaken = countUniqueSubstitutionLessons(periodSubs, (s) => classifySubForTeacher(s, t.id).taken);
      const replacedAway = countUniqueSubstitutionLessons(
        periodSubs,
        (s) => classifySubForTeacher(s, t.id).replacedAway
      );
      const cancelled = countUniqueSubstitutionLessons(
        periodSubs,
        (s) => classifySubForTeacher(s, t.id).cancelled
      );
      const netEstimate = plan4w + subsTaken - replacedAway;
      const subjectBreakdown = {};
      weeklyLessons.forEach((s) => {
        const subj = subjects.find((sub) => sub.id === s.subjectId);
        if (subj) subjectBreakdown[subj.name] = (subjectBreakdown[subj.name] || 0) + 1;
      });
      return {
        id: t.id,
        name: t.name,
        weeklyHours,
        plan4w,
        subsTaken,
        replacedAway,
        cancelled,
        netEstimate,
        subjectBreakdown,
        subjectsList: Object.keys(subjectBreakdown).join(", ")
      };
    });
  }, [teachers, activeSchedule, periodSubs, subjects]);
  const filteredSortedRows = reactExports.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let rows = tariffData;
    if (hideZeroLoad) {
      rows = rows.filter(
        (r) => r.weeklyHours > 0 || r.subsTaken > 0 || r.replacedAway > 0 || r.cancelled > 0
      );
    }
    if (q) {
      rows = rows.filter((r) => r.name.toLowerCase().includes(q));
    }
    const dir = sortDir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv), "ru") * dir;
    });
  }, [tariffData, searchQuery, hideZeroLoad, sortKey, sortDir]);
  const summary = reactExports.useMemo(() => {
    const withLoad = tariffData.filter((r) => r.weeklyHours > 0);
    const totalWeekly = withLoad.reduce((s, r) => s + r.weeklyHours, 0);
    const avgWeekly = withLoad.length ? Math.round(totalWeekly / withLoad.length * 10) / 10 : 0;
    const totalTaken = countUniqueSubstitutionLessons(
      periodSubs,
      (s) => isRealTeacherId(s.replacementTeacherId) && s.replacementTeacherId !== s.originalTeacherId
    );
    const totalCancelled = countUniqueSubstitutionLessons(periodSubs, (s) => s.replacementTeacherId === "cancelled");
    const roomChanges = countUniqueSubstitutionLessons(periodSubs, isRoomSubstitution);
    return {
      teachersWithLoad: withLoad.length,
      avgWeekly,
      totalTaken,
      totalCancelled,
      roomChanges,
      shown: filteredSortedRows.length
    };
  }, [tariffData, periodSubs, filteredSortedRows.length]);
  const sanPinData = reactExports.useMemo(() => {
    if (!selectedClassId) return [];
    return DAYS.map((day) => {
      const lessons = activeSchedule.filter((s) => s.classId === selectedClassId && s.day === day);
      const score = lessons.reduce((acc, curr) => {
        const subj = subjects.find((s) => s.id === curr.subjectId);
        return acc + (subj?.difficulty || 5);
      }, 0);
      return { label: day, value: score };
    });
  }, [activeSchedule, subjects, selectedClassId]);
  const sanPinMax = reactExports.useMemo(() => Math.max(...sanPinData.map((d) => d.value), 1), [sanPinData]);
  const ratings = reactExports.useMemo(() => {
    const heroes = teachers.map((t) => ({
      name: t.name,
      count: countUniqueSubstitutionLessons(periodSubs, (s) => classifySubForTeacher(s, t.id).taken)
    })).filter((h) => h.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
    const removed = teachers.map((t) => ({
      name: t.name,
      count: countUniqueSubstitutionLessons(periodSubs, (s) => {
        const classification = classifySubForTeacher(s, t.id);
        return classification.replacedAway || classification.cancelled;
      })
    })).filter((h) => h.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
    const unavailableDays = teachers.map((t) => ({
      name: t.name,
      count: (t.unavailableDates || []).filter((d) => dateInRange(d, periodRange)).length
    })).filter((h) => h.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
    return { heroes, removed, unavailableDays };
  }, [teachers, periodSubs, periodRange]);
  const toggleColumn = (key) => {
    setSelectedColumns((prev) => {
      if (prev.includes(key)) {
        if (key === "name") return prev;
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };
  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => d === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir(key === "name" || key === "subjectsList" ? "asc" : "desc");
    }
  };
  const sortIndicator = (key) => {
    if (sortKey !== key) return "";
    return sortDir === "asc" ? " ↑" : " ↓";
  };
  const downloadReport = reactExports.useCallback(() => {
    const periodNote = `Период: ${periodRange.label}`;
    let content = "";
    if (reportTab === "load") {
      content = `${periodNote}
` + [
        "ФИО учителя",
        "Нагрузка (нед)",
        `План ~${PLAN_WEEKS} нед`,
        "Замены (+)",
        "Снято (замена)",
        "Отмены",
        "Оценка (4 нед ± замены)",
        "Предметы"
      ].map(escapeCsv).join(",") + "\n" + filteredSortedRows.map(
        (r) => [
          r.name,
          r.weeklyHours,
          r.plan4w,
          r.subsTaken,
          r.replacedAway,
          r.cancelled,
          r.netEstimate,
          Object.entries(r.subjectBreakdown).map(([k, v]) => `${k}: ${v}`).join("; ")
        ].map(escapeCsv).join(",")
      ).join("\n");
    } else if (reportTab === "sanpin") {
      const clsName = classes.find((c) => c.id === selectedClassId)?.name || selectedClassId;
      content = `${periodNote}; Класс: ${clsName}
День,Балл сложности
` + sanPinData.map((r) => `${escapeCsv(r.label)},${escapeCsv(r.value)}`).join("\n");
    } else if (reportTab === "rating") {
      content = `${periodNote}
Тип,Место,ФИО,Количество
` + ratings.heroes.map(
        (h, i) => [escapeCsv("Герои замен"), escapeCsv(i + 1), escapeCsv(h.name), escapeCsv(h.count)].join(",")
      ).join("\n") + (ratings.heroes.length ? "\n" : "") + ratings.removed.map(
        (h, i) => [escapeCsv("Снятые уроки"), escapeCsv(i + 1), escapeCsv(h.name), escapeCsv(h.count)].join(",")
      ).join("\n") + (ratings.removed.length ? "\n" : "") + ratings.unavailableDays.map(
        (h, i) => [
          escapeCsv("Дни недоступности"),
          escapeCsv(i + 1),
          escapeCsv(h.name),
          escapeCsv(h.count)
        ].join(",")
      ).join("\n");
    } else if (reportTab === "builder") {
      const cols = selectedColumns.length ? selectedColumns : ["name"];
      const header = cols.map((key) => escapeCsv(REPORT_COLUMNS.find((c) => c.key === key)?.label)).join(",");
      const rows = filteredSortedRows.map(
        (r) => cols.map((key) => {
          const val = r[key];
          return escapeCsv(typeof val === "object" ? "" : val);
        }).join(",")
      ).join("\n");
      content = `${periodNote}
${header}
${rows}`;
    }
    const modeTag = periodMode === "month" ? selectedMonth : `${selectedSemester}sem`;
    exportService.saveAsCSV(content, `otchet_${reportTab}_${modeTag}.csv`);
  }, [
    reportTab,
    periodRange,
    filteredSortedRows,
    sanPinData,
    ratings,
    selectedColumns,
    classes,
    selectedClassId,
    periodMode,
    selectedMonth,
    selectedSemester
  ]);
  const emptyTableMessage = activeSchedule.length === 0 ? "Нет расписания на выбранное полугодие" : filteredSortedRows.length === 0 ? searchQuery ? "Никого не найдено по запросу" : hideZeroLoad ? "Нет учителей с нагрузкой или заменами за период" : "Нет данных" : null;
  const thSortable = (key, label, extraClass = "") => /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "th",
    {
      className: `p-3 md:p-4 font-bold text-slate-500 dark:text-slate-400 text-xs uppercase cursor-pointer select-none hover:text-indigo-600 dark:hover:text-indigo-300 ${extraClass}`,
      onClick: () => handleSort(key),
      title: "Нажмите для сортировки",
      children: [
        label,
        sortIndicator(key)
      ]
    }
  );
  const filtersBar = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row flex-wrap gap-3 mb-4 items-stretch sm:items-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1 min-w-[180px]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Icon,
        {
          name: "Search",
          size: 16,
          className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "search",
          value: searchQuery,
          onChange: (e) => setSearchQuery(e.target.value),
          placeholder: "Поиск учителя…",
          className: "w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-400"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer select-none px-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "checkbox",
          checked: hideZeroLoad,
          onChange: (e) => setHideZeroLoad(e.target.checked),
          className: "rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        }
      ),
      "Только с нагрузкой / заменами"
    ] })
  ] });
  const legendBlock = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-slate-700 dark:text-slate-200 text-sm", children: "Как считаются цифры" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "list-disc pl-4 space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Нагрузка (нед)" }),
        " — число уроков в расписании выбранного полугодия (классы «вне отчётов» не учитываются)."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
          "План ~",
          PLAN_WEEKS,
          " нед"
        ] }),
        " — нагрузка × ",
        PLAN_WEEKS,
        " (условная оценка месяца, не календарный месяц)."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Замены (+)" }),
        " — уроки, которые учитель ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "провёл вместо коллеги" }),
        " за выбранный период (",
        periodRange.label,
        ")."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Снято (замена)" }),
        " — свои уроки, которые ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "провёл другой" }),
        " учитель (не отмена и не «сам провёл»)."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Отмены" }),
        " — уроки со статусом «отменён»; в оценку ± не входят, показываются отдельно."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Оценка (4 нед ± замены)" }),
        " = План ~",
        PLAN_WEEKS,
        " нед + Замены − Снято. Это ориентир, не официальная тарификация."
      ] })
    ] })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-6xl mx-auto w-full pb-20", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 mb-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "app-mobile-page-head text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "BarChart2", className: "text-indigo-600 dark:text-indigo-400" }),
          " Отчёты"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2 sm:gap-3 items-center w-full md:w-auto", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl p-1.5 pl-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-slate-500 dark:text-slate-400", children: "Расписание:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: selectedSemester,
                onChange: (e) => setSelectedSemester(Number(e.target.value)),
                className: "bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 1, children: "1-е (Сен–Дек)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 2, children: "2-е (Янв–Май)" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl p-1.5 pl-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-slate-500 dark:text-slate-400", children: "Период замен:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: periodMode,
                onChange: (e) => setPeriodMode(e.target.value),
                className: "bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "semester", children: "Полугодие" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "month", children: "Месяц" })
                ]
              }
            ),
            periodMode === "month" && /* @__PURE__ */ jsxRuntimeExports.jsx(
              DateInput,
              {
                type: "month",
                value: selectedMonth,
                onChange: setSelectedMonth,
                className: "bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none w-28"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: downloadReport,
              className: "px-4 py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-900/50",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", size: 16 }),
                " Скачать CSV"
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-slate-500 dark:text-slate-400 mb-4", children: [
        "Замены и рейтинг: ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-slate-700 dark:text-slate-300", children: periodRange.label }),
        " · ",
        "Нагрузка из расписания: ",
        selectedSemester === 1 ? "1-е" : "2-е",
        " полугодие",
        " · ",
        "Смен кабинета: ",
        summary.roomChanges,
        ". На часы учителя они не влияют."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-indigo-50 dark:bg-indigo-900/20 px-3 py-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase font-bold text-indigo-500", children: "С нагрузкой" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-black text-indigo-800 dark:text-indigo-200", children: summary.teachersWithLoad })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-slate-50 dark:bg-slate-700/40 px-3 py-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase font-bold text-slate-500", children: "Ср. уроков/нед" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-black text-slate-800 dark:text-slate-100", children: summary.avgWeekly })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-emerald-50 dark:bg-emerald-900/20 px-3 py-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase font-bold text-emerald-600", children: "Замен за период" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-black text-emerald-800 dark:text-emerald-200", children: summary.totalTaken })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-rose-50 dark:bg-rose-900/20 px-3 py-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase font-bold text-rose-500", children: "Отмен за период" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-black text-rose-800 dark:text-rose-200", children: summary.totalCancelled })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2 bg-slate-100 dark:bg-slate-700 p-1 rounded-xl w-fit overflow-x-auto max-w-full", children: [
        ["load", "Тарификация"],
        ["sanpin", "СанПиН"],
        ["rating", "Рейтинг"],
        ["builder", "Конструктор"]
      ].map(([id, label]) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => setReportTab(id),
          className: `px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${reportTab === id ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400"}`,
          children: label
        },
        id
      )) })
    ] }),
    reportTab === "load" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4 sm:p-6", children: [
      filtersBar,
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto overflow-y-auto max-h-[70vh] max-w-full rounded-xl border border-slate-100 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-left border-collapse min-w-[720px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "sticky top-0 z-10 bg-slate-50 dark:bg-slate-700 border-b border-slate-200 dark:border-slate-600", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          thSortable("name", "Учитель"),
          thSortable("weeklyHours", "Нед", "text-right"),
          thSortable("plan4w", `~${PLAN_WEEKS} нед`, "text-right"),
          thSortable("subsTaken", "+ Замены", "text-right text-emerald-600"),
          thSortable("replacedAway", "Снято", "text-right text-amber-600"),
          thSortable("cancelled", "Отмены", "text-right text-red-500"),
          thSortable("netEstimate", "Оценка", "text-right"),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3 md:p-4 font-bold text-slate-500 dark:text-slate-400 text-xs uppercase w-1/4", children: "Детализация" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: emptyTableMessage ? /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 8, className: "p-10 text-center text-slate-500 dark:text-slate-400", children: emptyTableMessage }) }) : filteredSortedRows.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-700/50", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 md:p-4 font-bold text-slate-800 dark:text-slate-200", children: row.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 md:p-4 text-right font-mono", children: row.weeklyHours }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 md:p-4 text-right font-mono text-slate-500", children: row.plan4w }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 md:p-4 text-right font-mono text-emerald-600 font-bold", children: row.subsTaken > 0 ? `+${row.subsTaken}` : "0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 md:p-4 text-right font-mono text-amber-600 font-bold", children: row.replacedAway > 0 ? `−${row.replacedAway}` : "0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 md:p-4 text-right font-mono text-red-500 font-bold", children: row.cancelled > 0 ? row.cancelled : "0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 md:p-4 text-right font-mono font-black text-lg", children: row.netEstimate }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 md:p-4 text-xs text-slate-500 dark:text-slate-400", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1", children: Object.entries(row.subjectBreakdown).map(([s, c]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "span",
            {
              className: "bg-slate-100 dark:bg-slate-600 px-1.5 py-0.5 rounded",
              children: [
                s,
                ": ",
                c
              ]
            },
            s
          )) }) })
        ] }, row.id)) })
      ] }) }),
      !emptyTableMessage && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 text-xs text-slate-400", children: [
        "Показано: ",
        summary.shown,
        " из ",
        tariffData.length,
        " учителей"
      ] }),
      legendBlock
    ] }),
    reportTab === "sanpin" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-2 bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg dark:text-white", children: "График сложности" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              value: selectedClassId,
              onChange: (e) => setSelectedClassId(e.target.value),
              className: "border dark:border-slate-600 p-2 rounded-lg bg-transparent dark:text-white outline-none",
              children: (reportableClasses.length ? reportableClasses : classes).map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c.id, children: c.name }, c.id))
            }
          )
        ] }),
        sanPinData.every((d) => d.value === 0) ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-12 text-center text-slate-500 dark:text-slate-400", children: "Нет уроков у этого класса в выбранном полугодии" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(BarChart, { items: sanPinData, max: sanPinMax, barClassName: "bg-indigo-500" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 text-xs text-slate-500 dark:text-slate-400", children: "Баллы — сумма трудности предметов за день (из справочника). Рекомендуемый пик: среда / четверг. Подробный разбор нарушений — в разделе «Экспорт» → СанПиН." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-900", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-indigo-900 dark:text-indigo-300 mb-4", children: "Нормы СанПиН" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "space-y-3 text-sm text-indigo-800 dark:text-indigo-400", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-1.5 h-1.5 mt-1.5 bg-indigo-500 rounded-full shrink-0" }),
            "Равномерное распределение нагрузки"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-1.5 h-1.5 mt-1.5 bg-indigo-500 rounded-full shrink-0" }),
            "Тяжёлые предметы не в 1-й и не в последний урок подряд"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-1.5 h-1.5 mt-1.5 bg-indigo-500 rounded-full shrink-0" }),
            "Контрольные работы предпочтительно во вт/ср"
          ] })
        ] })
      ] })
    ] }),
    reportTab === "rating" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-slate-500 dark:text-slate-400 px-1", children: [
        "За период: ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { className: "text-slate-700 dark:text-slate-200", children: periodRange.label }),
        ". Те же правила, что в тарификации: замена другим ≠ отмена ≠ «сам провёл»."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-bold text-lg text-emerald-600 mb-4 flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "TrendingUp", size: 20 }),
            " Герои замен (топ-5)"
          ] }),
          ratings.heroes.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-500 py-8 text-center", children: "Нет замен за период" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
            BarChart,
            {
              items: ratings.heroes.map((h) => ({ label: h.name, value: h.count })),
              max: Math.max(...ratings.heroes.map((h) => h.count), 1),
              barClassName: "bg-emerald-500"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-xs text-slate-400", children: "Уроки, проведённые вместо коллеги" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-bold text-lg text-amber-600 mb-4 flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Activity", size: 20 }),
            " Снятые уроки (топ-5)"
          ] }),
          ratings.removed.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-500 py-8 text-center", children: "Нет снятых уроков за период" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
            BarChart,
            {
              items: ratings.removed.map((h) => ({ label: h.name, value: h.count })),
              max: Math.max(...ratings.removed.map((h) => h.count), 1),
              barClassName: "bg-amber-500"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-xs text-slate-400", children: "Замена другим + отмены" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-bold text-lg text-red-500 mb-4 flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Calendar", size: 20 }),
            " Дни недоступности (топ-5)"
          ] }),
          ratings.unavailableDays.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-500 py-8 text-center", children: "Нет отмеченных дней недоступности" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
            BarChart,
            {
              items: ratings.unavailableDays.map((h) => ({ label: h.name, value: h.count })),
              max: Math.max(...ratings.unavailableDays.map((h) => h.count), 1),
              barClassName: "bg-red-500"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-xs text-slate-400", children: "Из карточки учителя (не то же самое, что «снятые уроки»)" })
        ] })
      ] })
    ] }),
    reportTab === "builder" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
      filtersBar,
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg text-slate-800 dark:text-white mb-2", children: "Колонки" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: REPORT_COLUMNS.map((col) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => toggleColumn(col.key),
            disabled: col.key === "name" && selectedColumns.includes("name"),
            className: `px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${selectedColumns.includes(col.key) ? "bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-900/30 dark:border-indigo-800 dark:text-indigo-300" : "bg-white border-slate-200 text-slate-500 hover:border-indigo-300 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-400"}`,
            children: col.label
          },
          col.key
        )) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-auto max-h-[70vh] rounded-xl border border-slate-200 dark:border-slate-600", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-left border-collapse min-w-[480px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "sticky top-0 z-10 bg-slate-50 dark:bg-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: selectedColumns.map((colKey) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "th",
          {
            className: "p-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase border-b border-slate-200 dark:border-slate-600 cursor-pointer select-none hover:text-indigo-600",
            onClick: () => handleSort(colKey),
            children: [
              REPORT_COLUMNS.find((c) => c.key === colKey)?.label,
              sortIndicator(colKey)
            ]
          },
          colKey
        )) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: emptyTableMessage ? /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "td",
          {
            colSpan: Math.max(selectedColumns.length, 1),
            className: "p-10 text-center text-slate-500",
            children: emptyTableMessage
          }
        ) }) : filteredSortedRows.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-700/50", children: selectedColumns.map((colKey) => {
          const cellValue = row[colKey];
          return /* @__PURE__ */ jsxRuntimeExports.jsx(
            "td",
            {
              className: "p-3 text-sm text-slate-700 dark:text-slate-300",
              children: typeof cellValue === "object" ? "" : cellValue
            },
            `${row.id}-${colKey}`
          );
        }) }, row.id)) })
      ] }) }),
      legendBlock
    ] })
  ] });
};

export { ReportsPage };
