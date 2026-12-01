import { u as useStaticData, a as useScheduleData, b as useToast, c as useAuth, r as reactExports, S as Shift, j as jsxRuntimeExports, I as Icon, d as StaggerContainer, f as formatDateEuropean, M as Modal, D as DateInput, R as ROOM_TYPES, g as generateId, o as offerUndo } from './index-9kzRMtco.js';

const lessonLabel = (item, data) => {
  const cls = data.classes.find((c) => c.id === item.classId)?.name || item.classId;
  const sub = data.subjects.find((s) => s.id === item.subjectId)?.name || item.subjectId;
  const t = data.teachers.find((x) => x.id === item.teacherId)?.name || item.teacherId;
  return `${item.day}, ${item.period} ур. · ${cls} · ${sub} · ${t}`;
};
function findEntityUsage(kind, id, data) {
  const lines = [];
  const schedules = [
    { label: "Расписание 1 пол.", items: data.schedule || [] },
    { label: "Расписание 2 пол.", items: data.schedule2 || [] }
  ];
  const matchLesson = (item) => {
    if (kind === "teacher") return item.teacherId === id;
    if (kind === "class") return item.classId === id;
    if (kind === "room") return item.roomId === id;
    return item.subjectId === id;
  };
  for (const pack of schedules) {
    const hits = pack.items.filter(matchLesson);
    hits.slice(0, 8).forEach((item) => {
      lines.push({ where: pack.label, detail: lessonLabel(item, data) });
    });
    if (hits.length > 8) {
      lines.push({ where: pack.label, detail: `…ещё ${hits.length - 8} уроков` });
    }
  }
  (data.substitutions || []).forEach((s) => {
    const hit = kind === "teacher" && (s.originalTeacherId === id || s.replacementTeacherId === id) || kind === "class" && s.replacementClassId === id || kind === "room" && (s.replacementRoomId === id || s.originalRoomId === id) || kind === "subject" && s.replacementSubjectId === id;
    if (hit) {
      lines.push({
        where: "Замены",
        detail: `${s.date} · урок ${s.scheduleItemId.slice(0, 8)}…`
      });
    }
  });
  if (kind === "teacher") {
    (data.dutySchedule || []).filter((d) => d.teacherId === id).forEach((d) => {
      lines.push({ where: "Дежурство", detail: `${d.day}, зона ${d.zoneId}` });
    });
    (data.classes || []).filter((c) => c.classTeacherId === id).forEach((c) => lines.push({ where: "Классное руководство", detail: c.name }));
  }
  if (kind === "teacher") {
    const t = (data.teachers || []).find((x) => x.id === id);
    if (t?.classTeacherOf) {
      const cls = data.classes.find((c) => c.id === t.classTeacherOf);
      if (cls) lines.push({ where: "Классное руководство", detail: cls.name });
    }
  }
  return lines;
}

const splitLine = (line, sep) => {
  const out = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQ = !inQ;
      }
    } else if (ch === sep && !inQ) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
};
function parseDelimited(text) {
  const raw = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = raw.split("\n").filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const sep = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ";" : ",";
  const headers = splitLine(lines[0], sep).map((h) => h.toLowerCase().replace(/\s+/g, ""));
  return lines.slice(1).map((line) => {
    const cells = splitLine(line, sep);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = cells[i] || "";
    });
    return row;
  });
}
function pick(row, keys) {
  for (const k of keys) {
    const hit = Object.keys(row).find((h) => h === k || h.includes(k));
    if (hit && row[hit]) return row[hit];
  }
  return "";
}

