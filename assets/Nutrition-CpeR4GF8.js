import { u as useStaticData, a as useScheduleData, c as useAuth, b as useToast, r as reactExports, e as formatDateISO, a3 as parseDateSafe, g as generateId, j as jsxRuntimeExports, I as Icon, D as DateInput, f as formatDateEuropean, a5 as formatMonthLong, w as getDateOrToday, aa as BY_LOCALE, ab as getMonthOrNow, M as Modal, a9 as SearchableSelect, n as exportService } from './index-9oVu6tYg.js';

const isNutritionDateLocked = (date, lockEnabled, lockTime, bypass) => {
  if (!lockEnabled) return false;
  const today = formatDateISO();
  if (date < today) return true;
  if (date > today) return false;
  const [hh, mm] = (lockTime || "10:00").split(":").map((x) => Number(x) || 0);
  const now = /* @__PURE__ */ new Date();
  const deadline = /* @__PURE__ */ new Date();
  deadline.setHours(hh, mm, 0, 0);
  return now.getTime() >= deadline.getTime();
};
const NutritionPage = () => {
  const { classes, settings } = useStaticData();
  const { nutritionRecords, saveScheduleData } = useScheduleData();
  const { role, user, hasPermission } = useAuth();
  const { addToast } = useToast();
  const isAdmin = role === "admin" || role === "superadmin";
  const isCanteen = role === "canteen";
  const canEditNutrition = hasPermission("edit_nutrition");
  const [selectedDate, setSelectedDate] = reactExports.useState(formatDateISO());
  const [viewMode, setViewMode] = reactExports.useState("day");
  const [selectedMonth, setSelectedMonth] = reactExports.useState(() => {
    const now = /* @__PURE__ */ new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const dayLockedForStaff = reactExports.useMemo(
    () => isNutritionDateLocked(
      selectedDate,
      settings?.nutritionLockEnabled,
      settings?.nutritionLockTime),
    [selectedDate, settings?.nutritionLockEnabled, settings?.nutritionLockTime]
  );
  const canMutateDay = canEditNutrition && (!dayLockedForStaff || isAdmin);
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [editingRecord, setEditingRecord] = reactExports.useState(null);
  const [selectedClassId, setSelectedClassId] = reactExports.useState("");
  const [totalCount, setTotalCount] = reactExports.useState(0);
  const [benefitCount, setBenefitCount] = reactExports.useState(0);
  const printRef = reactExports.useRef(null);
  const recordsForDate = reactExports.useMemo(() => {
    return nutritionRecords.filter((r) => r.date === selectedDate);
  }, [nutritionRecords, selectedDate]);
  const recordsForMonth = reactExports.useMemo(() => {
    const [year, month] = selectedMonth.split("-").map(Number);
    return nutritionRecords.filter((r) => {
      const recordDate = parseDateSafe(r.date);
      return recordDate?.getFullYear() === year && recordDate.getMonth() + 1 === month;
    });
  }, [nutritionRecords, selectedMonth]);
  const dayStats = reactExports.useMemo(() => {
    const stats = {
      totalStudents: 0,
      totalBenefit: 0,
      totalRegular: 0,
      classCount: recordsForDate.length,
      records: recordsForDate
    };
    recordsForDate.forEach((r) => {
      stats.totalStudents += r.totalCount;
      stats.totalBenefit += r.benefitCount;
      stats.totalRegular += r.regularCount;
    });
    return stats;
  }, [recordsForDate]);
  const monthStats = reactExports.useMemo(() => {
    const statsByDate = /* @__PURE__ */ new Map();
    recordsForMonth.forEach((r) => {
      const existing = statsByDate.get(r.date) || { total: 0, benefit: 0, regular: 0, classCount: 0 };
      existing.total += r.totalCount;
      existing.benefit += r.benefitCount;
      existing.regular += r.regularCount;
      existing.classCount += 1;
      statsByDate.set(r.date, existing);
    });
    const total = Array.from(statsByDate.values()).reduce(
      (acc, day) => ({
        total: acc.total + day.total,
        benefit: acc.benefit + day.benefit,
        regular: acc.regular + day.regular,
        classCount: acc.classCount + day.classCount
      }),
      { total: 0, benefit: 0, regular: 0, classCount: 0 }
    );
    const avgPerDay = statsByDate.size > 0 ? {
      total: Math.round(total.total / statsByDate.size),
      benefit: Math.round(total.benefit / statsByDate.size),
      regular: Math.round(total.regular / statsByDate.size)
    } : { total: 0, benefit: 0, regular: 0 };
    return {
      total,
      avgPerDay,
      daysCount: statsByDate.size,
      statsByDate: Array.from(statsByDate.entries()).sort((a, b) => a[0].localeCompare(b[0]))
    };
  }, [recordsForMonth]);
  const getClassName = (classId) => {
    return classes.find((c) => c.id === classId)?.name || classId;
  };
  const getClassOrder = (classId) => {
    const cls = classes.find((c) => c.id === classId);
    if (!cls) return Number.MAX_SAFE_INTEGER;
    return typeof cls.order === "number" ? cls.order : Number.MAX_SAFE_INTEGER;
  };
  const openModal = (classId, record) => {
    if (!canMutateDay) {
      addToast({
        type: "warning",
        title: "День закрыт",
        message: isAdmin ? "Нет права редактировать питание" : `Ввод заблокирован после ${settings?.nutritionLockTime || "10:00"}. Обратитесь к администратору.`
      });
      return;
    }
    if (record) {
      setEditingRecord(record);
      setSelectedClassId(record.classId);
      setTotalCount(record.totalCount);
      setBenefitCount(record.benefitCount);
    } else {
      setEditingRecord(null);
      setSelectedClassId(classId || "");
      setTotalCount(0);
      setBenefitCount(0);
    }
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRecord(null);
    setSelectedClassId("");
    setTotalCount(0);
    setBenefitCount(0);
  };
  const saveRecord = reactExports.useCallback(async () => {
    if (!canMutateDay) {
      addToast({
        type: "warning",
        title: "День закрыт",
        message: `Редактирование недоступно после ${settings?.nutritionLockTime || "10:00"}.`
      });
      return;
    }
    if (!selectedClassId) {
      addToast({ type: "warning", title: "Выберите класс" });
      return;
    }
    if (totalCount < 0 || benefitCount < 0) {
      addToast({ type: "warning", title: "Количество не может быть отрицательным" });
      return;
    }
    if (benefitCount > totalCount) {
      addToast({ type: "warning", title: "Льготников не может быть больше общего количества" });
      return;
    }
    const regularCount = totalCount - benefitCount;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    let updatedRecords;
    if (editingRecord) {
      updatedRecords = nutritionRecords.map(
        (r) => r.id === editingRecord.id ? {
          ...r,
          classId: selectedClassId,
          totalCount,
          benefitCount,
          regularCount,
          enteredBy: user?.id || r.enteredBy,
          enteredAt: now
        } : r
      );
    } else {
      const existing = nutritionRecords.find((r) => r.date === selectedDate && r.classId === selectedClassId);
      if (existing) {
        updatedRecords = nutritionRecords.map(
          (r) => r.id === existing.id ? {
            ...r,
            totalCount,
            benefitCount,
            regularCount,
            enteredBy: user?.id || r.enteredBy,
            enteredAt: now
          } : r
        );
      } else {
        const newRecord = {
          id: generateId(),
          date: selectedDate,
          classId: selectedClassId,
          totalCount,
          benefitCount,
          regularCount,
          enteredBy: user?.id,
          enteredAt: now
        };
        updatedRecords = [...nutritionRecords, newRecord];
      }
    }
    try {
      await saveScheduleData({ nutritionRecords: updatedRecords });
      addToast({ type: "success", title: "Данные сохранены" });
      closeModal();
    } catch (err) {
      addToast({
        type: "danger",
        title: "Ошибка сохранения",
        message: "Не удалось сохранить. Проверьте интернет и попробуйте снова."
      });
      console.error(err);
    }
  }, [
    canMutateDay,
    settings?.nutritionLockTime,
    selectedClassId,
    totalCount,
    benefitCount,
    editingRecord,
    selectedDate,
    nutritionRecords,
    saveScheduleData,
    user,
    addToast
  ]);
  const deleteRecord = reactExports.useCallback(
    async (recordId) => {
      const record = nutritionRecords.find((r) => r.id === recordId);
      if (!record) return;
      if (!canMutateDay) {
        addToast({
          type: "warning",
          title: "День закрыт",
          message: `Удаление недоступно после ${settings?.nutritionLockTime || "10:00"}.`
        });
        return;
      }
      if (!canEditNutrition) {
        addToast({ type: "warning", title: "У вас нет права удалять записи о питании" });
        return;
      }
      if (!isAdmin && record.enteredBy !== user?.id) {
        addToast({ type: "warning", title: "Вы можете удалять только свои записи" });
        return;
      }
      if (!window.confirm("Удалить запись?")) return;
      const updatedRecords = nutritionRecords.filter((r) => r.id !== recordId);
      try {
        await saveScheduleData({ nutritionRecords: updatedRecords });
        addToast({ type: "success", title: "Запись удалена" });
      } catch (err) {
        addToast({
          type: "danger",
          title: "Ошибка удаления",
          message: "Не удалось удалить. Проверьте интернет."
        });
        console.error(err);
      }
    },
    [nutritionRecords, saveScheduleData, canEditNutrition, isAdmin, user, addToast, canMutateDay, settings?.nutritionLockTime]
  );
  const exportToPDF = () => {
    if (!printRef.current) return;
    const printContent = printRef.current.innerHTML;
    const success = exportService.printHTML(printContent, "Отчёт по питанию");
    if (!success) {
      addToast({ type: "warning", title: "Разрешите всплывающие окна для экспорта" });
    }
  };
  const teacherClasses = reactExports.useMemo(() => {
    if (isAdmin) return classes;
    if (!user) return [];
    return classes;
  }, [classes, isAdmin, user]);
  const classesWithoutData = reactExports.useMemo(() => {
    if (viewMode !== "day") return [];
    const todayRecords = recordsForDate.map((r) => r.classId);
    return classes.filter((cls) => !todayRecords.includes(cls.id)).sort((a, b) => {
      const orderA = typeof a.order === "number" ? a.order : Number.MAX_SAFE_INTEGER;
      const orderB = typeof b.order === "number" ? b.order : Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return a.name.localeCompare(b.name);
    });
  }, [classes, recordsForDate, viewMode]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-7xl mx-auto w-full pb-20", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6 bg-white dark:bg-dark-800 p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-page-head", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-1 tracking-tight", children: "Питание" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500 dark:text-slate-400 text-sm sm:text-base", children: isAdmin ? "Управление питанием и статистика" : isCanteen ? "Просмотр данных о питании" : "Ввод данных о питании" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 w-full lg:w-auto min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => setViewMode(viewMode === "day" ? "month" : "day"),
            className: "px-3 sm:px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors font-semibold text-sm shrink-0",
            children: viewMode === "day" ? "За месяц" : "За день"
          }
        ),
        (isAdmin || isCanteen) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            onClick: exportToPDF,
            className: "px-3 sm:px-4 py-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-semibold flex items-center gap-2 text-sm min-w-0 shadow-sm shadow-indigo-500/25",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Download", size: 18, className: "shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: "Экспорт PDF" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-6 flex flex-wrap items-center gap-4", children: viewMode === "day" ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Дата:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        DateInput,
        {
          value: selectedDate,
          onChange: setSelectedDate,
          className: "px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white shrink-0"
        }
      ),
      dayLockedForStaff && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-xl", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Lock", size: 16 }),
        isAdmin ? `День закрыт для сотрудников (после ${settings?.nutritionLockTime || "10:00"}) — вы можете править` : `День закрыт для ввода (после ${settings?.nutritionLockTime || "10:00"})`
      ] }),
      !dayLockedForStaff && settings?.nutritionLockEnabled && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-500 dark:text-slate-400", children: [
        "Блокировка для сотрудников сегодня в ",
        settings.nutritionLockTime || "10:00"
      ] })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Месяц:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "month",
          value: selectedMonth,
          onChange: (e) => setSelectedMonth(e.target.value),
          className: "px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
        }
      )
    ] }) }),
    viewMode === "day" && classesWithoutData.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-amber-500 text-white p-2.5 rounded-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "AlertTriangle", size: 20 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg text-slate-800 dark:text-white", children: "Классы без данных за сегодня" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-slate-600 dark:text-slate-400", children: [
            classesWithoutData.length,
            " ",
            classesWithoutData.length === 1 ? "класс" : classesWithoutData.length < 5 ? "класса" : "классов",
            " ",
            "не внесли данные"
          ] })
        ] })
      ] }),
      canMutateDay ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: classesWithoutData.map((cls) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => {
            setSelectedDate(formatDateISO());
            openModal(cls.id);
          },
          className: "px-4 py-2 bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors",
          children: cls.name
        },
        cls.id
      )) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: classesWithoutData.map((cls) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          className: "px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-amber-300 dark:border-amber-700 rounded-xl text-sm font-semibold text-slate-500 dark:text-slate-400",
          children: cls.name
        },
        cls.id
      )) })
    ] }),
    viewMode === "day" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4 mb-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-500 dark:text-slate-400 mb-1", children: "Всего питающихся" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-3xl font-black text-slate-800 dark:text-white", children: dayStats.totalStudents })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-500 dark:text-slate-400 mb-1", children: "Льготники" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-3xl font-black text-indigo-600", children: dayStats.totalBenefit })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-500 dark:text-slate-400 mb-1", children: "Обычные" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-3xl font-black text-green-600", children: dayStats.totalRegular })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-500 dark:text-slate-400 mb-1", children: "Классов" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-3xl font-black text-slate-800 dark:text-white", children: dayStats.classCount })
      ] })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4 mb-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-500 dark:text-slate-400 mb-1", children: "Всего за месяц" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-3xl font-black text-slate-800 dark:text-white", children: monthStats.total.total }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-400 mt-1", children: [
          "Среднее: ",
          monthStats.avgPerDay.total,
          "/день"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-500 dark:text-slate-400 mb-1", children: "Льготники" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-3xl font-black text-indigo-600", children: monthStats.total.benefit }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-400 mt-1", children: [
          "Среднее: ",
          monthStats.avgPerDay.benefit,
          "/день"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-500 dark:text-slate-400 mb-1", children: "Обычные" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-3xl font-black text-green-600", children: monthStats.total.regular }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-400 mt-1", children: [
          "Среднее: ",
          monthStats.avgPerDay.regular,
          "/день"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-500 dark:text-slate-400 mb-1", children: "Дней с данными" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-3xl font-black text-slate-800 dark:text-white", children: monthStats.daysCount })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg font-bold text-slate-800 dark:text-white", children: viewMode === "day" ? `Данные за ${formatDateEuropean(selectedDate)}` : `Данные за ${formatMonthLong(selectedMonth)}` }),
        canMutateDay && viewMode === "day" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            onClick: () => openModal(),
            className: "px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-semibold flex items-center gap-2",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Plus", size: 18 }),
              "Добавить"
            ]
          }
        )
      ] }),
      viewMode === "day" ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto mobile-table-scroll w-full max-w-full min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-900", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Класс" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Всего" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Льготники" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Обычные" }),
          canMutateDay && /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Действия" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-200 dark:divide-slate-700", children: recordsForDate.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "td",
          {
            colSpan: canMutateDay ? 5 : 4,
            className: "px-4 py-8 text-center text-slate-500 dark:text-slate-400",
            children: "Нет данных за выбранную дату"
          }
        ) }) : recordsForDate.slice().sort((a, b) => {
          const orderA = getClassOrder(a.classId);
          const orderB = getClassOrder(b.classId);
          if (orderA !== orderB) return orderA - orderB;
          return getClassName(a.classId).localeCompare(getClassName(b.classId));
        }).map((record) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "tr",
          {
            className: "hover:bg-slate-50 dark:hover:bg-slate-700/50",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 font-semibold text-slate-800 dark:text-white", children: getClassName(record.classId) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-center text-slate-700 dark:text-slate-300", children: record.totalCount }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-center text-indigo-600 font-semibold", children: record.benefitCount }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-center text-green-600 font-semibold", children: record.regularCount }),
              canMutateDay && /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    onClick: () => openModal(void 0, record),
                    className: "p-2 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-600 rounded-lg transition-colors",
                    title: "Редактировать",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit", size: 18 })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    onClick: () => deleteRecord(record.id),
                    className: "p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 rounded-lg transition-colors",
                    title: "Удалить",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 18 })
                  }
                )
              ] }) })
            ]
          },
          record.id
        )) })
      ] }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto mobile-table-scroll w-full max-w-full min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-900", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Дата" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Всего" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Льготники" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Обычные" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-300", children: "Классов" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-200 dark:divide-slate-700", children: monthStats.statsByDate.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "td",
          {
            colSpan: 5,
            className: "px-4 py-8 text-center text-slate-500 dark:text-slate-400",
            children: "Нет данных за выбранный месяц"
          }
        ) }) : monthStats.statsByDate.map(([date, stats]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-700/50", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 font-semibold text-slate-800 dark:text-white", children: getDateOrToday(date).toLocaleDateString(BY_LOCALE, {
            weekday: "short",
            day: "numeric",
            month: "short"
          }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-center text-slate-700 dark:text-slate-300", children: stats.total }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-center text-indigo-600 font-semibold", children: stats.benefit }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-center text-green-600 font-semibold", children: stats.regular }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-center text-slate-500 dark:text-slate-400", children: stats.classCount })
        ] }, date)) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: printRef, className: "hidden print:block", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-black mb-4 text-center", children: "Отчёт по питанию" }),
      viewMode === "day" ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-center mb-6 text-slate-600", children: [
          "Дата:",
          " ",
          getDateOrToday(selectedDate).toLocaleDateString(BY_LOCALE, {
            day: "numeric",
            month: "long",
            year: "numeric"
          })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-slate-100", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2 text-left", children: "Класс" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2", children: "Всего" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2", children: "Льготники" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2", children: "Обычные" })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: recordsForDate.slice().sort((a, b) => {
            const orderA = getClassOrder(a.classId);
            const orderB = getClassOrder(b.classId);
            if (orderA !== orderB) return orderA - orderB;
            return getClassName(a.classId).localeCompare(getClassName(b.classId));
          }).map((record) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2", children: getClassName(record.classId) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: record.totalCount }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: record.benefitCount }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: record.regularCount })
          ] }, record.id)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tfoot", { className: "bg-slate-100 font-bold", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2", children: "Итого" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: dayStats.totalStudents }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: dayStats.totalBenefit }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: dayStats.totalRegular })
          ] }) })
        ] })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-center mb-6 text-slate-600", children: [
          "Месяц:",
          " ",
          getMonthOrNow(selectedMonth).toLocaleDateString(BY_LOCALE, {
            month: "long",
            year: "numeric"
          })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-slate-100", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2 text-left", children: "Дата" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2", children: "Всего" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2", children: "Льготники" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2", children: "Обычные" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2", children: "Классов" })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: monthStats.statsByDate.map(([date, stats]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2", children: formatDateEuropean(date) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: stats.total }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: stats.benefit }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: stats.regular }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: stats.classCount })
          ] }, date)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("tfoot", { className: "bg-slate-100 font-bold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2", children: "Итого" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: monthStats.total.total }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: monthStats.total.benefit }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: monthStats.total.regular }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: "-" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2", children: "Среднее за день" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: monthStats.avgPerDay.total }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: monthStats.avgPerDay.benefit }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: monthStats.avgPerDay.regular }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: "-" })
            ] })
          ] })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        isOpen: isModalOpen,
        onClose: closeModal,
        title: editingRecord ? "Редактировать запись" : "Добавить запись",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2", children: "Класс" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              SearchableSelect,
              {
                options: teacherClasses.slice().sort((a, b) => a.name.localeCompare(b.name)).map((cls) => ({
                  value: cls.id,
                  label: cls.name
                })),
                value: selectedClassId || null,
                onChange: (value) => setSelectedClassId(String(value)),
                placeholder: "Выберите класс"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2", children: "Общее количество питающихся" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                inputMode: "numeric",
                min: "0",
                value: totalCount,
                onChange: (e) => {
                  const val = parseInt(e.target.value) || 0;
                  setTotalCount(val);
                  if (val < benefitCount) {
                    setBenefitCount(val);
                  }
                },
                className: "w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2", children: "Из них льготников" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                inputMode: "numeric",
                min: "0",
                max: totalCount,
                value: benefitCount,
                onChange: (e) => {
                  const val = parseInt(e.target.value) || 0;
                  setBenefitCount(Math.min(val, totalCount));
                },
                className: "w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-slate-50 dark:bg-slate-700 rounded-xl p-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-600 dark:text-slate-400 mb-1", children: "Обычных (автоматически)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-2xl font-bold text-green-600", children: totalCount - benefitCount })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 pt-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: saveRecord,
                className: "flex-1 px-4 py-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-semibold",
                children: "Сохранить"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: closeModal,
                className: "px-4 py-3 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors font-semibold",
                children: "Отмена"
              }
            )
          ] })
        ] })
      }
    )
  ] });
};

export { NutritionPage };
