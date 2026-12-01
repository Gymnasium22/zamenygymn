import { C as supabase, L as safeLocalStorageGet, ac as safeLocalStorageSet, b as useToast, c as useAuth, u as useStaticData, r as reactExports, G as safeLocalStorageRemove, s as logger, j as jsxRuntimeExports, I as Icon, f as formatDateEuropean, D as DateInput, g as generateId } from './index-CMwL1Dcx.js';

function parseExtras(raw) {
  if (!raw || typeof raw !== "object") return void 0;
  const o = raw;
  const scope = o.scope === "personal" ? "personal" : o.scope === "school" ? "school" : void 0;
  if (!scope && !o.assigneeId && !o.calendarEventId) return void 0;
  return {
    scope: scope || "school",
    assigneeId: typeof o.assigneeId === "string" ? o.assigneeId : void 0,
    calendarEventId: typeof o.calendarEventId === "string" ? o.calendarEventId : void 0
  };
}
function mapRow(row) {
  return {
    id: row.id,
    title: row.title || "",
    description: row.description || void 0,
    deadline: row.deadline ? String(row.deadline).split("T")[0] : void 0,
    priority: row.priority || "medium",
    status: row.status || "todo",
    createdAt: row.created_at || (/* @__PURE__ */ new Date()).toISOString(),
    completedAt: row.completed_at || void 0,
    organizationId: row.organization_id,
    extras: parseExtras(row.extras)
  };
}
function toRow(task, organizationId) {
  return {
    id: task.id,
    organization_id: organizationId,
    title: task.title,
    description: task.description || null,
    deadline: task.deadline || null,
    priority: task.priority,
    status: task.status,
    created_at: task.createdAt || (/* @__PURE__ */ new Date()).toISOString(),
    completed_at: task.completedAt || null,
    updated_at: (/* @__PURE__ */ new Date()).toISOString(),
    extras: task.extras || {}
  };
}
const plannerService = {
  list: async (organizationId) => {
    const { data, error } = await supabase.from("planner_tasks").select("*").eq("organization_id", organizationId).order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((r) => mapRow(r));
  },
  upsert: async (task, organizationId) => {
    const { error } = await supabase.from("planner_tasks").upsert(toRow(task, organizationId));
    if (error) throw error;
  },
  remove: async (id, organizationId) => {
    const { error } = await supabase.from("planner_tasks").delete().eq("id", id).eq("organization_id", organizationId);
    if (error) throw error;
  },
  /** One-shot migrate of localStorage tasks into Supabase for this org. */
  migrateFromLocal: async (organizationId, localTasks) => {
    if (!localTasks.length) return 0;
    const rows = localTasks.map((t) => toRow(t, organizationId));
    const { error } = await supabase.from("planner_tasks").upsert(rows);
    if (error) throw error;
    return rows.length;
  }
};