const normalizeFio = (name) => name.trim().toLowerCase().replace(/ё/g, "е").replace(/\./g, "").replace(/\s+/g, " ");
const SUBJECT_COLOR_PRESETS = [
  "#e0e7ff",
  // indigo-100
  "#dbeafe",
  // blue-100
  "#e0f2fe",
  // sky-100
  "#cffafe",
  // cyan-100
  "#d1fae5",
  // emerald-100
  "#dcfce7",
  // green-100
  "#fef9c3",
  // yellow-100
  "#fef3c7",
  // amber-100
  "#ffedd5",
  // orange-100
  "#fee2e2",
  // red-100
  "#fce7f3",
  // pink-100
  "#f3e8ff",
  // purple-100
  "#ede9fe",
  // violet-100
  "#c7d2fe",
  // indigo-200
  "#a5b4fc",
  // indigo-300
  "#c038ff",
  // vivid purple
  "#6366f1",
  // indigo-500
  "#0ea5e9",
  // sky-500
  "#10b981",
  // emerald-500
  "#f59e0b",
  // amber-500
  "#ef4444",
  // red-500
  "#ec4899",
  // pink-500
  "#8b5cf6",
  // violet-500
  "#334155"
  // slate-700
];
const normalizeHex = (value) => value.trim().toLowerCase();
const DirectoryPage = () => {
  const { subjects, teachers, classes, rooms, saveStaticData, isLoading, undo } = useStaticData();
  const { schedule1, schedule2, substitutions, dutySchedule } = useScheduleData();
  const { addToast } = useToast();
  const { hasPermission } = useAuth();
  const canEditDirectory = hasPermission("edit_directory");
  const [activeTab, setActiveTab] = reactExports.useState("teachers");
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [editingId, setEditingId] = reactExports.useState(null);
  const [query, setQuery] = reactExports.useState("");
  const [sortKey, setSortKey] = reactExports.useState("name");
  const [sortDir, setSortDir] = reactExports.useState("asc");
  const [onlyDuplicateNames, setOnlyDuplicateNames] = reactExports.useState(false);
  const [subjectAssignFilter, setSubjectAssignFilter] = reactExports.useState("all");
  const [shiftQuickFilter, setShiftQuickFilter] = reactExports.useState("all");
  const [usageModal, setUsageModal] = reactExports.useState(
    null
  );
  const [importPreview, setImportPreview] = reactExports.useState(null);
  const [importRollback, setImportRollback] = reactExports.useState(null);
  const fileRef = reactExports.useRef(null);
  const [teacherForm, setTeacherForm] = reactExports.useState({});
  const [subjectForm, setSubjectForm] = reactExports.useState({});
  const [classForm, setClassForm] = reactExports.useState({});
  const [roomForm, setRoomForm] = reactExports.useState({});
  const [draggedIdx, setDraggedIdx] = reactExports.useState(null);
  const openModal = (id) => {
    if (!canEditDirectory) return;
    setEditingId(id || null);
    if (activeTab === "teachers") {
      setTeacherForm(
        id ? teachers.find((x) => x.id === id) ?? {} : {
          subjectIds: [],
          unavailableDates: [],
          shifts: [Shift.First, Shift.Second],
          telegramChatId: ""
        }
      );
    } else if (activeTab === "subjects") {
      setSubjectForm(
        id ? subjects.find((x) => x.id === id) ?? {} : { color: "#e0e7ff", difficulty: 5, requiredRoomType: "Обычный" }
      );
    } else if (activeTab === "classes") {
      setClassForm(
        id ? classes.find((x) => x.id === id) ?? {} : { shift: Shift.First, studentsCount: 25, excludeFromReports: false }
      );
    } else if (activeTab === "rooms") {
      setRoomForm(id ? rooms.find((x) => x.id === id) ?? {} : { capacity: 30, type: "Обычный" });
    }
    setIsModalOpen(true);
  };
  const handleSave = async () => {
    if (!canEditDirectory) {
      addToast({ type: "warning", title: "Нет прав", message: "Справочники открыты только для просмотра" });
      return;
    }
    const configMap = {
      teachers: { list: teachers, form: teacherForm, key: "teachers" },
      subjects: { list: subjects, form: subjectForm, key: "subjects" },
      classes: { list: classes, form: classForm, key: "classes" },
      rooms: { list: rooms, form: roomForm, key: "rooms" }
    };
    const activeConfig = configMap[activeTab];
    const { list, form, key } = activeConfig;
    if (!form.name) return;
    if (isLoading) {
      addToast({
        type: "warning",
        title: "Подождите",
        message: "Данные ещё загружаются. Не сохраняйте справочник, пока не появятся все записи."
      });
      return;
    }
    let newList = [...list];
    if (editingId) {
      newList = newList.map((item) => item.id === editingId ? { ...item, ...form } : item);
    } else {
      const maxOrder = list.reduce((max, item) => {
        const itemWithOrder = item;
        return Math.max(max, itemWithOrder.order || 0);
      }, 0);
      const newItem = { ...form, id: generateId(), order: maxOrder + 1 };
      newList.push(newItem);
    }
    try {
      await saveStaticData({ [key]: newList });
      setIsModalOpen(false);
      addToast({ type: "success", title: "Сохранено" });
    } catch {
      addToast({ type: "danger", title: "Ошибка сохранения", message: "Не удалось сохранить изменения в справочнике" });
    }
  };
  const usageBundle = {
    schedule: schedule1,
    schedule2,
    substitutions,
    dutySchedule,
    classes,
    subjects,
    teachers};
  const requestDelete = (id) => {
    if (!canEditDirectory) return;
    const kind = activeTab === "teachers" ? "teacher" : activeTab === "classes" ? "class" : activeTab === "rooms" ? "room" : "subject";
    const name = (kind === "teacher" ? teachers : kind === "class" ? classes : kind === "room" ? rooms : subjects).find(
      (x) => x.id === id
    )?.name || id;
    const lines = findEntityUsage(kind, id, usageBundle);
    setUsageModal({ id, kind, name, lines });
  };
  const confirmDelete = async () => {
    if (!usageModal) return;
    const { id } = usageModal;
    setUsageModal(null);
    try {
      switch (activeTab) {
        case "teachers":
          await saveStaticData({ teachers: teachers.filter((t) => t.id !== id) });
          break;
        case "subjects":
          await saveStaticData({ subjects: subjects.filter((s) => s.id !== id) });
          break;
        case "classes":
          await saveStaticData({ classes: classes.filter((c) => c.id !== id) });
          break;
        case "rooms":
          await saveStaticData({ rooms: rooms.filter((r) => r.id !== id) });
          break;
      }
      addToast({ type: "success", title: "Запись удалена" });
      offerUndo("Запись удалена из справочника", () => undo());
    } catch {
      addToast({ type: "danger", title: "Ошибка удаления", message: "Не удалось удалить запись из справочника" });
    }
  };
  const handleDelete = (id) => requestDelete(id);
  const q = query.trim().toLowerCase();
  const cmpName = (a, b) => a.localeCompare(b, "ru", { numeric: true, sensitivity: "base" }) * (sortDir === "asc" ? 1 : -1);
  const parallelOf = (name) => parseInt(name.replace(/[^\d]/g, ""), 10) || 0;
  const fioCounts = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    teachers.forEach((t) => {
      const key = normalizeFio(t.name);
      if (!key) return;
      map.set(key, (map.get(key) || 0) + 1);
    });
    return map;
  }, [teachers]);
  const duplicateFioCount = reactExports.useMemo(
    () => teachers.filter((t) => (fioCounts.get(normalizeFio(t.name)) || 0) > 1).length,
    [teachers, fioCounts]
  );
  const visibleTeachers = reactExports.useMemo(() => {
    let list = teachers.filter((t) => !q || t.name.toLowerCase().includes(q));
    if (onlyDuplicateNames) {
      list = list.filter((t) => (fioCounts.get(normalizeFio(t.name)) || 0) > 1);
    }
    if (subjectAssignFilter === "assigned") {
      list = list.filter((t) => (t.subjectIds || []).length > 0);
    } else if (subjectAssignFilter === "unassigned") {
      list = list.filter((t) => !(t.subjectIds || []).length);
    }
    if (shiftQuickFilter === "first") {
      list = list.filter((t) => t.shifts.includes(Shift.First));
    } else if (shiftQuickFilter === "second") {
      list = list.filter((t) => t.shifts.includes(Shift.Second));
    } else if (shiftQuickFilter === "none") {
      list = list.filter((t) => !t.shifts.length);
    }
    list = [...list].sort((a, b) => {
      if (onlyDuplicateNames) {
        const byFio = normalizeFio(a.name).localeCompare(normalizeFio(b.name), "ru");
        if (byFio) return byFio;
      }
      return cmpName(a.name, b.name);
    });
    return list;
  }, [teachers, q, sortDir, onlyDuplicateNames, subjectAssignFilter, shiftQuickFilter, fioCounts]);
  const teacherFiltersActive = onlyDuplicateNames || subjectAssignFilter !== "all" || shiftQuickFilter !== "all";
  const visibleClasses = reactExports.useMemo(() => {
    let list = classes.filter((c) => !q || c.name.toLowerCase().includes(q) || String(c.grade || "").includes(q));
    list = [...list].sort((a, b) => {
      if (sortKey === "parallel") {
        const d = (parallelOf(a.name) - parallelOf(b.name)) * (sortDir === "asc" ? 1 : -1);
        return d || cmpName(a.name, b.name);
      }
      return cmpName(a.name, b.name);
    });
    return list;
  }, [classes, q, sortKey, sortDir]);
  const visibleRooms = reactExports.useMemo(() => {
    let list = rooms.filter(
      (r) => !q || r.name.toLowerCase().includes(q) || (r.type || "").toLowerCase().includes(q)
    );
    list = [...list].sort((a, b) => cmpName(a.name, b.name));
    return list;
  }, [rooms, q, sortDir]);
  const visibleSubjects = reactExports.useMemo(() => {
    let list = subjects.filter((s) => !q || s.name.toLowerCase().includes(q));
    return [...list].sort((a, b) => cmpName(a.name, b.name));
  }, [subjects, q, sortDir]);
  const onPickImport = async (file) => {
    const text = await file.text();
    if (file.name.toLowerCase().endsWith(".xlsx") || text.includes("PK")) {
      addToast({
        type: "warning",
        title: "Excel",
        message: "Сохраните книгу как CSV (разделитель ; или ,) и загрузите снова."
      });
      return;
    }
    const rows = parseDelimited(text);
    if (!rows.length) {
      addToast({ type: "danger", title: "Пустой файл", message: "Нужна строка заголовков и хотя бы одна запись" });
      return;
    }
    const snapshot = activeTab === "teachers" ? teachers : activeTab === "subjects" ? subjects : activeTab === "classes" ? classes : rooms;
    setImportPreview({ tab: activeTab, rows, snapshot });
  };
  const applyImport = async () => {
    if (!importPreview || !canEditDirectory) return;
    const { tab, rows, snapshot } = importPreview;
    try {
      if (tab === "teachers") {
        let maxOrder = teachers.reduce((m, t) => Math.max(m, t.order || 0), 0);
        const extra = rows.map((row) => ({
          id: generateId(),
          name: pick(row, ["фио", "фамилия", "name", "учитель"]),
          subjectIds: [],
          unavailableDates: [],
          shifts: [Shift.First, Shift.Second],
          order: ++maxOrder
        })).filter((t) => t.name);
        await saveStaticData({ teachers: [...teachers, ...extra] });
        addToast({ type: "success", title: "Импорт", message: `Добавлено учителей: ${extra.length}` });
      } else if (tab === "classes") {
        let maxOrder = classes.reduce((m, t) => Math.max(m, t.order || 0), 0);
        const extra = rows.map((row) => ({
          id: generateId(),
          name: pick(row, ["класс", "name", "название"]),
          shift: /2|ii|втор/i.test(pick(row, ["смена", "shift"])) ? Shift.Second : Shift.First,
          studentsCount: Number(pick(row, ["ученик", "кол", "count"])) || 25,
          order: ++maxOrder
        })).filter((c) => c.name);
        await saveStaticData({ classes: [...classes, ...extra] });
        addToast({ type: "success", title: "Импорт", message: `Добавлено классов: ${extra.length}` });
      } else if (tab === "rooms") {
        let maxOrder = rooms.reduce((m, t) => Math.max(m, t.order || 0), 0);
        const extra = rows.map((row) => ({
          id: generateId(),
          name: pick(row, ["кабинет", "name", "номер"]),
          capacity: Number(pick(row, ["вмест", "capacity"])) || 30,
          type: pick(row, ["тип", "type"]) || "Обычный",
          order: ++maxOrder
        })).filter((r) => r.name);
        await saveStaticData({ rooms: [...rooms, ...extra] });
        addToast({ type: "success", title: "Импорт", message: `Добавлено кабинетов: ${extra.length}` });
      } else {
        let maxOrder = subjects.reduce((m, t) => Math.max(m, t.order || 0), 0);
        const extra = rows.map((row) => ({
          id: generateId(),
          name: pick(row, ["предмет", "name", "название"]),
          color: "#e0e7ff",
          difficulty: 5,
          requiredRoomType: "Обычный",
          order: ++maxOrder
        })).filter((s) => s.name);
        await saveStaticData({ subjects: [...subjects, ...extra] });
        addToast({ type: "success", title: "Импорт", message: `Добавлено предметов: ${extra.length}` });
      }
      setImportPreview(null);
      const snap = snapshot;
      const rollback = async () => {
        await saveStaticData({ [tab]: snap });
      };
      setImportRollback(() => rollback);
      offerUndo("Импорт справочника", rollback);
    } catch {
      addToast({ type: "danger", title: "Импорт", message: "Не удалось записать данные" });
    }
  };
  const onDragStart = (e, index) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = "move";
  };
  const onDragOver = (e) => {
    e.preventDefault();
  };
  const byOrder = (items) => [...items].sort(
    (a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || String(a.name || "").localeCompare(String(b.name || ""), "ru", { sensitivity: "base" })
  );
  const onDrop = async (_e, index) => {
    if (!canEditDirectory) return;
    if (draggedIdx === null || draggedIdx === index) return;
    const reorderWithUpdate = (items) => {
      const newList = [...items];
      const [movedItem] = newList.splice(draggedIdx, 1);
      newList.splice(index, 0, movedItem);
      return newList.map((item, idx) => ({ ...item, order: idx }));
    };
    switch (activeTab) {
      case "teachers": {
        await saveStaticData({ teachers: reorderWithUpdate(byOrder(teachers)) });
        break;
      }
      case "subjects": {
        await saveStaticData({ subjects: reorderWithUpdate(byOrder(subjects)) });
        break;
      }
      case "classes": {
        await saveStaticData({ classes: reorderWithUpdate(byOrder(classes)) });
        break;
      }
      case "rooms": {
        await saveStaticData({ rooms: reorderWithUpdate(byOrder(rooms)) });
        break;
      }
    }
    setDraggedIdx(null);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-7xl mx-auto w-full h-full flex flex-col", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 mb-4 sm:mb-8 shrink-0 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex p-1 bg-white dark:bg-dark-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-x-auto w-full max-w-full min-w-0 no-scrollbar mobile-h-scroll", children: [
        { id: "teachers", icon: "Users", label: "Учителя" },
        { id: "subjects", icon: "BookOpen", label: "Предметы" },
        { id: "classes", icon: "GraduationCap", label: "Классы" },
        { id: "rooms", icon: "DoorOpen", label: "Кабинеты" }
      ].map((tab) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: () => setActiveTab(tab.id),
          className: `px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1 sm:gap-2 transition-all shrink-0 whitespace-nowrap ${activeTab === tab.id ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: tab.icon, size: 15, className: "shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: tab.label })
          ]
        },
        tab.id
      )) }),
      canEditDirectory && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: () => openModal(),
          className: "btn-primary btn-touch flex items-center justify-center gap-2 px-4 py-2.5 text-sm w-full sm:w-auto shrink-0",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Plus", size: 18, className: "shrink-0" }),
            " Добавить"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 mb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          value: query,
          onChange: (e) => setQuery(e.target.value),
          placeholder: activeTab === "teachers" ? "Поиск по фамилии…" : activeTab === "classes" ? "Поиск по классу / параллели…" : activeTab === "rooms" ? "Поиск по кабинету…" : "Поиск…",
          className: "flex-1 min-w-[12rem] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: `${sortKey}:${sortDir}`,
          onChange: (e) => {
            const [k, d] = e.target.value.split(":");
            setSortKey(k);
            setSortDir(d);
          },
          className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "name:asc", children: "А → Я" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "name:desc", children: "Я → А" }),
            activeTab === "classes" && /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "parallel:asc", children: "Параллель 1→11" }),
            activeTab === "classes" && /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "parallel:desc", children: "Параллель 11→1" }),
            activeTab === "rooms" && /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "name:asc", children: "Кабинет А→Я" })
          ]
        }
      ),
      canEditDirectory && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            ref: fileRef,
            type: "file",
            accept: ".csv,.txt,.tsv",
            className: "hidden",
            onChange: (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) onPickImport(f);
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => fileRef.current?.click(),
            className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-sm font-semibold",
            children: "Импорт CSV"
          }
        ),
        importRollback && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: async () => {
              await importRollback();
              setImportRollback(null);
              addToast({ type: "info", title: "Импорт отменён" });
            },
            className: "px-3 py-2 rounded-xl text-sm font-semibold text-amber-700 bg-amber-50",
            children: "Откатить импорт"
          }
        )
      ] })
    ] }),
    activeTab === "teachers" && teachers.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 mb-4", children: [
      [
        {
          id: "dupes",
          label: "Одинаковые ФИО",
          active: onlyDuplicateNames,
          count: duplicateFioCount,
          onClick: () => setOnlyDuplicateNames((v) => !v)
        },
        {
          id: "assigned",
          label: "С предметом",
          active: subjectAssignFilter === "assigned",
          count: teachers.filter((t) => (t.subjectIds || []).length > 0).length,
          onClick: () => setSubjectAssignFilter((v) => v === "assigned" ? "all" : "assigned")
        },
        {
          id: "unassigned",
          label: "Без предмета",
          active: subjectAssignFilter === "unassigned",
          count: teachers.filter((t) => !(t.subjectIds || []).length).length,
          onClick: () => setSubjectAssignFilter((v) => v === "unassigned" ? "all" : "unassigned")
        },
        {
          id: "s1",
          label: "1 смена",
          active: shiftQuickFilter === "first",
          count: teachers.filter((t) => t.shifts.includes(Shift.First)).length,
          onClick: () => setShiftQuickFilter((v) => v === "first" ? "all" : "first")
        },
        {
          id: "s2",
          label: "2 смена",
          active: shiftQuickFilter === "second",
          count: teachers.filter((t) => t.shifts.includes(Shift.Second)).length,
          onClick: () => setShiftQuickFilter((v) => v === "second" ? "all" : "second")
        },
        {
          id: "noshift",
          label: "Без смены",
          active: shiftQuickFilter === "none",
          count: teachers.filter((t) => !t.shifts.length).length,
          onClick: () => setShiftQuickFilter((v) => v === "none" ? "all" : "none")
        }
      ].map((chip) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: chip.onClick,
          className: `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${chip.active ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-indigo-300"}`,
          children: [
            chip.label,
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: `min-w-[1.25rem] text-center rounded-full px-1.5 py-0.5 text-[10px] ${chip.active ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-500"}`,
                children: chip.count
              }
            )
          ]
        },
        chip.id
      )),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-slate-400 ml-auto", children: [
        "Показано ",
        visibleTeachers.length,
        " из ",
        teachers.length
      ] }),
      teacherFiltersActive && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => {
            setOnlyDuplicateNames(false);
            setSubjectAssignFilter("all");
            setShiftQuickFilter("all");
          },
          className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline",
          children: "Сбросить фильтры"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-y-auto pb-20 custom-scrollbar pr-2", children: [
      activeTab === "teachers" && (teachers.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-empty modern-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Users", size: 32, className: "text-indigo-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Нет учителей" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm max-w-xs", children: canEditDirectory ? "Добавьте первого учителя кнопкой «Добавить»" : "Справочник пуст — обратитесь к администратору" }),
        canEditDirectory && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => openModal(), className: "btn-primary mt-2 px-4 py-2 text-sm font-bold", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Plus", size: 16, className: "inline mr-1" }),
          " Добавить"
        ] })
      ] }) : visibleTeachers.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-empty modern-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Search", size: 32, className: "text-slate-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Никого не найдено" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm max-w-xs text-slate-500", children: [
          "Измените поиск или сбросьте фильтры — в справочнике ",
          teachers.length,
          " учителей."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              setQuery("");
              setOnlyDuplicateNames(false);
              setSubjectAssignFilter("all");
              setShiftQuickFilter("all");
            },
            className: "btn-primary mt-2 px-4 py-2 text-sm font-bold",
            children: "Сбросить"
          }
        )
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(StaggerContainer, { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: visibleTeachers.map((t) => {
        const dupeN = fioCounts.get(normalizeFio(t.name)) || 0;
        const isDupe = dupeN > 1;
        const hasSubject = (t.subjectIds || []).length > 0;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: `modern-card p-4 group flex flex-col ${isDupe ? "ring-2 ring-amber-400/80 border-amber-200 dark:border-amber-700" : ""}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-start mb-2 gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-slate-800 dark:text-slate-100 text-lg truncate", children: t.name }),
                  isDupe && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "shrink-0 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300", children: [
                    "совпадение ×",
                    dupeN
                  ] })
                ] }),
                canEditDirectory && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1 shrink-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      onClick: () => openModal(t.id),
                      className: "p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 bg-slate-50 dark:bg-slate-700 rounded-full",
                      "aria-label": "Редактировать",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit2", size: 16 })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      onClick: () => handleDelete(t.id),
                      className: "p-2 text-slate-600 dark:text-slate-300 hover:text-red-600 bg-slate-50 dark:bg-slate-700 rounded-full",
                      "aria-label": "Удалить",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 16 })
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500 mb-2", children: t.birthDate ? `ДР: ${formatDateEuropean(t.birthDate)}` : "" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 mb-3", children: [
                t.shifts.includes(Shift.First) && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold", children: "1 см" }),
                t.shifts.includes(Shift.Second) && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded font-bold", children: "2 см" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1 mt-auto", children: hasSubject ? t.subjectIds.map((sid) => {
                const s = subjects.find((sub) => sub.id === sid);
                return s ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "text-xs px-2 py-1 rounded-md font-medium",
                    style: { backgroundColor: s.color, color: "#334155" },
                    children: s.name
                  },
                  sid
                ) : null;
              }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs px-2 py-1 rounded-md font-medium bg-slate-100 dark:bg-slate-700 text-slate-400", children: "Предмет не назначен" }) })
            ]
          },
          t.id
        );
      }) })),
      activeTab === "subjects" && (subjects.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-empty modern-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "BookOpen", size: 32, className: "text-indigo-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Нет предметов" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm max-w-xs", children: canEditDirectory ? "Добавьте предмет кнопкой «Добавить»" : "Справочник пуст" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(StaggerContainer, { className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4", children: (q ? visibleSubjects : byOrder(subjects)).map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          draggable: canEditDirectory,
          onDragStart: canEditDirectory ? (e) => onDragStart(e, i) : void 0,
          onDragOver: canEditDirectory ? onDragOver : void 0,
          onDrop: canEditDirectory ? (e) => onDrop(e, i) : void 0,
          className: `modern-card p-4 flex items-center justify-between group border-l-4 ${canEditDirectory ? "cursor-grab active:cursor-grabbing" : ""}`,
          style: { borderLeftColor: s.color || "#e0e7ff" },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Icon,
                {
                  name: "GripVertical",
                  className: "text-slate-300 dark:text-slate-600 shrink-0 hidden sm:block",
                  size: 16
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: "w-4 h-4 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/15 shadow-sm",
                  style: { backgroundColor: s.color || "#e0e7ff" },
                  title: s.color,
                  "aria-hidden": true
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-slate-700 dark:text-slate-200 truncate", children: s.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-400", children: [
                  "Сложность ",
                  s.difficulty,
                  " • ",
                  s.requiredRoomType
                ] })
              ] })
            ] }),
            canEditDirectory && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1 shrink-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => openModal(s.id),
                  className: "p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600",
                  "aria-label": "Редактировать",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit2", size: 16 })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => handleDelete(s.id),
                  className: "p-1.5 text-slate-600 dark:text-slate-300 hover:text-red-600",
                  "aria-label": "Удалить",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 16 })
                }
              )
            ] })
          ]
        },
        s.id
      )) })),
      activeTab === "classes" && (classes.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-empty modern-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "GraduationCap", size: 32, className: "text-indigo-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Нет классов" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", children: canEditDirectory ? "Добавьте класс кнопкой «Добавить»" : "Справочник пуст" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(StaggerContainer, { className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4", children: (q || sortKey === "parallel" ? visibleClasses : byOrder(classes)).map((c, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          draggable: canEditDirectory,
          onDragStart: canEditDirectory ? (e) => onDragStart(e, i) : void 0,
          onDragOver: canEditDirectory ? onDragOver : void 0,
          onDrop: canEditDirectory ? (e) => onDrop(e, i) : void 0,
          className: `modern-card p-4 border ${c.excludeFromReports ? "border-dashed border-slate-300 bg-slate-50" : "border-slate-100"} dark:border-slate-700 text-center group transition-all relative ${canEditDirectory ? "cursor-grab active:cursor-grabbing" : ""}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute left-2 top-2 text-slate-300 dark:text-slate-600", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "GripVertical", size: 14 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: `text-2xl font-black ${c.excludeFromReports ? "text-slate-400" : "text-slate-800 dark:text-slate-100"} mb-1`,
                children: c.name
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-500 mb-1", children: [
              c.studentsCount || 0,
              " учеников"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `text-xs font-bold px-2 py-0.5 rounded-full inline-block ${c.shift === Shift.First ? "bg-blue-50 text-blue-600" : "bg-orange-50 text-orange-600"}`,
                children: [
                  c.shift === Shift.First ? "I" : "II",
                  " смена"
                ]
              }
            ),
            c.excludeFromReports && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 text-[10px] text-slate-400 font-bold uppercase border border-slate-200 rounded px-1 inline-block", children: "Исключен" }),
            canEditDirectory && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute top-2 right-2 flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => openModal(c.id),
                  className: "p-1 text-slate-600 dark:text-slate-300 hover:text-indigo-600",
                  "aria-label": "Редактировать",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit2", size: 14 })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => handleDelete(c.id),
                  className: "p-1 text-slate-600 dark:text-slate-300 hover:text-red-600",
                  "aria-label": "Удалить",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 14 })
                }
              )
            ] })
          ]
        },
        c.id
      )) })),
      activeTab === "rooms" && (rooms.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-empty modern-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "DoorOpen", size: 32, className: "text-indigo-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Нет кабинетов" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", children: canEditDirectory ? "Добавьте кабинет кнопкой «Добавить»" : "Справочник пуст" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(StaggerContainer, { className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4", children: (q ? visibleRooms : byOrder(rooms)).map((r, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          draggable: canEditDirectory,
          onDragStart: canEditDirectory ? (e) => onDragStart(e, i) : void 0,
          onDragOver: canEditDirectory ? onDragOver : void 0,
          onDrop: canEditDirectory ? (e) => onDrop(e, i) : void 0,
          className: `modern-card p-4 flex items-center justify-between group border-l-4 ${canEditDirectory ? "cursor-grab active:cursor-grabbing" : ""}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Icon,
                {
                  name: "GripVertical",
                  className: "text-slate-300 dark:text-slate-600",
                  size: 16
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-indigo-50 dark:bg-indigo-900/30 p-2 rounded-lg text-indigo-600", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "DoorOpen", size: 20 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-slate-700 dark:text-slate-200", children: r.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-400", children: [
                  "Вмест: ",
                  r.capacity,
                  " • ",
                  r.type
                ] })
              ] })
            ] }),
            canEditDirectory && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1 shrink-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => openModal(r.id),
                  className: "p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600",
                  "aria-label": "Редактировать",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit2", size: 16 })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => handleDelete(r.id),
                  className: "p-1.5 text-slate-600 dark:text-slate-300 hover:text-red-600",
                  "aria-label": "Удалить",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 16 })
                }
              )
            ] })
          ]
        },
        r.id
      )) }))
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        isOpen: isModalOpen,
        onClose: () => setIsModalOpen(false),
        title: editingId ? "Редактировать" : "Добавить",
        footer: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleSave,
            className: "px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-bold shadow-lg shadow-indigo-200 dark:shadow-none min-h-[44px]",
            children: "Сохранить"
          }
        ) }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
          activeTab === "teachers" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                placeholder: "ФИО Учителя",
                value: teacherForm.name || "",
                onChange: (e) => setTeacherForm({ ...teacherForm, name: e.target.value })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Дата рождения" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                DateInput,
                {
                  value: teacherForm.birthDate || "",
                  onChange: (value) => setTeacherForm({ ...teacherForm, birthDate: value }),
                  className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Telegram Chat ID" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                  value: teacherForm.telegramChatId || "",
                  onChange: (e) => setTeacherForm({ ...teacherForm, telegramChatId: e.target.value }),
                  placeholder: "12345678"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 uppercase", children: "Смены" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 cursor-pointer", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      className: "rounded text-indigo-600 focus:ring-indigo-500",
                      checked: teacherForm.shifts?.includes(Shift.First),
                      onChange: () => {
                        const current = teacherForm.shifts || [];
                        setTeacherForm({
                          ...teacherForm,
                          shifts: current.includes(Shift.First) ? current.filter((s) => s !== Shift.First) : [...current, Shift.First]
                        });
                      }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium dark:text-slate-300", children: "1 смена" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 cursor-pointer", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      className: "rounded text-purple-600 focus:ring-purple-500",
                      checked: teacherForm.shifts?.includes(Shift.Second),
                      onChange: () => {
                        const current = teacherForm.shifts || [];
                        setTeacherForm({
                          ...teacherForm,
                          shifts: current.includes(Shift.Second) ? current.filter((s) => s !== Shift.Second) : [...current, Shift.Second]
                        });
                      }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium dark:text-slate-300", children: "2 смена" })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mt-2", children: "Предметы" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2 max-h-48 overflow-y-auto custom-scrollbar border border-slate-100 dark:border-slate-700 p-2 rounded-xl", children: subjects.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "label",
              {
                className: "flex items-center gap-2 p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      className: "rounded text-indigo-600 focus:ring-indigo-500",
                      checked: teacherForm.subjectIds?.includes(s.id),
                      onChange: (e) => {
                        const current = teacherForm.subjectIds || [];
                        setTeacherForm({
                          ...teacherForm,
                          subjectIds: e.target.checked ? [...current, s.id] : current.filter((x) => x !== s.id)
                        });
                      }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: "w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-black/10",
                      style: { backgroundColor: s.color || "#e0e7ff" },
                      "aria-hidden": true
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm dark:text-slate-300", children: s.name })
                ]
              },
              s.id
            )) })
          ] }),
          activeTab === "subjects" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                placeholder: "Название предмета",
                value: subjectForm.name || "",
                onChange: (e) => setSubjectForm({ ...subjectForm, name: e.target.value })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 mb-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 uppercase", children: "Цвет" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: "w-7 h-7 rounded-lg ring-1 ring-black/10 dark:ring-white/15 shadow-sm shrink-0",
                      style: { backgroundColor: subjectForm.color || "#e0e7ff" },
                      title: subjectForm.color
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "text",
                      className: "w-[7.5rem] border border-slate-200 dark:border-slate-600 rounded-lg px-2 py-1.5 text-xs font-mono bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500 uppercase",
                      value: subjectForm.color || "",
                      onChange: (e) => {
                        const raw = e.target.value;
                        setSubjectForm({
                          ...subjectForm,
                          color: raw.startsWith("#") ? raw : `#${raw.replace(/^#*/, "")}`
                        });
                      },
                      placeholder: "#E0E7FF",
                      maxLength: 7,
                      "aria-label": "HEX-код цвета"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "label",
                    {
                      className: "relative w-8 h-8 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600 cursor-pointer shrink-0 hover:border-indigo-400 transition-colors",
                      title: "Свой цвет",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "span",
                          {
                            className: "absolute inset-0",
                            style: { backgroundColor: subjectForm.color || "#e0e7ff" }
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "input",
                          {
                            type: "color",
                            className: "absolute inset-0 opacity-0 cursor-pointer w-full h-full",
                            value: /^#[0-9a-fA-F]{6}$/.test(subjectForm.color || "") ? subjectForm.color : "#e0e7ff",
                            onChange: (e) => setSubjectForm({ ...subjectForm, color: e.target.value })
                          }
                        )
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-8 sm:grid-cols-12 gap-1.5", children: SUBJECT_COLOR_PRESETS.map((c) => {
                const selected = normalizeHex(subjectForm.color || "") === normalizeHex(c);
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setSubjectForm({ ...subjectForm, color: c }),
                    className: `aspect-square rounded-lg ring-offset-2 dark:ring-offset-slate-800 transition-all ${selected ? "ring-2 ring-indigo-500 scale-105" : "ring-1 ring-black/10 dark:ring-white/10 hover:scale-105"}`,
                    style: { backgroundColor: c },
                    title: c,
                    "aria-label": `Цвет ${c}`,
                    "aria-pressed": selected
                  },
                  c
                );
              }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-slate-400 mt-1.5", children: "Выберите цвет из палитры или укажите свой HEX / пипеткой" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Сложность (СанПиН 1-12)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "number",
                  inputMode: "numeric",
                  min: 1,
                  max: 12,
                  className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                  value: subjectForm.difficulty || 5,
                  onChange: (e) => setSubjectForm({
                    ...subjectForm,
                    difficulty: parseInt(e.target.value, 10)
                  })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Требуемый тип кабинета" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "select",
                {
                  className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                  value: subjectForm.requiredRoomType,
                  onChange: (e) => setSubjectForm({
                    ...subjectForm,
                    requiredRoomType: e.target.value
                  }),
                  children: ROOM_TYPES.map((type) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: type, children: type }, type))
                }
              )
            ] })
          ] }),
          activeTab === "classes" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                placeholder: "Название класса (5А)",
                value: classForm.name || "",
                onChange: (e) => setClassForm({ ...classForm, name: e.target.value })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Количество учеников" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "number",
                  inputMode: "numeric",
                  className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                  value: classForm.studentsCount || 25,
                  onChange: (e) => setClassForm({
                    ...classForm,
                    studentsCount: parseInt(e.target.value, 10)
                  })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setClassForm({ ...classForm, shift: Shift.First }),
                  className: `p-3 rounded-xl border text-sm font-bold transition-all ${classForm.shift === Shift.First ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400" : "border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400"}`,
                  children: "1 смена"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setClassForm({ ...classForm, shift: Shift.Second }),
                  className: `p-3 rounded-xl border text-sm font-bold transition-all ${classForm.shift === Shift.Second ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400" : "border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400"}`,
                  children: "2 смена"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 mt-4 cursor-pointer", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "checkbox",
                  className: "rounded text-indigo-600 focus:ring-indigo-500",
                  checked: classForm.excludeFromReports || false,
                  onChange: (e) => setClassForm({
                    ...classForm,
                    excludeFromReports: e.target.checked
                  })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium dark:text-slate-300", children: "Исключить из проверки конфликтов" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-slate-500 mt-1", children: "Класс не будет отображаться в виджете конфликтов, если у него нет уроков." })
          ] }),
          activeTab === "rooms" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                placeholder: "Номер/Название (напр. 101)",
                value: roomForm.name || "",
                onChange: (e) => setRoomForm({ ...roomForm, name: e.target.value })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Вместимость (мест)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "number",
                  inputMode: "numeric",
                  className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                  value: roomForm.capacity || 30,
                  onChange: (e) => setRoomForm({
                    ...roomForm,
                    capacity: parseInt(e.target.value, 10)
                  })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Тип кабинета" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "select",
                {
                  className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                  value: roomForm.type,
                  onChange: (e) => setRoomForm({
                    ...roomForm,
                    type: e.target.value
                  }),
                  children: ROOM_TYPES.map((type) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: type, children: type }, type))
                }
              )
            ] })
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        isOpen: !!usageModal,
        onClose: () => setUsageModal(null),
        title: usageModal ? `Удалить «${usageModal.name}»?` : "Удаление",
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "px-4 py-2 rounded-xl text-sm font-bold", onClick: () => setUsageModal(null), children: "Отмена" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              className: "px-4 py-2 rounded-xl text-sm font-bold bg-red-600 text-white",
              onClick: confirmDelete,
              children: "Удалить"
            }
          )
        ] }),
        children: usageModal && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2 text-sm", children: usageModal.lines.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500", children: "Связанных уроков, замен и дежурств не найдено." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-semibold text-amber-700 dark:text-amber-300", children: [
            "Используется в ",
            usageModal.lines.length,
            " местах:"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "max-h-48 overflow-auto space-y-1 text-slate-600 dark:text-slate-300", children: usageModal.lines.map((l, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold", children: [
              l.where,
              ":"
            ] }),
            " ",
            l.detail
          ] }, i)) })
        ] }) })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        isOpen: !!importPreview,
        onClose: () => setImportPreview(null),
        title: "Предпросмотр импорта",
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "px-4 py-2 rounded-xl text-sm", onClick: () => setImportPreview(null), children: "Отмена" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "px-4 py-2 rounded-xl text-sm font-bold bg-indigo-600 text-white", onClick: applyImport, children: [
            "Добавить ",
            importPreview?.rows.length || 0,
            " записей"
          ] })
        ] }),
        children: importPreview && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "overflow-auto max-h-64 text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: Object.keys(importPreview.rows[0] || {}).map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left p-1 border-b font-bold", children: h }, h)) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: importPreview.rows.slice(0, 20).map((row, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: Object.keys(importPreview.rows[0] || {}).map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-1 border-b", children: row[h] }, h)) }, i)) })
          ] }),
          importPreview.rows.length > 20 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 text-slate-400", children: [
            "Показаны первые 20 из ",
            importPreview.rows.length
          ] })
        ] })
      }
    )
  ] });
};

export { DirectoryPage };
