import { u as useStaticData, a as useScheduleData, c as useAuth, b as useToast, r as reactExports, e as formatDateISO, a3 as parseDateSafe, g as generateId, j as jsxRuntimeExports, I as Icon, D as DateInput, f as formatDateEuropean, a5 as formatMonthLong, M as Modal, ab as getMonthOrNow, p as purify } from './index-B6Tg9B4e.js';

const AbsenteeismPage = () => {
  const { classes } = useStaticData();
  const { absenteeismRecords, saveScheduleData } = useScheduleData();
  const { role, user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = role === "admin" || role === "superadmin";
  const isTeacher = role === "teacher";
  const [selectedDate, setSelectedDate] = reactExports.useState(formatDateISO());
  const [viewMode, setViewMode] = reactExports.useState("day");
  const [selectedMonth, setSelectedMonth] = reactExports.useState(() => {
    const now = /* @__PURE__ */ new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [editingRecord, setEditingRecord] = reactExports.useState(null);
  const [selectedClassId, setSelectedClassId] = reactExports.useState("");
  const [absences, setAbsences] = reactExports.useState([]);
  const [newStudentName, setNewStudentName] = reactExports.useState("");
  const [newAbsenceReason, setNewAbsenceReason] = reactExports.useState("illness");
  const [newOtherReason, setNewOtherReason] = reactExports.useState("");
  const printRef = reactExports.useRef(null);
  const recordsForDate = reactExports.useMemo(() => {
    return absenteeismRecords.filter((r) => r.date === selectedDate);
  }, [absenteeismRecords, selectedDate]);
  const recordsForMonth = reactExports.useMemo(() => {
    const [year, month] = selectedMonth.split("-").map(Number);
    return absenteeismRecords.filter((r) => {
      const recordDate = parseDateSafe(r.date);
      return recordDate?.getFullYear() === year && recordDate.getMonth() + 1 === month;
    });
  }, [absenteeismRecords, selectedMonth]);
  const pendingClasses = reactExports.useMemo(() => {
    const submittedClassIds = recordsForDate.map((r) => r.classId);
    return classes.filter((c) => !submittedClassIds.includes(c.id)).sort((a, b) => {
      const orderA = typeof a.order === "number" ? a.order : 999999;
      const orderB = typeof b.order === "number" ? b.order : 999999;
      if (orderA !== orderB) return orderA - orderB;
      return a.name.localeCompare(b.name, "ru", { numeric: true });
    });
  }, [classes, recordsForDate]);
  const submittedRecords = reactExports.useMemo(() => {
    return recordsForDate.sort((a, b) => {
      const classA = classes.find((c) => c.id === a.classId);
      const classB = classes.find((c) => c.id === b.classId);
      const orderA = typeof classA?.order === "number" ? classA.order : 999999;
      const orderB = typeof classB?.order === "number" ? classB.order : 999999;
      if (orderA !== orderB) return orderA - orderB;
      return (classA?.name || "").localeCompare(classB?.name || "", "ru", { numeric: true });
    });
  }, [recordsForDate, classes]);
  const getClassName = (classId) => {
    return classes.find((c) => c.id === classId)?.name || classId;
  };
  const getReasonLabel = (reason, other) => {
    switch (reason) {
      case "statement":
        return "Заявление";
      case "illness":
        return "Болезнь";
      case "abroad":
        return "За пределами РБ";
      case "disrespectful":
        return "Неуважительная";
      case "other":
        return other || "Другое";
      default:
        return reason;
    }
  };
  const monthlyStats = reactExports.useMemo(() => {
    const stats = {};
    classes.forEach((c) => {
      stats[c.id] = { total: 0, reasons: {} };
    });
    recordsForMonth.forEach((record) => {
      if (!stats[record.classId]) {
        stats[record.classId] = { total: 0, reasons: {} };
      }
      record.absences.forEach((abs) => {
        stats[record.classId].total++;
        const reasonKey = abs.reason === "other" ? "Другое" : getReasonLabel(abs.reason);
        stats[record.classId].reasons[reasonKey] = (stats[record.classId].reasons[reasonKey] || 0) + 1;
      });
    });
    return Object.entries(stats).map(([classId, data]) => ({
      classId,
      ...data
    })).sort((a, b) => {
      const classA = classes.find((c) => c.id === a.classId);
      const classB = classes.find((c) => c.id === b.classId);
      const orderA = typeof classA?.order === "number" ? classA.order : 999999;
      const orderB = typeof classB?.order === "number" ? classB.order : 999999;
      if (orderA !== orderB) return orderA - orderB;
      return (classA?.name || "").localeCompare(classB?.name || "", "ru", { numeric: true });
    });
  }, [recordsForMonth, classes]);
  const dailyStats = reactExports.useMemo(() => {
    const stats = {};
    classes.forEach((c) => {
      stats[c.id] = { total: 0, reasons: {} };
    });
    recordsForDate.forEach((record) => {
      if (!stats[record.classId]) {
        stats[record.classId] = { total: 0, reasons: {} };
      }
      record.absences.forEach((abs) => {
        stats[record.classId].total++;
        const reasonKey = abs.reason === "other" ? "Другое" : getReasonLabel(abs.reason);
        stats[record.classId].reasons[reasonKey] = (stats[record.classId].reasons[reasonKey] || 0) + 1;
      });
    });
    return Object.entries(stats).map(([classId, data]) => ({
      classId,
      ...data
    })).sort((a, b) => {
      const classA = classes.find((c) => c.id === a.classId);
      const classB = classes.find((c) => c.id === b.classId);
      const orderA = typeof classA?.order === "number" ? classA.order : 999999;
      const orderB = typeof classB?.order === "number" ? classB.order : 999999;
      if (orderA !== orderB) return orderA - orderB;
      return (classA?.name || "").localeCompare(classB?.name || "", "ru", { numeric: true });
    });
  }, [recordsForDate, classes]);
  const openModal = (classId, record) => {
    if (record) {
      setEditingRecord(record);
      setSelectedClassId(record.classId);
      setAbsences([...record.absences]);
    } else {
      setEditingRecord(null);
      setSelectedClassId(classId || "");
      setAbsences([]);
    }
    setNewStudentName("");
    setNewAbsenceReason("illness");
    setNewOtherReason("");
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRecord(null);
    setSelectedClassId("");
    setAbsences([]);
  };
  const addStudent = () => {
    if (!newStudentName.trim()) {
      addToast({ type: "warning", title: "Введите ФИО учащегося" });
      return;
    }
    if (absences.length >= 25) {
      addToast({ type: "warning", title: "Максимально 25 отсутствующих" });
      return;
    }
    if (newAbsenceReason === "other" && !newOtherReason.trim()) {
      addToast({ type: "warning", title: "Укажите причину" });
      return;
    }
    setAbsences([
      ...absences,
      {
        studentName: newStudentName.trim(),
        reason: newAbsenceReason,
        otherReason: newAbsenceReason === "other" ? newOtherReason.trim() : void 0
      }
    ]);
    setNewStudentName("");
    setNewAbsenceReason("illness");
    setNewOtherReason("");
  };
  const removeStudent = (index) => {
    const newAbsences = [...absences];
    newAbsences.splice(index, 1);
    setAbsences(newAbsences);
  };
  const saveRecord = reactExports.useCallback(async () => {
    if (!selectedClassId) {
      addToast({ type: "warning", title: "Выберите класс" });
      return;
    }
    const record = {
      id: editingRecord ? editingRecord.id : generateId(),
      date: selectedDate,
      classId: selectedClassId,
      absences,
      enteredBy: editingRecord?.enteredBy || user?.id,
      enteredAt: editingRecord?.enteredAt || (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      // Ensure update timestamp for syncing
      updatedBy: user?.email || "unknown"
      // Track who updated
    };
    const updatedRecords = editingRecord ? absenteeismRecords.map((r) => r.id === record.id ? record : r) : [...absenteeismRecords, record];
    try {
      await saveScheduleData({ absenteeismRecords: updatedRecords });
      addToast({ type: "success", title: editingRecord ? "Запись обновлена" : "Запись сохранена" });
      closeModal();
    } catch {
      addToast({ type: "danger", title: "Ошибка сохранения", message: "Не удалось сохранить запись о пропуске" });
    }
  }, [selectedClassId, absences, editingRecord, absenteeismRecords, saveScheduleData, selectedDate, user, addToast]);
  const deleteRecord = async () => {
    if (!editingRecord) return;
    if (window.confirm('Вы уверены, что хотите удалить запись? Класс вернется в список "Не заполнено".')) {
      const updatedRecords = absenteeismRecords.filter((r) => r.id !== editingRecord.id);
      try {
        await saveScheduleData({ absenteeismRecords: updatedRecords });
        addToast({ type: "success", title: "Запись удалена" });
        closeModal();
      } catch {
        addToast({ type: "danger", title: "Ошибка удаления", message: "Не удалось удалить запись о пропуске" });
      }
    }
  };
  const exportToPDF = () => {
    if (!printRef.current) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      addToast({ type: "warning", title: "Разрешите всплывающие окна для экспорта" });
      return;
    }
    const printContent = purify.sanitize(printRef.current.innerHTML);
    printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Отчёт по пропускам</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                    th { background-color: #f0f0f0; font-weight: bold; }
                    .text-center { text-align: center; }
                    h1 { text-align: center; margin-bottom: 20px; }
                    @media print {
                        @page { margin: 1cm; }
                    }
                </style>
            </head>
            <body>
                ${printContent}
            </body>
            </html>
        `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };
  if (!isAdmin && !isTeacher) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center justify-center h-full text-slate-500", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Shield", size: 48, className: "mb-4" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-lg font-medium", children: "Доступ запрещен" })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-dark-800 p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-page-head", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3 tracking-tight", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-2.5 bg-rose-100 dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-400 shadow-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "UserX", size: 22 }) }),
          "Пропуски занятий"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500 dark:text-slate-400 mt-1 text-sm sm:text-base", children: "Учёт отсутствующих учащихся" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-start md:justify-end gap-2 sm:gap-3 w-full md:w-auto min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex min-w-0 bg-slate-100 dark:bg-dark-700 p-1 rounded-xl", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => setViewMode("day"),
              className: `flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "day" ? "bg-white dark:bg-dark-600 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"}`,
              children: "День"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => setViewMode("month"),
              className: `flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "month" ? "bg-white dark:bg-dark-600 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"}`,
              children: "Месяц"
            }
          )
        ] }),
        viewMode === "day" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          DateInput,
          {
            value: selectedDate,
            onChange: setSelectedDate,
            className: "min-w-0 flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          DateInput,
          {
            type: "month",
            value: selectedMonth,
            onChange: setSelectedMonth,
            className: "px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            onClick: exportToPDF,
            className: "flex shrink-0 items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-lg shadow-indigo-200 dark:shadow-none",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Printer", size: 18 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "Отчет" })
            ]
          }
        )
      ] })
    ] }),
    viewMode === "day" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-1 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "AlertCircle", className: "text-amber-500", size: 20 }),
          "Не заполнено (",
          pendingClasses.length,
          ")"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3", children: [
          pendingClasses.map((cls) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: () => openModal(cls.id),
              className: "p-3 bg-white dark:bg-dark-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-md transition-all text-left group",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-lg text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400", children: cls.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-400", children: "Нажмите для заполнения" })
              ]
            },
            cls.id
          )),
          pendingClasses.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "col-span-full p-6 text-center text-slate-400 bg-slate-50 dark:bg-dark-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700", children: "Все классы заполнили информацию" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-2 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "CheckCircle", className: "text-green-500", size: 20 }),
          "Заполнено (",
          submittedRecords.length,
          ")"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-dark-700/30 flex justify-between items-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-medium text-slate-700 dark:text-slate-200", children: [
            "Сводка пропусков за ",
            formatDateEuropean(selectedDate)
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: [
            submittedRecords.map((record) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                onClick: () => openModal(void 0, record),
                className: "p-4 hover:bg-slate-50 dark:hover:bg-dark-700/50 transition-colors cursor-pointer group",
                children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xl border border-indigo-100 dark:border-indigo-900/50", children: getClassName(record.classId) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-medium text-slate-800 dark:text-white", children: record.absences.length > 0 ? `Отсутствует: ${record.absences.length} чел.` : "Все присутствуют" }) })
                  ] }),
                  record.absences.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
                    record.absences.slice(0, 3).map((abs, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: "inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30",
                        children: abs.studentName
                      },
                      `${abs.studentName}-${abs.reason}-${idx}`
                    )),
                    record.absences.length > 3 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300", children: [
                      "+",
                      record.absences.length - 3,
                      " еще"
                    ] })
                  ] })
                ] })
              },
              record.id
            )),
            submittedRecords.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-8 text-center text-slate-400", children: "Нет данных за выбранную дату" })
          ] })
        ] })
      ] })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 border-b border-slate-200 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-lg font-semibold text-slate-800 dark:text-white", children: [
          "Статистика за",
          " ",
          formatMonthLong(selectedMonth)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500 mt-1", children: "Сводная таблица по всем классам" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-slate-50 dark:bg-dark-700/50 text-left", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-300", children: "Класс" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-300", children: "Всего пропусков" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-300", children: "По причинам" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: [
          monthlyStats.map((stat) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "tr",
            {
              className: "hover:bg-slate-50 dark:hover:bg-dark-700/50 transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-6 py-4 font-medium text-slate-800 dark:text-white", children: getClassName(stat.classId) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-6 py-4 text-slate-600 dark:text-slate-300", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stat.total > 0 ? "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400" : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"}`,
                    children: stat.total
                  }
                ) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-6 py-4 text-sm text-slate-600 dark:text-slate-400", children: stat.total > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: Object.entries(stat.reasons).map(([reason, count]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "span",
                  {
                    className: "inline-flex items-center gap-1 bg-slate-100 dark:bg-dark-700 px-2 py-1 rounded text-xs",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                        reason,
                        ":"
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: count })
                    ]
                  },
                  reason
                )) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-400", children: "—" }) })
              ]
            },
            stat.classId
          )),
          monthlyStats.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 3, className: "px-6 py-8 text-center text-slate-400", children: "Нет данных за выбранный месяц" }) })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { isOpen: isModalOpen, onClose: closeModal, title: `Пропуски: ${getClassName(selectedClassId)}`, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: "Добавить отсутствующего" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: newStudentName,
                onChange: (e) => setNewStudentName(e.target.value),
                placeholder: "ФИО учащегося",
                className: "flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: newAbsenceReason,
                onChange: (e) => setNewAbsenceReason(e.target.value),
                className: "px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-800 focus:outline-none focus:ring-2 focus:ring-indigo-500",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "illness", children: "Болезнь" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "statement", children: "Заявление" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "abroad", children: "За границей" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "disrespectful", children: "Неуважительная" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "other", children: "Другое" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: addStudent,
                className: "p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Plus", size: 20 })
              }
            )
          ] }),
          newAbsenceReason === "other" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: newOtherReason,
              onChange: (e) => setNewOtherReason(e.target.value),
              placeholder: "Укажите причину",
              className: "w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t border-slate-100 dark:border-slate-700 pt-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-sm font-medium text-slate-700 dark:text-slate-300 mb-3", children: [
            "Список отсутствующих (",
            absences.length,
            ")"
          ] }),
          absences.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center py-4 text-slate-400 bg-slate-50 dark:bg-dark-800/50 rounded-lg", children: "Нет отсутствующих" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar", children: absences.map((abs, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "flex items-center justify-between p-3 bg-slate-50 dark:bg-dark-700/50 rounded-lg border border-slate-100 dark:border-slate-700",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-medium text-slate-800 dark:text-white", children: abs.studentName }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500", children: getReasonLabel(abs.reason, abs.otherReason) })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    onClick: () => removeStudent(idx),
                    className: "text-slate-400 hover:text-red-500 transition-colors",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 16 })
                  }
                )
              ]
            },
            `${abs.studentName}-${abs.reason}-${idx}`
          )) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-700", children: [
        editingRecord && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            onClick: deleteRecord,
            className: "px-4 py-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors flex items-center gap-2",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 18 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "Удалить" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 ml-auto", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: closeModal,
              className: "px-4 py-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-dark-700 rounded-lg transition-colors",
              children: "Отмена"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: saveRecord,
              className: "px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors",
              children: "Сохранить"
            }
          )
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: printRef, className: "hidden print:block", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-black mb-4 text-center", children: viewMode === "day" ? `Отчёт по пропускам за ${formatDateEuropean(selectedDate)}` : `Отчёт по пропускам за ${getMonthOrNow(selectedMonth).toLocaleString("ru-RU", { month: "long", year: "numeric" })}` }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-slate-100", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2 text-left", children: "Класс" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2 text-center", children: "Всего" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2 text-center", children: "Болезнь" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2 text-center", children: "Заявление" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2 text-center", children: "Неуваж." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2 text-center", children: "За гран." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-300 px-4 py-2 text-center", children: "Другое" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: (viewMode === "day" ? dailyStats : monthlyStats).map((stat) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2", children: getClassName(stat.classId) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center font-bold", children: stat.total }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: stat.reasons["Болезнь"] || 0 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: stat.reasons["Заявление"] || 0 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: stat.reasons["Неуважительная"] || 0 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: stat.reasons["За пределами РБ"] || 0 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-300 px-4 py-2 text-center", children: stat.reasons["Другое"] || 0 })
        ] }, stat.classId)) })
      ] })
    ] }) })
  ] });
};

export { AbsenteeismPage };