const storageKey = (orgId) => `gym_planner_extras_v1_${orgId || "local"}`;
function loadPlannerExtras(orgId) {
  try {
    const raw = safeLocalStorageGet(storageKey(orgId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
function savePlannerExtras(orgId, map) {
  safeLocalStorageSet(storageKey(orgId), JSON.stringify(map));
}
function upsertPlannerExtra(orgId, taskId, extra) {
  const map = loadPlannerExtras(orgId);
  map[taskId] = extra;
  savePlannerExtras(orgId, map);
}
function removePlannerExtra(orgId, taskId) {
  const map = loadPlannerExtras(orgId);
  delete map[taskId];
  savePlannerExtras(orgId, map);
}

const PRIORITY_COLORS = {
  low: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600",
  medium: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800",
  high: "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
};
const PRIORITY_LABELS = {
  low: "Низкий",
  medium: "Средний",
  high: "Высокий"
};
const STATUS_LABELS = {
  todo: "К выполнению",
  "in-progress": "В работе",
  done: "Готово"
};
const STATUS_COLORS = {
  todo: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600",
  "in-progress": "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
  done: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800"
};
const LEGACY_STORAGE_KEY = "gym_planner_tasks";
const PlannerPage = () => {
  const { addToast } = useToast();
  const { organizationId, hasPermission, user } = useAuth();
  const { teachers, settings, saveStaticData } = useStaticData();
  const canEditPlanner = hasPermission("edit_planner");
  const [tasks, setTasks] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [saving, setSaving] = reactExports.useState(false);
  const [filter, setFilter] = reactExports.useState("all");
  const [scopeFilter, setScopeFilter] = reactExports.useState("all");
  const [extras, setExtras] = reactExports.useState({});
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [editingTask, setEditingTask] = reactExports.useState(null);
  const [form, setForm] = reactExports.useState({
    title: "",
    description: "",
    priority: "medium",
    status: "todo",
    deadline: "",
    scope: "school"
  });
  const loadTasks = reactExports.useCallback(async () => {
    if (!organizationId) {
      setTasks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      let remote = await plannerService.list(organizationId);
      if (remote.length === 0) {
        const legacyKey = `${LEGACY_STORAGE_KEY}_${organizationId}`;
        const stored = safeLocalStorageGet(legacyKey) || safeLocalStorageGet(LEGACY_STORAGE_KEY);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              await plannerService.migrateFromLocal(organizationId, parsed);
              remote = await plannerService.list(organizationId);
              safeLocalStorageRemove(legacyKey);
              safeLocalStorageRemove(LEGACY_STORAGE_KEY);
              addToast({
                type: "success",
                title: "Планер",
                message: `Перенесено задач в облако: ${parsed.length}`
              });
            }
          } catch (e) {
            logger.warn("Planner local migrate failed:", e);
          }
        }
      }
      const localExtras = loadPlannerExtras(organizationId);
      const merged = remote.map(
        (t) => t.extras?.scope ? t : localExtras[t.id] ? { ...t, extras: localExtras[t.id] } : t
      );
      const toPush = merged.filter((t) => !remote.find((r) => r.id === t.id)?.extras?.scope && t.extras);
      if (toPush.length > 0) {
        await Promise.all(toPush.map((t) => plannerService.upsert(t, organizationId).catch((e) => logger.warn(e))));
      }
      setTasks(merged);
      const extrasMap = { ...localExtras };
      merged.forEach((t) => {
        if (t.extras) extrasMap[t.id] = t.extras;
      });
      setExtras(extrasMap);
    } catch (e) {
      logger.error("Failed to load planner tasks:", e);
      addToast({
        type: "danger",
        title: "Ошибка",
        message: "Не удалось загрузить задачи планера"
      });
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [organizationId, addToast]);
  reactExports.useEffect(() => {
    loadTasks();
  }, [loadTasks]);
  const openAdd = () => {
    if (!canEditPlanner) return;
    setEditingTask(null);
    setForm({ title: "", description: "", priority: "medium", status: "todo", deadline: "", scope: "school", assigneeId: "", calendarEventId: "" });
    setIsModalOpen(true);
  };
  const openEdit = (task) => {
    if (!canEditPlanner) return;
    setEditingTask(task);
    setForm({ ...task, ...task.extras || extras[task.id] || { scope: "school" } });
    setIsModalOpen(true);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canEditPlanner || !organizationId) return;
    if (!form.title?.trim()) return;
    const extra = {
      scope: form.scope || "school",
      assigneeId: form.assigneeId || void 0,
      calendarEventId: form.calendarEventId || editingTask?.extras?.calendarEventId
    };
    const newTask = {
      id: editingTask?.id || generateId(),
      title: form.title.trim(),
      description: form.description?.trim(),
      priority: form.priority || "medium",
      status: form.status || "todo",
      deadline: form.deadline || void 0,
      createdAt: editingTask?.createdAt || (/* @__PURE__ */ new Date()).toISOString(),
      completedAt: form.status === "done" ? editingTask?.completedAt || (/* @__PURE__ */ new Date()).toISOString() : void 0,
      organizationId,
      extras: extra
    };
    setSaving(true);
    try {
      if (form.deadline && form.scope === "school") {
        const events = [...settings.calendarEvents || []];
        const existingId = extra.calendarEventId;
        const ev = {
          id: existingId || generateId(),
          date: form.deadline,
          title: newTask.title,
          type: "meeting",
          description: newTask.description,
          showInWidget: true
        };
        const idx = events.findIndex((e2) => e2.id === ev.id);
        if (idx >= 0) events[idx] = ev;
        else events.push(ev);
        extra.calendarEventId = ev.id;
        newTask.extras = extra;
        await saveStaticData({ settings: { ...settings, calendarEvents: events } });
      }
      await plannerService.upsert(newTask, organizationId);
      upsertPlannerExtra(organizationId, newTask.id, extra);
      setExtras((prev) => ({ ...prev, [newTask.id]: extra }));
      setTasks((prev) => {
        const exists = prev.some((t) => t.id === newTask.id);
        return exists ? prev.map((t) => t.id === newTask.id ? newTask : t) : [newTask, ...prev];
      });
      setIsModalOpen(false);
      addToast({
        type: "success",
        title: "Сохранено",
        message: editingTask ? "Задача обновлена" : "Задача создана"
      });
    } catch (err) {
      logger.error(err);
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось сохранить задачу" });
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (id) => {
    if (!canEditPlanner || !organizationId) return;
    if (!window.confirm("Удалить задачу?")) return;
    try {
      await plannerService.remove(id, organizationId);
      removePlannerExtra(organizationId, id);
      setExtras((prev) => {
        const n = { ...prev };
        delete n[id];
        return n;
      });
      setTasks((prev) => prev.filter((t) => t.id !== id));
      addToast({ type: "success", title: "Удалено", message: "Задача удалена" });
    } catch (err) {
      logger.error(err);
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось удалить задачу" });
    }
  };
  const toggleStatus = async (task) => {
    if (!canEditPlanner || !organizationId) return;
    const nextStatus = {
      todo: "in-progress",
      "in-progress": "done",
      done: "todo"
    };
    const newStatus = nextStatus[task.status];
    const updated = {
      ...task,
      status: newStatus,
      completedAt: newStatus === "done" ? (/* @__PURE__ */ new Date()).toISOString() : void 0
    };
    try {
      await plannerService.upsert(updated, organizationId);
      setTasks((prev) => prev.map((t) => t.id === task.id ? updated : t));
      addToast({
        type: "info",
        title: "Статус",
        message: `${STATUS_LABELS[newStatus]}: ${task.title}`
      });
    } catch (err) {
      logger.error(err);
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось обновить статус" });
    }
  };
  const filteredTasks = tasks.filter((t) => {
    if (filter !== "all" && t.status !== filter) return false;
    if (scopeFilter === "all") return true;
    const sc = extras[t.id]?.scope || "school";
    if (scopeFilter === "personal") {
      return sc === "personal" || extras[t.id]?.assigneeId === user?.id;
    }
    return sc === "school";
  });
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
    return 0;
  });
  const stats = {
    todo: tasks.filter((t) => t.status === "todo").length,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
    done: tasks.filter((t) => t.status === "done").length
  };
  const isOverdue = (task) => {
    if (!task.deadline || task.status === "done") return false;
    return new Date(task.deadline) < new Date((/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
  };
  if (!organizationId) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-full flex items-center justify-center p-8 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Building2", size: 40, className: "mx-auto mb-3 text-slate-300" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500 dark:text-slate-400", children: "Выберите организацию, чтобы открыть планер" })
    ] }) });
  }
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-full flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Loader", size: 32, className: "animate-spin text-indigo-600" }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "h-full flex flex-col max-w-4xl mx-auto w-full", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shrink-0 mb-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-page-head", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "CheckSquare", className: "text-indigo-600 dark:text-indigo-400" }),
            "Планер"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500 dark:text-slate-400 text-sm mt-1", children: "Статусы: к выполнению → в работе → готово (клик по кружку). Данные организации в облаке." })
        ] }),
        canEditPlanner && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            onClick: openAdd,
            className: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition flex items-center gap-2",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Plus", size: 18 }),
              "Новая задача"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-3 mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-2xl font-bold text-slate-800 dark:text-white", children: stats.todo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500 dark:text-slate-400", children: "К выполнению" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-2xl font-bold text-amber-600 dark:text-amber-400", children: stats.inProgress }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500 dark:text-slate-400", children: "В работе" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-2xl font-bold text-emerald-600 dark:text-emerald-400", children: stats.done }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500 dark:text-slate-400", children: "Готово" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2 mb-2", children: [
        { id: "all", label: "Все" },
        { id: "school", label: "Школьные" },
        { id: "personal", label: "Личные" }
      ].map((f) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setScopeFilter(f.id),
          className: `px-3 py-1.5 rounded-lg text-sm font-medium ${scopeFilter === f.id ? "bg-slate-800 text-white dark:bg-indigo-600" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700"}`,
          children: f.label
        },
        f.id
      )) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2", children: [
        { id: "all", label: "Все" },
        { id: "todo", label: "К выполнению" },
        { id: "in-progress", label: "В работе" },
        { id: "done", label: "Готово" }
      ].map((f) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => setFilter(f.id),
          className: `px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === f.id ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400" : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700"}`,
          children: f.label
        },
        f.id
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-auto space-y-3 pr-1", children: sortedTasks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-12 bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "CheckSquare", size: 48, className: "mx-auto mb-3 text-slate-300" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500 dark:text-slate-400", children: "Задач пока нет" })
    ] }) : sortedTasks.map((task) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: `bg-white dark:bg-dark-800 rounded-xl border p-4 transition-all hover:shadow-md ${task.status === "done" ? "border-slate-100 dark:border-slate-700 opacity-60" : isOverdue(task) ? "border-red-200 dark:border-red-800 ring-1 ring-red-100 dark:ring-red-900/20" : "border-slate-100 dark:border-slate-700"}`,
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: () => toggleStatus(task),
              disabled: !canEditPlanner,
              className: `mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${task.status === "done" ? "bg-emerald-500 border-emerald-500 text-white" : task.status === "in-progress" ? "border-amber-400 bg-amber-50" : "border-slate-300 dark:border-slate-600"}`,
              children: [
                task.status === "done" && /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "CheckCircle", size: 12 }),
                task.status === "in-progress" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-2 h-2 rounded-full bg-amber-400" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "h3",
                {
                  className: `font-bold text-sm ${task.status === "done" ? "line-through text-slate-400" : "text-slate-800 dark:text-white"}`,
                  children: task.title
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: `px-2 py-0.5 rounded text-[10px] font-bold border ${STATUS_COLORS[task.status]}`,
                  children: STATUS_LABELS[task.status]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: `px-2 py-0.5 rounded text-[10px] font-medium border ${PRIORITY_COLORS[task.priority]}`,
                  children: PRIORITY_LABELS[task.priority]
                }
              ),
              isOverdue(task) && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-0.5 rounded text-[10px] font-medium bg-red-100 text-red-700 border border-red-200", children: "Просрочено" })
            ] }),
            task.description && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400 mt-1", children: task.description }),
            task.deadline && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `text-xs mt-1 flex items-center gap-1 ${isOverdue(task) ? "text-red-500 font-medium" : "text-slate-400 dark:text-slate-500"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Calendar", size: 12 }),
                  "Срок: ",
                  formatDateEuropean(task.deadline),
                  extras[task.id]?.calendarEventId ? " · в календаре" : ""
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[11px] text-slate-400 mt-1", children: [
              (extras[task.id]?.scope || "school") === "personal" ? "Личная" : "Школьная",
              extras[task.id]?.assigneeId ? ` · ${teachers.find((t) => t.id === extras[task.id]?.assigneeId)?.name || "ответственный"}` : ""
            ] })
          ] }),
          canEditPlanner && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => openEdit(task),
                className: "p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit2", size: 14 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => handleDelete(task.id),
                className: "p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 14 })
              }
            )
          ] })
        ] })
      },
      task.id
    )) }),
    isModalOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-md p-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-lg font-bold text-slate-800 dark:text-white mb-4", children: editingTask ? "Редактировать задачу" : "Новая задача" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Название" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: form.title,
              onChange: (e) => setForm({ ...form, title: e.target.value }),
              className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500",
              required: true
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Описание" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "textarea",
            {
              value: form.description,
              onChange: (e) => setForm({ ...form, description: e.target.value }),
              rows: 3,
              className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 resize-none"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Приоритет" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: form.priority,
                onChange: (e) => setForm({
                  ...form,
                  priority: e.target.value
                }),
                className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "low", children: "Низкий" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "medium", children: "Средний" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "high", children: "Высокий" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Статус" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: form.status,
                onChange: (e) => setForm({
                  ...form,
                  status: e.target.value
                }),
                className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "todo", children: "К выполнению" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "in-progress", children: "В работе" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "done", children: "Готово" })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Дедлайн (ДД.ММ.ГГГГ)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            DateInput,
            {
              value: form.deadline || "",
              onChange: (v) => setForm({ ...form, deadline: v }),
              className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400 mt-1", children: "Школьная задача с датой появится в календаре (тип «собрание»)." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Тип" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: form.scope || "school",
                onChange: (e) => setForm({ ...form, scope: e.target.value }),
                className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "school", children: "Школьная" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "personal", children: "Личная" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Ответственный" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: form.assigneeId || "",
                onChange: (e) => setForm({ ...form, assigneeId: e.target.value }),
                className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-slate-800 dark:text-slate-200 outline-none",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Не назначен" }),
                  teachers.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: t.id, children: t.name }, t.id))
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 pt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setIsModalOpen(false),
              className: "flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium",
              children: "Отмена"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              disabled: saving,
              className: "flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl transition-colors text-sm font-medium",
              children: saving ? "Сохранение…" : "Сохранить"
            }
          )
        ] })
      ] })
    ] }) })
  ] });
};

export { PlannerPage };
