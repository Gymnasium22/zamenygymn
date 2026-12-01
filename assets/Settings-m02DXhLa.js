import { r as reactExports, j as jsxRuntimeExports, e as formatDateISO, c as useAuth, u as useStaticData, b as useToast, y as supabaseUsersService, I as Icon, z as ROLE_DEFINITIONS, M as Modal, A as getRoleDefaults, B as auditLog, s as logger, C as supabase, E as useData, a as useScheduleData, f as formatDateEuropean, F as formatAnnouncement, D as DateInput, G as safeLocalStorageRemove, H as getInitialData, J as formatDateTimeEuropean, K as INITIAL_DATA, g as generateId, L as safeLocalStorageGet, N as localBackupKey, O as LOCAL_BACKUP_KEY_BASE, P as isInsideTelegram, t as formatTimeHM, Q as syncQueueKey, T as SYNC_QUEUE_KEY_BASE } from './index-9kzRMtco.js';

const DANGEROUS_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
function stripDangerousKeys(obj) {
  if (Array.isArray(obj)) {
    return obj.map(stripDangerousKeys);
  }
  if (obj !== null && typeof obj === "object") {
    const result = {};
    for (const key of Object.keys(obj)) {
      if (DANGEROUS_KEYS.has(key)) continue;
      result[key] = stripDangerousKeys(obj[key]);
    }
    return result;
  }
  return obj;
}

const MONTHS = [
  "Янв",
  "Фев",
  "Мар",
  "Апр",
  "Май",
  "Июн",
  "Июл",
  "Авг",
  "Сен",
  "Окт",
  "Ноя",
  "Дек"
];
const SemesterConfig = ({
  firstSemesterMonths,
  secondSemesterMonths,
  onChange
}) => {
  const toggleMonth = (monthIndex) => {
    const inFirst = firstSemesterMonths.includes(monthIndex);
    const inSecond = secondSemesterMonths.includes(monthIndex);
    let newFirst = [...firstSemesterMonths];
    let newSecond = [...secondSemesterMonths];
    if (inFirst) {
      newFirst = newFirst.filter((m) => m !== monthIndex);
    } else if (inSecond) {
      newSecond = newSecond.filter((m) => m !== monthIndex);
    } else {
      if (monthIndex >= 7) {
        newFirst = [...newFirst, monthIndex].sort((a, b) => a - b);
      } else {
        newSecond = [...newSecond, monthIndex].sort((a, b) => a - b);
      }
      onChange(newFirst, newSecond);
      return;
    }
    onChange(newFirst, newSecond);
  };
  const setSemester = (monthIndex, semester) => {
    let newFirst = firstSemesterMonths.filter((m) => m !== monthIndex);
    let newSecond = secondSemesterMonths.filter((m) => m !== monthIndex);
    if (semester === 1) {
      newFirst = [...newFirst, monthIndex].sort((a, b) => a - b);
    } else if (semester === 2) {
      newSecond = [...newSecond, monthIndex].sort((a, b) => a - b);
    }
    onChange(newFirst, newSecond);
  };
  const getMonthStatus = (idx) => {
    if (firstSemesterMonths.includes(idx)) return "first";
    if (secondSemesterMonths.includes(idx)) return "second";
    return "none";
  };
  const stats = reactExports.useMemo(() => {
    return {
      first: firstSemesterMonths.length,
      second: secondSemesterMonths.length,
      none: 12 - firstSemesterMonths.length - secondSemesterMonths.length
    };
  }, [firstSemesterMonths, secondSemesterMonths]);
  const vacationMonths = reactExports.useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => i).filter(
      (m) => !firstSemesterMonths.includes(m) && !secondSemesterMonths.includes(m)
    );
  }, [firstSemesterMonths, secondSemesterMonths]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: MONTHS.map((name, idx) => {
      const status = getMonthStatus(idx);
      const base = "px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer select-none relative group";
      const activeFirst = "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700 shadow-sm";
      const activeSecond = "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 shadow-sm";
      const inactive = "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800 hover:border-amber-400 dark:hover:border-amber-600";
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => toggleMonth(idx),
          onContextMenu: (e) => {
            e.preventDefault();
            const status2 = getMonthStatus(idx);
            if (status2 === "first") setSemester(idx, 2);
            else if (status2 === "second") setSemester(idx, null);
            else setSemester(idx, 1);
          },
          title: `${MONTHS[idx]} — ЛКМ: переключить, ПКМ: сменить семестр/сброс`,
          className: `${base} ${status === "first" ? activeFirst : status === "second" ? activeSecond : inactive}`,
          children: [
            name,
            status === "none" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute -top-2 -right-1 text-[8px] font-black bg-amber-400 dark:bg-amber-600 text-white px-1 rounded-full leading-4", children: "К" })
          ]
        },
        idx
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4 text-xs", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-3 h-3 rounded bg-indigo-100 dark:bg-indigo-900/40 border border-indigo-300 dark:border-indigo-700" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-slate-600 dark:text-slate-400", children: [
          "1-й семестр (",
          stats.first,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-3 h-3 rounded bg-emerald-100 dark:bg-emerald-900/40 border border-emerald-300 dark:border-emerald-700" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-slate-600 dark:text-slate-400", children: [
          "2-й семестр (",
          stats.second,
          ")"
        ] })
      ] }),
      stats.none > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-3 h-3 rounded bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-amber-600 dark:text-amber-400 font-semibold", children: [
          "Каникулы (",
          stats.none,
          "): ",
          vacationMonths.map((m) => MONTHS[m]).join(", ")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-slate-400 dark:text-slate-500", children: [
      "ЛКМ — переключить семестр, ПКМ — сменить семестр/сбросить. Месяцы ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-amber-500", children: "«К»" }),
      " — каникулярные, расписание уроков в эти месяцы неактивно."
    ] })
  ] });
};

const PREVIEW_DATE = "15.09.2026";
const PREVIEW_CONTENT = "• 3 урок — 5А (Математика) → Иванова А.П.\n• 5 урок — 7Б (Физика) → Петров С.В.";
const TEMPLATE_META = [
  {
    key: "summary",
    label: "Общая сводка (Канал/Группа)",
    description: "Отправляется в общий чат со списком всех замен"
  },
  {
    key: "teacherNotification",
    label: "Личное уведомление (Один урок)",
    description: "Отправляется учителю при назначении одной замены"
  },
  {
    key: "teacherSummary",
    label: "Личная сводка (Все замены учителя)",
    description: "Отправляется учителю со списком всех его замен на день"
  }
];
const renderPreview = (text) => {
  return text.replace(/\{\{date\}\}/g, PREVIEW_DATE).replace(/\{\{content\}\}/g, PREVIEW_CONTENT);
};
const TelegramTemplateEditor = ({
  templates,
  onChange
}) => {
  const [activeTab, setActiveTab] = reactExports.useState("summary");
  const textareaRef = reactExports.useRef(null);
  const update = (key, value) => {
    onChange({ ...templates, [key]: value });
  };
  const activeMeta = TEMPLATE_META.find((t) => t.key === activeTab);
  const currentValue = templates[activeTab] || "";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: TEMPLATE_META.map((meta) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => setActiveTab(meta.key),
        className: `px-3 py-2 rounded-lg text-xs font-bold border transition-all ${activeTab === meta.key ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800" : "bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"}`,
        children: meta.label
      },
      meta.key
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500 dark:text-slate-400", children: activeMeta.description }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Шаблон Markdown" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            ref: textareaRef,
            value: currentValue,
            onChange: (e) => update(activeTab, e.target.value),
            rows: 8,
            className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500 font-mono leading-relaxed resize-y",
            placeholder: "Введите шаблон..."
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 flex flex-wrap gap-2", children: ["{{date}}", "{{content}}"].map((v) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              const textarea = textareaRef.current;
              if (textarea) {
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const newText = currentValue.substring(0, start) + v + currentValue.substring(end);
                update(activeTab, newText);
                setTimeout(() => {
                  textarea.selectionStart = textarea.selectionEnd = start + v.length;
                  textarea.focus();
                }, 0);
              } else {
                update(activeTab, currentValue + v);
              }
            },
            className: "text-[11px] px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-mono hover:bg-slate-200 dark:hover:bg-slate-600 transition",
            title: "Вставить переменную",
            children: v
          },
          v
        )) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Предпросмотр" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border border-slate-200 dark:border-slate-600 rounded-xl p-4 bg-[#f5f5f5] dark:bg-[#0e1621] text-sm whitespace-pre-wrap leading-relaxed min-h-[12rem]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-3 pb-2 border-b border-black/5 dark:border-white/5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold", children: "TG" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-slate-800 dark:text-slate-100", children: "Bot Preview" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-slate-400", children: "сегодня" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-slate-800 dark:text-slate-100", children: renderPreview(currentValue).split("\n").map((line, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "break-words", children: line.startsWith("**") && line.endsWith("**") ? /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: line.replace(/\*\*/g, "") }) : line.startsWith("•") ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-600 dark:text-slate-300", children: line }) : line }, i)) })
        ] })
      ] })
    ] })
  ] });
};

const dbService = {
  exportJson: (data) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gymnasium_backup_${formatDateISO()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

var _a$1;
function $constructor(name, initializer, params) {
    function init(inst, def) {
        if (!inst._zod) {
            Object.defineProperty(inst, "_zod", {
                value: {
                    def,
                    constr: _,
                    traits: new Set(),
                },
                enumerable: false,
            });
        }
        if (inst._zod.traits.has(name)) {
            return;
        }
        inst._zod.traits.add(name);
        initializer(inst, def);
        // support prototype modifications
        const proto = _.prototype;
        const keys = Object.keys(proto);
        for (let i = 0; i < keys.length; i++) {
            const k = keys[i];
            if (!(k in inst)) {
                inst[k] = proto[k].bind(inst);
            }
        }
    }
    // doesn't work if Parent has a constructor with arguments
    const Parent = params?.Parent ?? Object;
    class Definition extends Parent {
    }
    Object.defineProperty(Definition, "name", { value: name });
    function _(def) {
        var _a;
        const inst = params?.Parent ? new Definition() : this;
        init(inst, def);
        (_a = inst._zod).deferred ?? (_a.deferred = []);
        for (const fn of inst._zod.deferred) {
            fn();
        }
        return inst;
    }
    Object.defineProperty(_, "init", { value: init });
    Object.defineProperty(_, Symbol.hasInstance, {
        value: (inst) => {
            if (params?.Parent && inst instanceof params.Parent)
                return true;
            return inst?._zod?.traits?.has(name);
        },
    });
    Object.defineProperty(_, "name", { value: name });
    return _;
}
class $ZodAsyncError extends Error {
    constructor() {
        super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
    }
}
class $ZodEncodeError extends Error {
    constructor(name) {
        super(`Encountered unidirectional transform during encode: ${name}`);
        this.name = "ZodEncodeError";
    }
}
(_a$1 = globalThis).__zod_globalConfig ?? (_a$1.__zod_globalConfig = {});
const globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
    return globalConfig;
}

function getEnumValues(entries) {
    const numericValues = Object.values(entries).filter((v) => typeof v === "number");
    const values = Object.entries(entries)
        .filter(([k, _]) => numericValues.indexOf(+k) === -1)
        .map(([_, v]) => v);
    return values;
}
function jsonStringifyReplacer(_, value) {
    if (typeof value === "bigint")
        return value.toString();
    return value;
}
function cached(getter) {
    return {
        get value() {
            {
                const value = getter();
                Object.defineProperty(this, "value", { value });
                return value;
            }
        },
    };
}
function nullish(input) {
    return input === null || input === undefined;
}
function cleanRegex(source) {
    const start = source.startsWith("^") ? 1 : 0;
    const end = source.endsWith("$") ? source.length - 1 : source.length;
    return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
    const ratio = val / step;
    const roundedRatio = Math.round(ratio);
    // Use a relative epsilon scaled to the magnitude of the result
    const tolerance = Number.EPSILON * Math.max(Math.abs(ratio), 1);
    if (Math.abs(ratio - roundedRatio) < tolerance)
        return 0;
    return ratio - roundedRatio;
}
const EVALUATING = /* @__PURE__*/ Symbol("evaluating");
function defineLazy(object, key, getter) {
    let value = undefined;
    Object.defineProperty(object, key, {
        get() {
            if (value === EVALUATING) {
                // Circular reference detected, return undefined to break the cycle
                return undefined;
            }
            if (value === undefined) {
                value = EVALUATING;
                value = getter();
            }
            return value;
        },
        set(v) {
            Object.defineProperty(object, key, {
                value: v,
                // configurable: true,
            });
            // object[key] = v;
        },
        configurable: true,
    });
}
function assignProp(target, prop, value) {
    Object.defineProperty(target, prop, {
        value,
        writable: true,
        enumerable: true,
        configurable: true,
    });
}
function mergeDefs(...defs) {
    const mergedDescriptors = {};
    for (const def of defs) {
        const descriptors = Object.getOwnPropertyDescriptors(def);
        Object.assign(mergedDescriptors, descriptors);
    }
    return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
    return JSON.stringify(str);
}
function slugify(input) {
    return input
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
}
const captureStackTrace = ("captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => { });
function isObject(data) {
    return typeof data === "object" && data !== null && !Array.isArray(data);
}
const allowsEval = /* @__PURE__*/ cached(() => {
    // Skip the probe under `jitless`: strict CSPs report the caught `new Function`
    // as a `securitypolicyviolation` even though the throw is swallowed.
    if (globalConfig.jitless) {
        return false;
    }
    // @ts-ignore
    if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
        return false;
    }
    try {
        const F = Function;
        new F("");
        return true;
    }
    catch (_) {
        return false;
    }
});
function isPlainObject(o) {
    if (isObject(o) === false)
        return false;
    // modified constructor
    const ctor = o.constructor;
    if (ctor === undefined)
        return true;
    if (typeof ctor !== "function")
        return true;
    // modified prototype
    const prot = ctor.prototype;
    if (isObject(prot) === false)
        return false;
    // ctor doesn't have static `isPrototypeOf`
    if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
        return false;
    }
    return true;
}
function shallowClone(o) {
    if (isPlainObject(o))
        return { ...o };
    if (Array.isArray(o))
        return [...o];
    if (o instanceof Map)
        return new Map(o);
    if (o instanceof Set)
        return new Set(o);
    return o;
}
const propertyKeyTypes = /* @__PURE__*/ new Set(["string", "number", "symbol"]);
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
// zod-specific utils
function clone(inst, def, params) {
    const cl = new inst._zod.constr(def ?? inst._zod.def);
    if (!def || params?.parent)
        cl._zod.parent = inst;
    return cl;
}
function normalizeParams(_params) {
    const params = _params;
    if (!params)
        return {};
    if (typeof params === "string")
        return { error: () => params };
    if (params?.message !== undefined) {
        if (params?.error !== undefined)
            throw new Error("Cannot specify both `message` and `error` params");
        params.error = params.message;
    }
    delete params.message;
    if (typeof params.error === "string")
        return { ...params, error: () => params.error };
    return params;
}
function optionalKeys(shape) {
    return Object.keys(shape).filter((k) => {
        return shape[k]._zod.optin === "optional" && shape[k]._zod.optout === "optional";
    });
}
const NUMBER_FORMAT_RANGES = {
    safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
    int32: [-2147483648, 2147483647],
    uint32: [0, 4294967295],
    float32: [-34028234663852886e22, 3.4028234663852886e38],
    float64: [-Number.MAX_VALUE, Number.MAX_VALUE],
};
function pick(schema, mask) {
    const currDef = schema._zod.def;
    const checks = currDef.checks;
    const hasChecks = checks && checks.length > 0;
    if (hasChecks) {
        throw new Error(".pick() cannot be used on object schemas containing refinements");
    }
    const def = mergeDefs(schema._zod.def, {
        get shape() {
            const newShape = {};
            for (const key in mask) {
                if (!(key in currDef.shape)) {
                    throw new Error(`Unrecognized key: "${key}"`);
                }
                if (!mask[key])
                    continue;
                newShape[key] = currDef.shape[key];
            }
            assignProp(this, "shape", newShape); // self-caching
            return newShape;
        },
        checks: [],
    });
    return clone(schema, def);
}
function omit(schema, mask) {
    const currDef = schema._zod.def;
    const checks = currDef.checks;
    const hasChecks = checks && checks.length > 0;
    if (hasChecks) {
        throw new Error(".omit() cannot be used on object schemas containing refinements");
    }
    const def = mergeDefs(schema._zod.def, {
        get shape() {
            const newShape = { ...schema._zod.def.shape };
            for (const key in mask) {
                if (!(key in currDef.shape)) {
                    throw new Error(`Unrecognized key: "${key}"`);
                }
                if (!mask[key])
                    continue;
                delete newShape[key];
            }
            assignProp(this, "shape", newShape); // self-caching
            return newShape;
        },
        checks: [],
    });
    return clone(schema, def);
}
function extend(schema, shape) {
    if (!isPlainObject(shape)) {
        throw new Error("Invalid input to extend: expected a plain object");
    }
    const checks = schema._zod.def.checks;
    const hasChecks = checks && checks.length > 0;
    if (hasChecks) {
        // Only throw if new shape overlaps with existing shape
        // Use getOwnPropertyDescriptor to check key existence without accessing values
        const existingShape = schema._zod.def.shape;
        for (const key in shape) {
            if (Object.getOwnPropertyDescriptor(existingShape, key) !== undefined) {
                throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
            }
        }
    }
    const def = mergeDefs(schema._zod.def, {
        get shape() {
            const _shape = { ...schema._zod.def.shape, ...shape };
            assignProp(this, "shape", _shape); // self-caching
            return _shape;
        },
    });
    return clone(schema, def);
}
function safeExtend(schema, shape) {
    if (!isPlainObject(shape)) {
        throw new Error("Invalid input to safeExtend: expected a plain object");
    }
    const def = mergeDefs(schema._zod.def, {
        get shape() {
            const _shape = { ...schema._zod.def.shape, ...shape };
            assignProp(this, "shape", _shape); // self-caching
            return _shape;
        },
    });
    return clone(schema, def);
}
function merge(a, b) {
    if (a._zod.def.checks?.length) {
        throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
    }
    const def = mergeDefs(a._zod.def, {
        get shape() {
            const _shape = { ...a._zod.def.shape, ...b._zod.def.shape };
            assignProp(this, "shape", _shape); // self-caching
            return _shape;
        },
        get catchall() {
            return b._zod.def.catchall;
        },
        checks: b._zod.def.checks ?? [],
    });
    return clone(a, def);
}
function partial(Class, schema, mask) {
    const currDef = schema._zod.def;
    const checks = currDef.checks;
    const hasChecks = checks && checks.length > 0;
    if (hasChecks) {
        throw new Error(".partial() cannot be used on object schemas containing refinements");
    }
    const def = mergeDefs(schema._zod.def, {
        get shape() {
            const oldShape = schema._zod.def.shape;
            const shape = { ...oldShape };
            if (mask) {
                for (const key in mask) {
                    if (!(key in oldShape)) {
                        throw new Error(`Unrecognized key: "${key}"`);
                    }
                    if (!mask[key])
                        continue;
                    // if (oldShape[key]!._zod.optin === "optional") continue;
                    shape[key] = Class
                        ? new Class({
                            type: "optional",
                            innerType: oldShape[key],
                        })
                        : oldShape[key];
                }
            }
            else {
                for (const key in oldShape) {
                    // if (oldShape[key]!._zod.optin === "optional") continue;
                    shape[key] = Class
                        ? new Class({
                            type: "optional",
                            innerType: oldShape[key],
                        })
                        : oldShape[key];
                }
            }
            assignProp(this, "shape", shape); // self-caching
            return shape;
        },
        checks: [],
    });
    return clone(schema, def);
}
function required(Class, schema, mask) {
    const def = mergeDefs(schema._zod.def, {
        get shape() {
            const oldShape = schema._zod.def.shape;
            const shape = { ...oldShape };
            if (mask) {
                for (const key in mask) {
                    if (!(key in shape)) {
                        throw new Error(`Unrecognized key: "${key}"`);
                    }
                    if (!mask[key])
                        continue;
                    // overwrite with non-optional
                    shape[key] = new Class({
                        type: "nonoptional",
                        innerType: oldShape[key],
                    });
                }
            }
            else {
                for (const key in oldShape) {
                    // overwrite with non-optional
                    shape[key] = new Class({
                        type: "nonoptional",
                        innerType: oldShape[key],
                    });
                }
            }
            assignProp(this, "shape", shape); // self-caching
            return shape;
        },
    });
    return clone(schema, def);
}
// invalid_type | too_big | too_small | invalid_format | not_multiple_of | unrecognized_keys | invalid_union | invalid_key | invalid_element | invalid_value | custom
function aborted(x, startIndex = 0) {
    if (x.aborted === true)
        return true;
    for (let i = startIndex; i < x.issues.length; i++) {
        if (x.issues[i]?.continue !== true) {
            return true;
        }
    }
    return false;
}
// Checks for explicit abort (continue === false), as opposed to implicit abort (continue === undefined).
// Used to respect `abort: true` in .refine() even for checks that have a `when` function.
function explicitlyAborted(x, startIndex = 0) {
    if (x.aborted === true)
        return true;
    for (let i = startIndex; i < x.issues.length; i++) {
        if (x.issues[i]?.continue === false) {
            return true;
        }
    }
    return false;
}
function prefixIssues(path, issues) {
    return issues.map((iss) => {
        var _a;
        (_a = iss).path ?? (_a.path = []);
        iss.path.unshift(path);
        return iss;
    });
}
function unwrapMessage(message) {
    return typeof message === "string" ? message : message?.message;
}
function finalizeIssue(iss, ctx, config) {
    const message = iss.message
        ? iss.message
        : (unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ??
            unwrapMessage(ctx?.error?.(iss)) ??
            unwrapMessage(config.customError?.(iss)) ??
            unwrapMessage(config.localeError?.(iss)) ??
            "Invalid input");
    const { inst: _inst, continue: _continue, input: _input, ...rest } = iss;
    rest.path ?? (rest.path = []);
    rest.message = message;
    if (ctx?.reportInput) {
        rest.input = _input;
    }
    return rest;
}
function getLengthableOrigin(input) {
    if (Array.isArray(input))
        return "array";
    if (typeof input === "string")
        return "string";
    return "unknown";
}
function issue(...args) {
    const [iss, input, inst] = args;
    if (typeof iss === "string") {
        return {
            message: iss,
            code: "custom",
            input,
            inst,
        };
    }
    return { ...iss };
}

const initializer$1 = (inst, def) => {
    inst.name = "$ZodError";
    Object.defineProperty(inst, "_zod", {
        value: inst._zod,
        enumerable: false,
    });
    Object.defineProperty(inst, "issues", {
        value: def,
        enumerable: false,
    });
    inst.message = JSON.stringify(def, jsonStringifyReplacer, 2);
    Object.defineProperty(inst, "toString", {
        value: () => inst.message,
        enumerable: false,
    });
};
const $ZodError = $constructor("$ZodError", initializer$1);
const $ZodRealError = $constructor("$ZodError", initializer$1, { Parent: Error });
function flattenError(error, mapper = (issue) => issue.message) {
    const fieldErrors = {};
    const formErrors = [];
    for (const sub of error.issues) {
        if (sub.path.length > 0) {
            fieldErrors[sub.path[0]] = fieldErrors[sub.path[0]] || [];
            fieldErrors[sub.path[0]].push(mapper(sub));
        }
        else {
            formErrors.push(mapper(sub));
        }
    }
    return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
    const fieldErrors = { _errors: [] };
    const processError = (error, path = []) => {
        for (const issue of error.issues) {
            if (issue.code === "invalid_union" && issue.errors.length) {
                issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
            }
            else if (issue.code === "invalid_key") {
                processError({ issues: issue.issues }, [...path, ...issue.path]);
            }
            else if (issue.code === "invalid_element") {
                processError({ issues: issue.issues }, [...path, ...issue.path]);
            }
            else {
                const fullpath = [...path, ...issue.path];
                if (fullpath.length === 0) {
                    fieldErrors._errors.push(mapper(issue));
                }
                else {
                    let curr = fieldErrors;
                    let i = 0;
                    while (i < fullpath.length) {
                        const el = fullpath[i];
                        const terminal = i === fullpath.length - 1;
                        if (!terminal) {
                            curr[el] = curr[el] || { _errors: [] };
                        }
                        else {
                            curr[el] = curr[el] || { _errors: [] };
                            curr[el]._errors.push(mapper(issue));
                        }
                        curr = curr[el];
                        i++;
                    }
                }
            }
        }
    };
    processError(error);
    return fieldErrors;
}

const _parse = (_Err) => (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
        throw new $ZodAsyncError();
    }
    if (result.issues.length) {
        const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
        captureStackTrace(e, _params?.callee);
        throw e;
    }
    return result.value;
};
const _parseAsync = (_Err) => async (schema, value, _ctx, params) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise)
        result = await result;
    if (result.issues.length) {
        const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
        captureStackTrace(e, params?.callee);
        throw e;
    }
    return result.value;
};
const _safeParse = (_Err) => (schema, value, _ctx) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
        throw new $ZodAsyncError();
    }
    return result.issues.length
        ? {
            success: false,
            error: new (_Err ?? $ZodError)(result.issues.map((iss) => finalizeIssue(iss, ctx, config()))),
        }
        : { success: true, data: result.value };
};
const safeParse$1 = /* @__PURE__*/ _safeParse($ZodRealError);
const _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise)
        result = await result;
    return result.issues.length
        ? {
            success: false,
            error: new _Err(result.issues.map((iss) => finalizeIssue(iss, ctx, config()))),
        }
        : { success: true, data: result.value };
};
const safeParseAsync$1 = /* @__PURE__*/ _safeParseAsync($ZodRealError);
const _encode = (_Err) => (schema, value, _ctx) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return _parse(_Err)(schema, value, ctx);
};
const _decode = (_Err) => (schema, value, _ctx) => {
    return _parse(_Err)(schema, value, _ctx);
};
const _encodeAsync = (_Err) => async (schema, value, _ctx) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return _parseAsync(_Err)(schema, value, ctx);
};
const _decodeAsync = (_Err) => async (schema, value, _ctx) => {
    return _parseAsync(_Err)(schema, value, _ctx);
};
const _safeEncode = (_Err) => (schema, value, _ctx) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return _safeParse(_Err)(schema, value, ctx);
};
const _safeDecode = (_Err) => (schema, value, _ctx) => {
    return _safeParse(_Err)(schema, value, _ctx);
};
const _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return _safeParseAsync(_Err)(schema, value, ctx);
};
const _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
    return _safeParseAsync(_Err)(schema, value, _ctx);
};

/**
 * @deprecated CUID v1 is deprecated by its authors due to information leakage
 * (timestamps embedded in the id). Use {@link cuid2} instead.
 * See https://github.com/paralleldrive/cuid.
 */
const cuid = /^[cC][0-9a-z]{6,}$/;
const cuid2 = /^[0-9a-z]+$/;
const ulid = /^[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{26}$/;
const xid = /^[0-9a-vA-V]{20}$/;
const ksuid = /^[A-Za-z0-9]{27}$/;
const nanoid = /^[a-zA-Z0-9_-]{21}$/;
/** ISO 8601-1 duration regex. Does not support the 8601-2 extensions like negative durations or fractional/negative components. */
const duration$1 = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
/** A regex for any UUID-like identifier: 8-4-4-4-12 hex pattern */
const guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
/** Returns a regex for validating an RFC 9562/4122 UUID.
 *
 * @param version Optionally specify a version 1-8. If no version is specified, all versions are supported. */
const uuid = (version) => {
    if (!version)
        return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
    return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
/** Practical email validation */
const email = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
// from https://thekevinscott.com/emojis-in-javascript/#writing-a-regular-expression
const _emoji$1 = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
function emoji() {
    return new RegExp(_emoji$1, "u");
}
const ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
const ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
const cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
const cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::|([0-9a-fA-F]{1,4})?::([0-9a-fA-F]{1,4}:?){0,6})\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
// https://stackoverflow.com/questions/7860392/determine-if-string-is-in-base64-using-javascript
const base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
const base64url = /^[A-Za-z0-9_-]*$/;
const httpProtocol = /^https?$/;
// https://blog.stevenlevithan.com/archives/validate-phone-number#r4-3 (regex sans spaces)
// E.164: leading digit must be 1-9; total digits (excluding '+') between 7-15
const e164 = /^\+[1-9]\d{6,14}$/;
// const dateSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
const dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
const date$1 = /*@__PURE__*/ new RegExp(`^${dateSource}$`);
function timeSource(args) {
    const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
    const regex = typeof args.precision === "number"
        ? args.precision === -1
            ? `${hhmm}`
            : args.precision === 0
                ? `${hhmm}:[0-5]\\d`
                : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}`
        : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
    return regex;
}
function time$1(args) {
    return new RegExp(`^${timeSource(args)}$`);
}
// Adapted from https://stackoverflow.com/a/3143231
function datetime$1(args) {
    const time = timeSource({ precision: args.precision });
    const opts = ["Z"];
    if (args.local)
        opts.push("");
    // if (args.offset) opts.push(`([+-]\\d{2}:\\d{2})`);
    if (args.offset)
        opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
    const timeRegex = `${time}(?:${opts.join("|")})`;
    return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
const string$1 = (params) => {
    const regex = params ? `[\\s\\S]{${params?.minimum ?? 0},${params?.maximum ?? ""}}` : `[\\s\\S]*`;
    return new RegExp(`^${regex}$`);
};
const integer = /^-?\d+$/;
const number$1 = /^-?\d+(?:\.\d+)?$/;
const boolean$1 = /^(?:true|false)$/i;
// regex for string with no uppercase letters
const lowercase = /^[^A-Z]*$/;
// regex for string with no lowercase letters
const uppercase = /^[^a-z]*$/;

// import { $ZodType } from "./schemas.js";
const $ZodCheck = /*@__PURE__*/ $constructor("$ZodCheck", (inst, def) => {
    var _a;
    inst._zod ?? (inst._zod = {});
    inst._zod.def = def;
    (_a = inst._zod).onattach ?? (_a.onattach = []);
});
const numericOriginMap = {
    number: "number",
    bigint: "bigint",
    object: "date",
};
const $ZodCheckLessThan = /*@__PURE__*/ $constructor("$ZodCheckLessThan", (inst, def) => {
    $ZodCheck.init(inst, def);
    const origin = numericOriginMap[typeof def.value];
    inst._zod.onattach.push((inst) => {
        const bag = inst._zod.bag;
        const curr = (def.inclusive ? bag.maximum : bag.exclusiveMaximum) ?? Number.POSITIVE_INFINITY;
        if (def.value < curr) {
            if (def.inclusive)
                bag.maximum = def.value;
            else
                bag.exclusiveMaximum = def.value;
        }
    });
    inst._zod.check = (payload) => {
        if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
            return;
        }
        payload.issues.push({
            origin,
            code: "too_big",
            maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
            input: payload.value,
            inclusive: def.inclusive,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckGreaterThan = /*@__PURE__*/ $constructor("$ZodCheckGreaterThan", (inst, def) => {
    $ZodCheck.init(inst, def);
    const origin = numericOriginMap[typeof def.value];
    inst._zod.onattach.push((inst) => {
        const bag = inst._zod.bag;
        const curr = (def.inclusive ? bag.minimum : bag.exclusiveMinimum) ?? Number.NEGATIVE_INFINITY;
        if (def.value > curr) {
            if (def.inclusive)
                bag.minimum = def.value;
            else
                bag.exclusiveMinimum = def.value;
        }
    });
    inst._zod.check = (payload) => {
        if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
            return;
        }
        payload.issues.push({
            origin,
            code: "too_small",
            minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
            input: payload.value,
            inclusive: def.inclusive,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckMultipleOf = 
/*@__PURE__*/ $constructor("$ZodCheckMultipleOf", (inst, def) => {
    $ZodCheck.init(inst, def);
    inst._zod.onattach.push((inst) => {
        var _a;
        (_a = inst._zod.bag).multipleOf ?? (_a.multipleOf = def.value);
    });
    inst._zod.check = (payload) => {
        if (typeof payload.value !== typeof def.value)
            throw new Error("Cannot mix number and bigint in multiple_of check.");
        const isMultiple = typeof payload.value === "bigint"
            ? payload.value % def.value === BigInt(0)
            : floatSafeRemainder(payload.value, def.value) === 0;
        if (isMultiple)
            return;
        payload.issues.push({
            origin: typeof payload.value,
            code: "not_multiple_of",
            divisor: def.value,
            input: payload.value,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckNumberFormat = /*@__PURE__*/ $constructor("$ZodCheckNumberFormat", (inst, def) => {
    $ZodCheck.init(inst, def); // no format checks
    def.format = def.format || "float64";
    const isInt = def.format?.includes("int");
    const origin = isInt ? "int" : "number";
    const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
    inst._zod.onattach.push((inst) => {
        const bag = inst._zod.bag;
        bag.format = def.format;
        bag.minimum = minimum;
        bag.maximum = maximum;
        if (isInt)
            bag.pattern = integer;
    });
    inst._zod.check = (payload) => {
        const input = payload.value;
        if (isInt) {
            if (!Number.isInteger(input)) {
                // invalid_format issue
                // payload.issues.push({
                //   expected: def.format,
                //   format: def.format,
                //   code: "invalid_format",
                //   input,
                //   inst,
                // });
                // invalid_type issue
                payload.issues.push({
                    expected: origin,
                    format: def.format,
                    code: "invalid_type",
                    continue: false,
                    input,
                    inst,
                });
                return;
                // not_multiple_of issue
                // payload.issues.push({
                //   code: "not_multiple_of",
                //   origin: "number",
                //   input,
                //   inst,
                //   divisor: 1,
                // });
            }
            if (!Number.isSafeInteger(input)) {
                if (input > 0) {
                    // too_big
                    payload.issues.push({
                        input,
                        code: "too_big",
                        maximum: Number.MAX_SAFE_INTEGER,
                        note: "Integers must be within the safe integer range.",
                        inst,
                        origin,
                        inclusive: true,
                        continue: !def.abort,
                    });
                }
                else {
                    // too_small
                    payload.issues.push({
                        input,
                        code: "too_small",
                        minimum: Number.MIN_SAFE_INTEGER,
                        note: "Integers must be within the safe integer range.",
                        inst,
                        origin,
                        inclusive: true,
                        continue: !def.abort,
                    });
                }
                return;
            }
        }
        if (input < minimum) {
            payload.issues.push({
                origin: "number",
                input,
                code: "too_small",
                minimum,
                inclusive: true,
                inst,
                continue: !def.abort,
            });
        }
        if (input > maximum) {
            payload.issues.push({
                origin: "number",
                input,
                code: "too_big",
                maximum,
                inclusive: true,
                inst,
                continue: !def.abort,
            });
        }
    };
});
const $ZodCheckMaxLength = /*@__PURE__*/ $constructor("$ZodCheckMaxLength", (inst, def) => {
    var _a;
    $ZodCheck.init(inst, def);
    (_a = inst._zod.def).when ?? (_a.when = (payload) => {
        const val = payload.value;
        return !nullish(val) && val.length !== undefined;
    });
    inst._zod.onattach.push((inst) => {
        const curr = (inst._zod.bag.maximum ?? Number.POSITIVE_INFINITY);
        if (def.maximum < curr)
            inst._zod.bag.maximum = def.maximum;
    });
    inst._zod.check = (payload) => {
        const input = payload.value;
        const length = input.length;
        if (length <= def.maximum)
            return;
        const origin = getLengthableOrigin(input);
        payload.issues.push({
            origin,
            code: "too_big",
            maximum: def.maximum,
            inclusive: true,
            input,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckMinLength = /*@__PURE__*/ $constructor("$ZodCheckMinLength", (inst, def) => {
    var _a;
    $ZodCheck.init(inst, def);
    (_a = inst._zod.def).when ?? (_a.when = (payload) => {
        const val = payload.value;
        return !nullish(val) && val.length !== undefined;
    });
    inst._zod.onattach.push((inst) => {
        const curr = (inst._zod.bag.minimum ?? Number.NEGATIVE_INFINITY);
        if (def.minimum > curr)
            inst._zod.bag.minimum = def.minimum;
    });
    inst._zod.check = (payload) => {
        const input = payload.value;
        const length = input.length;
        if (length >= def.minimum)
            return;
        const origin = getLengthableOrigin(input);
        payload.issues.push({
            origin,
            code: "too_small",
            minimum: def.minimum,
            inclusive: true,
            input,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckLengthEquals = /*@__PURE__*/ $constructor("$ZodCheckLengthEquals", (inst, def) => {
    var _a;
    $ZodCheck.init(inst, def);
    (_a = inst._zod.def).when ?? (_a.when = (payload) => {
        const val = payload.value;
        return !nullish(val) && val.length !== undefined;
    });
    inst._zod.onattach.push((inst) => {
        const bag = inst._zod.bag;
        bag.minimum = def.length;
        bag.maximum = def.length;
        bag.length = def.length;
    });
    inst._zod.check = (payload) => {
        const input = payload.value;
        const length = input.length;
        if (length === def.length)
            return;
        const origin = getLengthableOrigin(input);
        const tooBig = length > def.length;
        payload.issues.push({
            origin,
            ...(tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length }),
            inclusive: true,
            exact: true,
            input: payload.value,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckStringFormat = /*@__PURE__*/ $constructor("$ZodCheckStringFormat", (inst, def) => {
    var _a, _b;
    $ZodCheck.init(inst, def);
    inst._zod.onattach.push((inst) => {
        const bag = inst._zod.bag;
        bag.format = def.format;
        if (def.pattern) {
            bag.patterns ?? (bag.patterns = new Set());
            bag.patterns.add(def.pattern);
        }
    });
    if (def.pattern)
        (_a = inst._zod).check ?? (_a.check = (payload) => {
            def.pattern.lastIndex = 0;
            if (def.pattern.test(payload.value))
                return;
            payload.issues.push({
                origin: "string",
                code: "invalid_format",
                format: def.format,
                input: payload.value,
                ...(def.pattern ? { pattern: def.pattern.toString() } : {}),
                inst,
                continue: !def.abort,
            });
        });
    else
        (_b = inst._zod).check ?? (_b.check = () => { });
});
const $ZodCheckRegex = /*@__PURE__*/ $constructor("$ZodCheckRegex", (inst, def) => {
    $ZodCheckStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
        def.pattern.lastIndex = 0;
        if (def.pattern.test(payload.value))
            return;
        payload.issues.push({
            origin: "string",
            code: "invalid_format",
            format: "regex",
            input: payload.value,
            pattern: def.pattern.toString(),
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckLowerCase = /*@__PURE__*/ $constructor("$ZodCheckLowerCase", (inst, def) => {
    def.pattern ?? (def.pattern = lowercase);
    $ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckUpperCase = /*@__PURE__*/ $constructor("$ZodCheckUpperCase", (inst, def) => {
    def.pattern ?? (def.pattern = uppercase);
    $ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckIncludes = /*@__PURE__*/ $constructor("$ZodCheckIncludes", (inst, def) => {
    $ZodCheck.init(inst, def);
    const escapedRegex = escapeRegex(def.includes);
    const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position}}${escapedRegex}` : escapedRegex);
    def.pattern = pattern;
    inst._zod.onattach.push((inst) => {
        const bag = inst._zod.bag;
        bag.patterns ?? (bag.patterns = new Set());
        bag.patterns.add(pattern);
    });
    inst._zod.check = (payload) => {
        if (payload.value.includes(def.includes, def.position))
            return;
        payload.issues.push({
            origin: "string",
            code: "invalid_format",
            format: "includes",
            includes: def.includes,
            input: payload.value,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckStartsWith = /*@__PURE__*/ $constructor("$ZodCheckStartsWith", (inst, def) => {
    $ZodCheck.init(inst, def);
    const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
    def.pattern ?? (def.pattern = pattern);
    inst._zod.onattach.push((inst) => {
        const bag = inst._zod.bag;
        bag.patterns ?? (bag.patterns = new Set());
        bag.patterns.add(pattern);
    });
    inst._zod.check = (payload) => {
        if (payload.value.startsWith(def.prefix))
            return;
        payload.issues.push({
            origin: "string",
            code: "invalid_format",
            format: "starts_with",
            prefix: def.prefix,
            input: payload.value,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckEndsWith = /*@__PURE__*/ $constructor("$ZodCheckEndsWith", (inst, def) => {
    $ZodCheck.init(inst, def);
    const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
    def.pattern ?? (def.pattern = pattern);
    inst._zod.onattach.push((inst) => {
        const bag = inst._zod.bag;
        bag.patterns ?? (bag.patterns = new Set());
        bag.patterns.add(pattern);
    });
    inst._zod.check = (payload) => {
        if (payload.value.endsWith(def.suffix))
            return;
        payload.issues.push({
            origin: "string",
            code: "invalid_format",
            format: "ends_with",
            suffix: def.suffix,
            input: payload.value,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodCheckOverwrite = /*@__PURE__*/ $constructor("$ZodCheckOverwrite", (inst, def) => {
    $ZodCheck.init(inst, def);
    inst._zod.check = (payload) => {
        payload.value = def.tx(payload.value);
    };
});

class Doc {
    constructor(args = []) {
        this.content = [];
        this.indent = 0;
        if (this)
            this.args = args;
    }
    indented(fn) {
        this.indent += 1;
        fn(this);
        this.indent -= 1;
    }
    write(arg) {
        if (typeof arg === "function") {
            arg(this, { execution: "sync" });
            arg(this, { execution: "async" });
            return;
        }
        const content = arg;
        const lines = content.split("\n").filter((x) => x);
        const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
        const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
        for (const line of dedented) {
            this.content.push(line);
        }
    }
    compile() {
        const F = Function;
        const args = this?.args;
        const content = this?.content ?? [``];
        const lines = [...content.map((x) => `  ${x}`)];
        // console.log(lines.join("\n"));
        return new F(...args, lines.join("\n"));
    }
}

const version = {
    major: 4,
    minor: 4,
    patch: 3,
};

const $ZodType = /*@__PURE__*/ $constructor("$ZodType", (inst, def) => {
    var _a;
    inst ?? (inst = {});
    inst._zod.def = def; // set _def property
    inst._zod.bag = inst._zod.bag || {}; // initialize _bag object
    inst._zod.version = version;
    const checks = [...(inst._zod.def.checks ?? [])];
    // if inst is itself a checks.$ZodCheck, run it as a check
    if (inst._zod.traits.has("$ZodCheck")) {
        checks.unshift(inst);
    }
    for (const ch of checks) {
        for (const fn of ch._zod.onattach) {
            fn(inst);
        }
    }
    if (checks.length === 0) {
        // deferred initializer
        // inst._zod.parse is not yet defined
        (_a = inst._zod).deferred ?? (_a.deferred = []);
        inst._zod.deferred?.push(() => {
            inst._zod.run = inst._zod.parse;
        });
    }
    else {
        const runChecks = (payload, checks, ctx) => {
            let isAborted = aborted(payload);
            let asyncResult;
            for (const ch of checks) {
                if (ch._zod.def.when) {
                    if (explicitlyAborted(payload))
                        continue;
                    const shouldRun = ch._zod.def.when(payload);
                    if (!shouldRun)
                        continue;
                }
                else if (isAborted) {
                    continue;
                }
                const currLen = payload.issues.length;
                const _ = ch._zod.check(payload);
                if (_ instanceof Promise && ctx?.async === false) {
                    throw new $ZodAsyncError();
                }
                if (asyncResult || _ instanceof Promise) {
                    asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
                        await _;
                        const nextLen = payload.issues.length;
                        if (nextLen === currLen)
                            return;
                        if (!isAborted)
                            isAborted = aborted(payload, currLen);
                    });
                }
                else {
                    const nextLen = payload.issues.length;
                    if (nextLen === currLen)
                        continue;
                    if (!isAborted)
                        isAborted = aborted(payload, currLen);
                }
            }
            if (asyncResult) {
                return asyncResult.then(() => {
                    return payload;
                });
            }
            return payload;
        };
        const handleCanaryResult = (canary, payload, ctx) => {
            // abort if the canary is aborted
            if (aborted(canary)) {
                canary.aborted = true;
                return canary;
            }
            // run checks first, then
            const checkResult = runChecks(payload, checks, ctx);
            if (checkResult instanceof Promise) {
                if (ctx.async === false)
                    throw new $ZodAsyncError();
                return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
            }
            return inst._zod.parse(checkResult, ctx);
        };
        inst._zod.run = (payload, ctx) => {
            if (ctx.skipChecks) {
                return inst._zod.parse(payload, ctx);
            }
            if (ctx.direction === "backward") {
                // run canary
                // initial pass (no checks)
                const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
                if (canary instanceof Promise) {
                    return canary.then((canary) => {
                        return handleCanaryResult(canary, payload, ctx);
                    });
                }
                return handleCanaryResult(canary, payload, ctx);
            }
            // forward
            const result = inst._zod.parse(payload, ctx);
            if (result instanceof Promise) {
                if (ctx.async === false)
                    throw new $ZodAsyncError();
                return result.then((result) => runChecks(result, checks, ctx));
            }
            return runChecks(result, checks, ctx);
        };
    }
    // Lazy initialize ~standard to avoid creating objects for every schema
    defineLazy(inst, "~standard", () => ({
        validate: (value) => {
            try {
                const r = safeParse$1(inst, value);
                return r.success ? { value: r.data } : { issues: r.error?.issues };
            }
            catch (_) {
                return safeParseAsync$1(inst, value).then((r) => (r.success ? { value: r.data } : { issues: r.error?.issues }));
            }
        },
        vendor: "zod",
        version: 1,
    }));
});
const $ZodString = /*@__PURE__*/ $constructor("$ZodString", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.pattern = [...(inst?._zod.bag?.patterns ?? [])].pop() ?? string$1(inst._zod.bag);
    inst._zod.parse = (payload, _) => {
        if (def.coerce)
            try {
                payload.value = String(payload.value);
            }
            catch (_) { }
        if (typeof payload.value === "string")
            return payload;
        payload.issues.push({
            expected: "string",
            code: "invalid_type",
            input: payload.value,
            inst,
        });
        return payload;
    };
});
const $ZodStringFormat = /*@__PURE__*/ $constructor("$ZodStringFormat", (inst, def) => {
    // check initialization must come first
    $ZodCheckStringFormat.init(inst, def);
    $ZodString.init(inst, def);
});
const $ZodGUID = /*@__PURE__*/ $constructor("$ZodGUID", (inst, def) => {
    def.pattern ?? (def.pattern = guid);
    $ZodStringFormat.init(inst, def);
});
const $ZodUUID = /*@__PURE__*/ $constructor("$ZodUUID", (inst, def) => {
    if (def.version) {
        const versionMap = {
            v1: 1,
            v2: 2,
            v3: 3,
            v4: 4,
            v5: 5,
            v6: 6,
            v7: 7,
            v8: 8,
        };
        const v = versionMap[def.version];
        if (v === undefined)
            throw new Error(`Invalid UUID version: "${def.version}"`);
        def.pattern ?? (def.pattern = uuid(v));
    }
    else
        def.pattern ?? (def.pattern = uuid());
    $ZodStringFormat.init(inst, def);
});
const $ZodEmail = /*@__PURE__*/ $constructor("$ZodEmail", (inst, def) => {
    def.pattern ?? (def.pattern = email);
    $ZodStringFormat.init(inst, def);
});
const $ZodURL = /*@__PURE__*/ $constructor("$ZodURL", (inst, def) => {
    $ZodStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
        try {
            // Trim whitespace from input
            const trimmed = payload.value.trim();
            // When normalize is off, require :// for http/https URLs
            // This prevents strings like "http:example.com" or "https:/path" from being silently accepted
            if (!def.normalize && def.protocol?.source === httpProtocol.source) {
                if (!/^https?:\/\//i.test(trimmed)) {
                    payload.issues.push({
                        code: "invalid_format",
                        format: "url",
                        note: "Invalid URL format",
                        input: payload.value,
                        inst,
                        continue: !def.abort,
                    });
                    return;
                }
            }
            // @ts-ignore
            const url = new URL(trimmed);
            if (def.hostname) {
                def.hostname.lastIndex = 0;
                if (!def.hostname.test(url.hostname)) {
                    payload.issues.push({
                        code: "invalid_format",
                        format: "url",
                        note: "Invalid hostname",
                        pattern: def.hostname.source,
                        input: payload.value,
                        inst,
                        continue: !def.abort,
                    });
                }
            }
            if (def.protocol) {
                def.protocol.lastIndex = 0;
                if (!def.protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol)) {
                    payload.issues.push({
                        code: "invalid_format",
                        format: "url",
                        note: "Invalid protocol",
                        pattern: def.protocol.source,
                        input: payload.value,
                        inst,
                        continue: !def.abort,
                    });
                }
            }
            // Set the output value based on normalize flag
            if (def.normalize) {
                // Use normalized URL
                payload.value = url.href;
            }
            else {
                // Preserve the original input (trimmed)
                payload.value = trimmed;
            }
            return;
        }
        catch (_) {
            payload.issues.push({
                code: "invalid_format",
                format: "url",
                input: payload.value,
                inst,
                continue: !def.abort,
            });
        }
    };
});
const $ZodEmoji = /*@__PURE__*/ $constructor("$ZodEmoji", (inst, def) => {
    def.pattern ?? (def.pattern = emoji());
    $ZodStringFormat.init(inst, def);
});
const $ZodNanoID = /*@__PURE__*/ $constructor("$ZodNanoID", (inst, def) => {
    def.pattern ?? (def.pattern = nanoid);
    $ZodStringFormat.init(inst, def);
});
/**
 * @deprecated CUID v1 is deprecated by its authors due to information leakage
 * (timestamps embedded in the id). Use {@link $ZodCUID2} instead.
 * See https://github.com/paralleldrive/cuid.
 */
const $ZodCUID = /*@__PURE__*/ $constructor("$ZodCUID", (inst, def) => {
    def.pattern ?? (def.pattern = cuid);
    $ZodStringFormat.init(inst, def);
});
const $ZodCUID2 = /*@__PURE__*/ $constructor("$ZodCUID2", (inst, def) => {
    def.pattern ?? (def.pattern = cuid2);
    $ZodStringFormat.init(inst, def);
});
const $ZodULID = /*@__PURE__*/ $constructor("$ZodULID", (inst, def) => {
    def.pattern ?? (def.pattern = ulid);
    $ZodStringFormat.init(inst, def);
});
const $ZodXID = /*@__PURE__*/ $constructor("$ZodXID", (inst, def) => {
    def.pattern ?? (def.pattern = xid);
    $ZodStringFormat.init(inst, def);
});
const $ZodKSUID = /*@__PURE__*/ $constructor("$ZodKSUID", (inst, def) => {
    def.pattern ?? (def.pattern = ksuid);
    $ZodStringFormat.init(inst, def);
});
const $ZodISODateTime = /*@__PURE__*/ $constructor("$ZodISODateTime", (inst, def) => {
    def.pattern ?? (def.pattern = datetime$1(def));
    $ZodStringFormat.init(inst, def);
});
const $ZodISODate = /*@__PURE__*/ $constructor("$ZodISODate", (inst, def) => {
    def.pattern ?? (def.pattern = date$1);
    $ZodStringFormat.init(inst, def);
});
const $ZodISOTime = /*@__PURE__*/ $constructor("$ZodISOTime", (inst, def) => {
    def.pattern ?? (def.pattern = time$1(def));
    $ZodStringFormat.init(inst, def);
});
const $ZodISODuration = /*@__PURE__*/ $constructor("$ZodISODuration", (inst, def) => {
    def.pattern ?? (def.pattern = duration$1);
    $ZodStringFormat.init(inst, def);
});
const $ZodIPv4 = /*@__PURE__*/ $constructor("$ZodIPv4", (inst, def) => {
    def.pattern ?? (def.pattern = ipv4);
    $ZodStringFormat.init(inst, def);
    inst._zod.bag.format = `ipv4`;
});
const $ZodIPv6 = /*@__PURE__*/ $constructor("$ZodIPv6", (inst, def) => {
    def.pattern ?? (def.pattern = ipv6);
    $ZodStringFormat.init(inst, def);
    inst._zod.bag.format = `ipv6`;
    inst._zod.check = (payload) => {
        try {
            // @ts-ignore
            new URL(`http://[${payload.value}]`);
            // return;
        }
        catch {
            payload.issues.push({
                code: "invalid_format",
                format: "ipv6",
                input: payload.value,
                inst,
                continue: !def.abort,
            });
        }
    };
});
const $ZodCIDRv4 = /*@__PURE__*/ $constructor("$ZodCIDRv4", (inst, def) => {
    def.pattern ?? (def.pattern = cidrv4);
    $ZodStringFormat.init(inst, def);
});
const $ZodCIDRv6 = /*@__PURE__*/ $constructor("$ZodCIDRv6", (inst, def) => {
    def.pattern ?? (def.pattern = cidrv6); // not used for validation
    $ZodStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
        const parts = payload.value.split("/");
        try {
            if (parts.length !== 2)
                throw new Error();
            const [address, prefix] = parts;
            if (!prefix)
                throw new Error();
            const prefixNum = Number(prefix);
            if (`${prefixNum}` !== prefix)
                throw new Error();
            if (prefixNum < 0 || prefixNum > 128)
                throw new Error();
            // @ts-ignore
            new URL(`http://[${address}]`);
        }
        catch {
            payload.issues.push({
                code: "invalid_format",
                format: "cidrv6",
                input: payload.value,
                inst,
                continue: !def.abort,
            });
        }
    };
});
//////////////////////////////   ZodBase64   //////////////////////////////
function isValidBase64(data) {
    if (data === "")
        return true;
    // atob ignores whitespace, so reject it up front.
    if (/\s/.test(data))
        return false;
    if (data.length % 4 !== 0)
        return false;
    try {
        // @ts-ignore
        atob(data);
        return true;
    }
    catch {
        return false;
    }
}
const $ZodBase64 = /*@__PURE__*/ $constructor("$ZodBase64", (inst, def) => {
    def.pattern ?? (def.pattern = base64);
    $ZodStringFormat.init(inst, def);
    inst._zod.bag.contentEncoding = "base64";
    inst._zod.check = (payload) => {
        if (isValidBase64(payload.value))
            return;
        payload.issues.push({
            code: "invalid_format",
            format: "base64",
            input: payload.value,
            inst,
            continue: !def.abort,
        });
    };
});
//////////////////////////////   ZodBase64   //////////////////////////////
function isValidBase64URL(data) {
    if (!base64url.test(data))
        return false;
    const base64 = data.replace(/[-_]/g, (c) => (c === "-" ? "+" : "/"));
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return isValidBase64(padded);
}
const $ZodBase64URL = /*@__PURE__*/ $constructor("$ZodBase64URL", (inst, def) => {
    def.pattern ?? (def.pattern = base64url);
    $ZodStringFormat.init(inst, def);
    inst._zod.bag.contentEncoding = "base64url";
    inst._zod.check = (payload) => {
        if (isValidBase64URL(payload.value))
            return;
        payload.issues.push({
            code: "invalid_format",
            format: "base64url",
            input: payload.value,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodE164 = /*@__PURE__*/ $constructor("$ZodE164", (inst, def) => {
    def.pattern ?? (def.pattern = e164);
    $ZodStringFormat.init(inst, def);
});
//////////////////////////////   ZodJWT   //////////////////////////////
function isValidJWT(token, algorithm = null) {
    try {
        const tokensParts = token.split(".");
        if (tokensParts.length !== 3)
            return false;
        const [header] = tokensParts;
        if (!header)
            return false;
        // @ts-ignore
        const parsedHeader = JSON.parse(atob(header));
        if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
            return false;
        if (!parsedHeader.alg)
            return false;
        if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
            return false;
        return true;
    }
    catch {
        return false;
    }
}
const $ZodJWT = /*@__PURE__*/ $constructor("$ZodJWT", (inst, def) => {
    $ZodStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
        if (isValidJWT(payload.value, def.alg))
            return;
        payload.issues.push({
            code: "invalid_format",
            format: "jwt",
            input: payload.value,
            inst,
            continue: !def.abort,
        });
    };
});
const $ZodNumber = /*@__PURE__*/ $constructor("$ZodNumber", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.pattern = inst._zod.bag.pattern ?? number$1;
    inst._zod.parse = (payload, _ctx) => {
        if (def.coerce)
            try {
                payload.value = Number(payload.value);
            }
            catch (_) { }
        const input = payload.value;
        if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
            return payload;
        }
        const received = typeof input === "number"
            ? Number.isNaN(input)
                ? "NaN"
                : !Number.isFinite(input)
                    ? "Infinity"
                    : undefined
            : undefined;
        payload.issues.push({
            expected: "number",
            code: "invalid_type",
            input,
            inst,
            ...(received ? { received } : {}),
        });
        return payload;
    };
});
const $ZodNumberFormat = /*@__PURE__*/ $constructor("$ZodNumberFormat", (inst, def) => {
    $ZodCheckNumberFormat.init(inst, def);
    $ZodNumber.init(inst, def); // no format checks
});
const $ZodBoolean = /*@__PURE__*/ $constructor("$ZodBoolean", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.pattern = boolean$1;
    inst._zod.parse = (payload, _ctx) => {
        if (def.coerce)
            try {
                payload.value = Boolean(payload.value);
            }
            catch (_) { }
        const input = payload.value;
        if (typeof input === "boolean")
            return payload;
        payload.issues.push({
            expected: "boolean",
            code: "invalid_type",
            input,
            inst,
        });
        return payload;
    };
});
const $ZodUnknown = /*@__PURE__*/ $constructor("$ZodUnknown", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.parse = (payload) => payload;
});
const $ZodNever = /*@__PURE__*/ $constructor("$ZodNever", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.parse = (payload, _ctx) => {
        payload.issues.push({
            expected: "never",
            code: "invalid_type",
            input: payload.value,
            inst,
        });
        return payload;
    };
});
function handleArrayResult(result, final, index) {
    if (result.issues.length) {
        final.issues.push(...prefixIssues(index, result.issues));
    }
    final.value[index] = result.value;
}
const $ZodArray = /*@__PURE__*/ $constructor("$ZodArray", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.parse = (payload, ctx) => {
        const input = payload.value;
        if (!Array.isArray(input)) {
            payload.issues.push({
                expected: "array",
                code: "invalid_type",
                input,
                inst,
            });
            return payload;
        }
        payload.value = Array(input.length);
        const proms = [];
        for (let i = 0; i < input.length; i++) {
            const item = input[i];
            const result = def.element._zod.run({
                value: item,
                issues: [],
            }, ctx);
            if (result instanceof Promise) {
                proms.push(result.then((result) => handleArrayResult(result, payload, i)));
            }
            else {
                handleArrayResult(result, payload, i);
            }
        }
        if (proms.length) {
            return Promise.all(proms).then(() => payload);
        }
        return payload; //handleArrayResultsAsync(parseResults, final);
    };
});
function handlePropertyResult(result, final, key, input, isOptionalIn, isOptionalOut) {
    const isPresent = key in input;
    if (result.issues.length) {
        // For optional-in/out schemas, ignore errors on absent keys.
        if (isOptionalIn && isOptionalOut && !isPresent) {
            return;
        }
        final.issues.push(...prefixIssues(key, result.issues));
    }
    if (!isPresent && !isOptionalIn) {
        if (!result.issues.length) {
            final.issues.push({
                code: "invalid_type",
                expected: "nonoptional",
                input: undefined,
                path: [key],
            });
        }
        return;
    }
    if (result.value === undefined) {
        if (isPresent) {
            final.value[key] = undefined;
        }
    }
    else {
        final.value[key] = result.value;
    }
}
function normalizeDef(def) {
    const keys = Object.keys(def.shape);
    for (const k of keys) {
        if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
            throw new Error(`Invalid element at key "${k}": expected a Zod schema`);
        }
    }
    const okeys = optionalKeys(def.shape);
    return {
        ...def,
        keys,
        keySet: new Set(keys),
        numKeys: keys.length,
        optionalKeys: new Set(okeys),
    };
}
function handleCatchall(proms, input, payload, ctx, def, inst) {
    const unrecognized = [];
    const keySet = def.keySet;
    const _catchall = def.catchall._zod;
    const t = _catchall.def.type;
    const isOptionalIn = _catchall.optin === "optional";
    const isOptionalOut = _catchall.optout === "optional";
    for (const key in input) {
        // skip __proto__ so it can't replace the result prototype via the
        // assignment setter on the plain {} we build into
        if (key === "__proto__")
            continue;
        if (keySet.has(key))
            continue;
        if (t === "never") {
            unrecognized.push(key);
            continue;
        }
        const r = _catchall.run({ value: input[key], issues: [] }, ctx);
        if (r instanceof Promise) {
            proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
        }
        else {
            handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
        }
    }
    if (unrecognized.length) {
        payload.issues.push({
            code: "unrecognized_keys",
            keys: unrecognized,
            input,
            inst,
        });
    }
    if (!proms.length)
        return payload;
    return Promise.all(proms).then(() => {
        return payload;
    });
}
const $ZodObject = /*@__PURE__*/ $constructor("$ZodObject", (inst, def) => {
    // requires cast because technically $ZodObject doesn't extend
    $ZodType.init(inst, def);
    // const sh = def.shape;
    const desc = Object.getOwnPropertyDescriptor(def, "shape");
    if (!desc?.get) {
        const sh = def.shape;
        Object.defineProperty(def, "shape", {
            get: () => {
                const newSh = { ...sh };
                Object.defineProperty(def, "shape", {
                    value: newSh,
                });
                return newSh;
            },
        });
    }
    const _normalized = cached(() => normalizeDef(def));
    defineLazy(inst._zod, "propValues", () => {
        const shape = def.shape;
        const propValues = {};
        for (const key in shape) {
            const field = shape[key]._zod;
            if (field.values) {
                propValues[key] ?? (propValues[key] = new Set());
                for (const v of field.values)
                    propValues[key].add(v);
            }
        }
        return propValues;
    });
    const isObject$1 = isObject;
    const catchall = def.catchall;
    let value;
    inst._zod.parse = (payload, ctx) => {
        value ?? (value = _normalized.value);
        const input = payload.value;
        if (!isObject$1(input)) {
            payload.issues.push({
                expected: "object",
                code: "invalid_type",
                input,
                inst,
            });
            return payload;
        }
        payload.value = {};
        const proms = [];
        const shape = value.shape;
        for (const key of value.keys) {
            const el = shape[key];
            const isOptionalIn = el._zod.optin === "optional";
            const isOptionalOut = el._zod.optout === "optional";
            const r = el._zod.run({ value: input[key], issues: [] }, ctx);
            if (r instanceof Promise) {
                proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
            }
            else {
                handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
            }
        }
        if (!catchall) {
            return proms.length ? Promise.all(proms).then(() => payload) : payload;
        }
        return handleCatchall(proms, input, payload, ctx, _normalized.value, inst);
    };
});
const $ZodObjectJIT = /*@__PURE__*/ $constructor("$ZodObjectJIT", (inst, def) => {
    // requires cast because technically $ZodObject doesn't extend
    $ZodObject.init(inst, def);
    const superParse = inst._zod.parse;
    const _normalized = cached(() => normalizeDef(def));
    const generateFastpass = (shape) => {
        const doc = new Doc(["shape", "payload", "ctx"]);
        const normalized = _normalized.value;
        const parseStr = (key) => {
            const k = esc(key);
            return `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
        };
        doc.write(`const input = payload.value;`);
        const ids = Object.create(null);
        let counter = 0;
        for (const key of normalized.keys) {
            ids[key] = `key_${counter++}`;
        }
        // A: preserve key order {
        doc.write(`const newResult = {};`);
        for (const key of normalized.keys) {
            const id = ids[key];
            const k = esc(key);
            const schema = shape[key];
            const isOptionalIn = schema?._zod?.optin === "optional";
            const isOptionalOut = schema?._zod?.optout === "optional";
            doc.write(`const ${id} = ${parseStr(key)};`);
            if (isOptionalIn && isOptionalOut) {
                // For optional-in/out schemas, ignore errors on absent keys
                doc.write(`
        if (${id}.issues.length) {
          if (${k} in input) {
            payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
              ...iss,
              path: iss.path ? [${k}, ...iss.path] : [${k}]
            })));
          }
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
            }
            else if (!isOptionalIn) {
                doc.write(`
        const ${id}_present = ${k} in input;
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
        }

        if (${id}_present) {
          if (${id}.value === undefined) {
            newResult[${k}] = undefined;
          } else {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
            }
            else {
                doc.write(`
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
            }
        }
        doc.write(`payload.value = newResult;`);
        doc.write(`return payload;`);
        const fn = doc.compile();
        return (payload, ctx) => fn(shape, payload, ctx);
    };
    let fastpass;
    const isObject$1 = isObject;
    const jit = !globalConfig.jitless;
    const allowsEval$1 = allowsEval;
    const fastEnabled = jit && allowsEval$1.value; // && !def.catchall;
    const catchall = def.catchall;
    let value;
    inst._zod.parse = (payload, ctx) => {
        value ?? (value = _normalized.value);
        const input = payload.value;
        if (!isObject$1(input)) {
            payload.issues.push({
                expected: "object",
                code: "invalid_type",
                input,
                inst,
            });
            return payload;
        }
        if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
            // always synchronous
            if (!fastpass)
                fastpass = generateFastpass(def.shape);
            payload = fastpass(payload, ctx);
            if (!catchall)
                return payload;
            return handleCatchall([], input, payload, ctx, value, inst);
        }
        return superParse(payload, ctx);
    };
});
function handleUnionResults(results, final, inst, ctx) {
    for (const result of results) {
        if (result.issues.length === 0) {
            final.value = result.value;
            return final;
        }
    }
    const nonaborted = results.filter((r) => !aborted(r));
    if (nonaborted.length === 1) {
        final.value = nonaborted[0].value;
        return nonaborted[0];
    }
    final.issues.push({
        code: "invalid_union",
        input: final.value,
        inst,
        errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config()))),
    });
    return final;
}
const $ZodUnion = /*@__PURE__*/ $constructor("$ZodUnion", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazy(inst._zod, "optin", () => def.options.some((o) => o._zod.optin === "optional") ? "optional" : undefined);
    defineLazy(inst._zod, "optout", () => def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
    defineLazy(inst._zod, "values", () => {
        if (def.options.every((o) => o._zod.values)) {
            return new Set(def.options.flatMap((option) => Array.from(option._zod.values)));
        }
        return undefined;
    });
    defineLazy(inst._zod, "pattern", () => {
        if (def.options.every((o) => o._zod.pattern)) {
            const patterns = def.options.map((o) => o._zod.pattern);
            return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
        }
        return undefined;
    });
    const first = def.options.length === 1 ? def.options[0]._zod.run : null;
    inst._zod.parse = (payload, ctx) => {
        if (first) {
            return first(payload, ctx);
        }
        let async = false;
        const results = [];
        for (const option of def.options) {
            const result = option._zod.run({
                value: payload.value,
                issues: [],
            }, ctx);
            if (result instanceof Promise) {
                results.push(result);
                async = true;
            }
            else {
                if (result.issues.length === 0)
                    return result;
                results.push(result);
            }
        }
        if (!async)
            return handleUnionResults(results, payload, inst, ctx);
        return Promise.all(results).then((results) => {
            return handleUnionResults(results, payload, inst, ctx);
        });
    };
});
const $ZodIntersection = /*@__PURE__*/ $constructor("$ZodIntersection", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.parse = (payload, ctx) => {
        const input = payload.value;
        const left = def.left._zod.run({ value: input, issues: [] }, ctx);
        const right = def.right._zod.run({ value: input, issues: [] }, ctx);
        const async = left instanceof Promise || right instanceof Promise;
        if (async) {
            return Promise.all([left, right]).then(([left, right]) => {
                return handleIntersectionResults(payload, left, right);
            });
        }
        return handleIntersectionResults(payload, left, right);
    };
});
function mergeValues(a, b) {
    // const aType = parse.t(a);
    // const bType = parse.t(b);
    if (a === b) {
        return { valid: true, data: a };
    }
    if (a instanceof Date && b instanceof Date && +a === +b) {
        return { valid: true, data: a };
    }
    if (isPlainObject(a) && isPlainObject(b)) {
        const bKeys = Object.keys(b);
        const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
        const newObj = { ...a, ...b };
        for (const key of sharedKeys) {
            const sharedValue = mergeValues(a[key], b[key]);
            if (!sharedValue.valid) {
                return {
                    valid: false,
                    mergeErrorPath: [key, ...sharedValue.mergeErrorPath],
                };
            }
            newObj[key] = sharedValue.data;
        }
        return { valid: true, data: newObj };
    }
    if (Array.isArray(a) && Array.isArray(b)) {
        if (a.length !== b.length) {
            return { valid: false, mergeErrorPath: [] };
        }
        const newArray = [];
        for (let index = 0; index < a.length; index++) {
            const itemA = a[index];
            const itemB = b[index];
            const sharedValue = mergeValues(itemA, itemB);
            if (!sharedValue.valid) {
                return {
                    valid: false,
                    mergeErrorPath: [index, ...sharedValue.mergeErrorPath],
                };
            }
            newArray.push(sharedValue.data);
        }
        return { valid: true, data: newArray };
    }
    return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
    // Track which side(s) report each key as unrecognized
    const unrecKeys = new Map();
    let unrecIssue;
    for (const iss of left.issues) {
        if (iss.code === "unrecognized_keys") {
            unrecIssue ?? (unrecIssue = iss);
            for (const k of iss.keys) {
                if (!unrecKeys.has(k))
                    unrecKeys.set(k, {});
                unrecKeys.get(k).l = true;
            }
        }
        else {
            result.issues.push(iss);
        }
    }
    for (const iss of right.issues) {
        if (iss.code === "unrecognized_keys") {
            for (const k of iss.keys) {
                if (!unrecKeys.has(k))
                    unrecKeys.set(k, {});
                unrecKeys.get(k).r = true;
            }
        }
        else {
            result.issues.push(iss);
        }
    }
    // Report only keys unrecognized by BOTH sides
    const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
    if (bothKeys.length && unrecIssue) {
        result.issues.push({ ...unrecIssue, keys: bothKeys });
    }
    if (aborted(result))
        return result;
    const merged = mergeValues(left.value, right.value);
    if (!merged.valid) {
        throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
    }
    result.value = merged.data;
    return result;
}
const $ZodRecord = /*@__PURE__*/ $constructor("$ZodRecord", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.parse = (payload, ctx) => {
        const input = payload.value;
        if (!isPlainObject(input)) {
            payload.issues.push({
                expected: "record",
                code: "invalid_type",
                input,
                inst,
            });
            return payload;
        }
        const proms = [];
        const values = def.keyType._zod.values;
        if (values) {
            payload.value = {};
            const recordKeys = new Set();
            for (const key of values) {
                if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
                    recordKeys.add(typeof key === "number" ? key.toString() : key);
                    const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
                    if (keyResult instanceof Promise) {
                        throw new Error("Async schemas not supported in object keys currently");
                    }
                    if (keyResult.issues.length) {
                        payload.issues.push({
                            code: "invalid_key",
                            origin: "record",
                            issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
                            input: key,
                            path: [key],
                            inst,
                        });
                        continue;
                    }
                    const outKey = keyResult.value;
                    const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
                    if (result instanceof Promise) {
                        proms.push(result.then((result) => {
                            if (result.issues.length) {
                                payload.issues.push(...prefixIssues(key, result.issues));
                            }
                            payload.value[outKey] = result.value;
                        }));
                    }
                    else {
                        if (result.issues.length) {
                            payload.issues.push(...prefixIssues(key, result.issues));
                        }
                        payload.value[outKey] = result.value;
                    }
                }
            }
            let unrecognized;
            for (const key in input) {
                if (!recordKeys.has(key)) {
                    unrecognized = unrecognized ?? [];
                    unrecognized.push(key);
                }
            }
            if (unrecognized && unrecognized.length > 0) {
                payload.issues.push({
                    code: "unrecognized_keys",
                    input,
                    inst,
                    keys: unrecognized,
                });
            }
        }
        else {
            payload.value = {};
            // Reflect.ownKeys for Symbol-key support; filter non-enumerable to match z.object()
            for (const key of Reflect.ownKeys(input)) {
                if (key === "__proto__")
                    continue;
                if (!Object.prototype.propertyIsEnumerable.call(input, key))
                    continue;
                let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
                if (keyResult instanceof Promise) {
                    throw new Error("Async schemas not supported in object keys currently");
                }
                // Numeric string fallback: if key is a numeric string and failed, retry with Number(key)
                // This handles z.number(), z.literal([1, 2, 3]), and unions containing numeric literals
                const checkNumericKey = typeof key === "string" && number$1.test(key) && keyResult.issues.length;
                if (checkNumericKey) {
                    const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
                    if (retryResult instanceof Promise) {
                        throw new Error("Async schemas not supported in object keys currently");
                    }
                    if (retryResult.issues.length === 0) {
                        keyResult = retryResult;
                    }
                }
                if (keyResult.issues.length) {
                    if (def.mode === "loose") {
                        // Pass through unchanged
                        payload.value[key] = input[key];
                    }
                    else {
                        // Default "strict" behavior: error on invalid key
                        payload.issues.push({
                            code: "invalid_key",
                            origin: "record",
                            issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
                            input: key,
                            path: [key],
                            inst,
                        });
                    }
                    continue;
                }
                const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
                if (result instanceof Promise) {
                    proms.push(result.then((result) => {
                        if (result.issues.length) {
                            payload.issues.push(...prefixIssues(key, result.issues));
                        }
                        payload.value[keyResult.value] = result.value;
                    }));
                }
                else {
                    if (result.issues.length) {
                        payload.issues.push(...prefixIssues(key, result.issues));
                    }
                    payload.value[keyResult.value] = result.value;
                }
            }
        }
        if (proms.length) {
            return Promise.all(proms).then(() => payload);
        }
        return payload;
    };
});
const $ZodEnum = /*@__PURE__*/ $constructor("$ZodEnum", (inst, def) => {
    $ZodType.init(inst, def);
    const values = getEnumValues(def.entries);
    const valuesSet = new Set(values);
    inst._zod.values = valuesSet;
    inst._zod.pattern = new RegExp(`^(${values
        .filter((k) => propertyKeyTypes.has(typeof k))
        .map((o) => (typeof o === "string" ? escapeRegex(o) : o.toString()))
        .join("|")})$`);
    inst._zod.parse = (payload, _ctx) => {
        const input = payload.value;
        if (valuesSet.has(input)) {
            return payload;
        }
        payload.issues.push({
            code: "invalid_value",
            values,
            input,
            inst,
        });
        return payload;
    };
});
const $ZodTransform = /*@__PURE__*/ $constructor("$ZodTransform", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.optin = "optional";
    inst._zod.parse = (payload, ctx) => {
        if (ctx.direction === "backward") {
            throw new $ZodEncodeError(inst.constructor.name);
        }
        const _out = def.transform(payload.value, payload);
        if (ctx.async) {
            const output = _out instanceof Promise ? _out : Promise.resolve(_out);
            return output.then((output) => {
                payload.value = output;
                payload.fallback = true;
                return payload;
            });
        }
        if (_out instanceof Promise) {
            throw new $ZodAsyncError();
        }
        payload.value = _out;
        payload.fallback = true;
        return payload;
    };
});
function handleOptionalResult(result, input) {
    if (input === undefined && (result.issues.length || result.fallback)) {
        return { issues: [], value: undefined };
    }
    return result;
}
const $ZodOptional = /*@__PURE__*/ $constructor("$ZodOptional", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.optin = "optional";
    inst._zod.optout = "optional";
    defineLazy(inst._zod, "values", () => {
        return def.innerType._zod.values ? new Set([...def.innerType._zod.values, undefined]) : undefined;
    });
    defineLazy(inst._zod, "pattern", () => {
        const pattern = def.innerType._zod.pattern;
        return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
    });
    inst._zod.parse = (payload, ctx) => {
        if (def.innerType._zod.optin === "optional") {
            const input = payload.value;
            const result = def.innerType._zod.run(payload, ctx);
            if (result instanceof Promise)
                return result.then((r) => handleOptionalResult(r, input));
            return handleOptionalResult(result, input);
        }
        if (payload.value === undefined) {
            return payload;
        }
        return def.innerType._zod.run(payload, ctx);
    };
});
const $ZodExactOptional = /*@__PURE__*/ $constructor("$ZodExactOptional", (inst, def) => {
    // Call parent init - inherits optin/optout = "optional"
    $ZodOptional.init(inst, def);
    // Override values/pattern to NOT add undefined
    defineLazy(inst._zod, "values", () => def.innerType._zod.values);
    defineLazy(inst._zod, "pattern", () => def.innerType._zod.pattern);
    // Override parse to just delegate (no undefined handling)
    inst._zod.parse = (payload, ctx) => {
        return def.innerType._zod.run(payload, ctx);
    };
});
const $ZodNullable = /*@__PURE__*/ $constructor("$ZodNullable", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazy(inst._zod, "optin", () => def.innerType._zod.optin);
    defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
    defineLazy(inst._zod, "pattern", () => {
        const pattern = def.innerType._zod.pattern;
        return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
    });
    defineLazy(inst._zod, "values", () => {
        return def.innerType._zod.values ? new Set([...def.innerType._zod.values, null]) : undefined;
    });
    inst._zod.parse = (payload, ctx) => {
        // Forward direction (decode): allow null to pass through
        if (payload.value === null)
            return payload;
        return def.innerType._zod.run(payload, ctx);
    };
});
const $ZodDefault = /*@__PURE__*/ $constructor("$ZodDefault", (inst, def) => {
    $ZodType.init(inst, def);
    // inst._zod.qin = "true";
    inst._zod.optin = "optional";
    defineLazy(inst._zod, "values", () => def.innerType._zod.values);
    inst._zod.parse = (payload, ctx) => {
        if (ctx.direction === "backward") {
            return def.innerType._zod.run(payload, ctx);
        }
        // Forward direction (decode): apply defaults for undefined input
        if (payload.value === undefined) {
            payload.value = def.defaultValue;
            /**
             * $ZodDefault returns the default value immediately in forward direction.
             * It doesn't pass the default value into the validator ("prefault"). There's no reason to pass the default value through validation. The validity of the default is enforced by TypeScript statically. Otherwise, it's the responsibility of the user to ensure the default is valid. In the case of pipes with divergent in/out types, you can specify the default on the `in` schema of your ZodPipe to set a "prefault" for the pipe.   */
            return payload;
        }
        // Forward direction: continue with default handling
        const result = def.innerType._zod.run(payload, ctx);
        if (result instanceof Promise) {
            return result.then((result) => handleDefaultResult(result, def));
        }
        return handleDefaultResult(result, def);
    };
});
function handleDefaultResult(payload, def) {
    if (payload.value === undefined) {
        payload.value = def.defaultValue;
    }
    return payload;
}
const $ZodPrefault = /*@__PURE__*/ $constructor("$ZodPrefault", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.optin = "optional";
    defineLazy(inst._zod, "values", () => def.innerType._zod.values);
    inst._zod.parse = (payload, ctx) => {
        if (ctx.direction === "backward") {
            return def.innerType._zod.run(payload, ctx);
        }
        // Forward direction (decode): apply prefault for undefined input
        if (payload.value === undefined) {
            payload.value = def.defaultValue;
        }
        return def.innerType._zod.run(payload, ctx);
    };
});
const $ZodNonOptional = /*@__PURE__*/ $constructor("$ZodNonOptional", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazy(inst._zod, "values", () => {
        const v = def.innerType._zod.values;
        return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
    });
    inst._zod.parse = (payload, ctx) => {
        const result = def.innerType._zod.run(payload, ctx);
        if (result instanceof Promise) {
            return result.then((result) => handleNonOptionalResult(result, inst));
        }
        return handleNonOptionalResult(result, inst);
    };
});
function handleNonOptionalResult(payload, inst) {
    if (!payload.issues.length && payload.value === undefined) {
        payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: payload.value,
            inst,
        });
    }
    return payload;
}
const $ZodCatch = /*@__PURE__*/ $constructor("$ZodCatch", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.optin = "optional";
    defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
    defineLazy(inst._zod, "values", () => def.innerType._zod.values);
    inst._zod.parse = (payload, ctx) => {
        if (ctx.direction === "backward") {
            return def.innerType._zod.run(payload, ctx);
        }
        // Forward direction (decode): apply catch logic
        const result = def.innerType._zod.run(payload, ctx);
        if (result instanceof Promise) {
            return result.then((result) => {
                payload.value = result.value;
                if (result.issues.length) {
                    payload.value = def.catchValue({
                        ...payload,
                        error: {
                            issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())),
                        },
                        input: payload.value,
                    });
                    payload.issues = [];
                    payload.fallback = true;
                }
                return payload;
            });
        }
        payload.value = result.value;
        if (result.issues.length) {
            payload.value = def.catchValue({
                ...payload,
                error: {
                    issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())),
                },
                input: payload.value,
            });
            payload.issues = [];
            payload.fallback = true;
        }
        return payload;
    };
});
const $ZodPipe = /*@__PURE__*/ $constructor("$ZodPipe", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazy(inst._zod, "values", () => def.in._zod.values);
    defineLazy(inst._zod, "optin", () => def.in._zod.optin);
    defineLazy(inst._zod, "optout", () => def.out._zod.optout);
    defineLazy(inst._zod, "propValues", () => def.in._zod.propValues);
    inst._zod.parse = (payload, ctx) => {
        if (ctx.direction === "backward") {
            const right = def.out._zod.run(payload, ctx);
            if (right instanceof Promise) {
                return right.then((right) => handlePipeResult(right, def.in, ctx));
            }
            return handlePipeResult(right, def.in, ctx);
        }
        const left = def.in._zod.run(payload, ctx);
        if (left instanceof Promise) {
            return left.then((left) => handlePipeResult(left, def.out, ctx));
        }
        return handlePipeResult(left, def.out, ctx);
    };
});
function handlePipeResult(left, next, ctx) {
    if (left.issues.length) {
        // prevent further checks
        left.aborted = true;
        return left;
    }
    return next._zod.run({ value: left.value, issues: left.issues, fallback: left.fallback }, ctx);
}
const $ZodReadonly = /*@__PURE__*/ $constructor("$ZodReadonly", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazy(inst._zod, "propValues", () => def.innerType._zod.propValues);
    defineLazy(inst._zod, "values", () => def.innerType._zod.values);
    defineLazy(inst._zod, "optin", () => def.innerType?._zod?.optin);
    defineLazy(inst._zod, "optout", () => def.innerType?._zod?.optout);
    inst._zod.parse = (payload, ctx) => {
        if (ctx.direction === "backward") {
            return def.innerType._zod.run(payload, ctx);
        }
        const result = def.innerType._zod.run(payload, ctx);
        if (result instanceof Promise) {
            return result.then(handleReadonlyResult);
        }
        return handleReadonlyResult(result);
    };
});
function handleReadonlyResult(payload) {
    payload.value = Object.freeze(payload.value);
    return payload;
}
const $ZodCustom = /*@__PURE__*/ $constructor("$ZodCustom", (inst, def) => {
    $ZodCheck.init(inst, def);
    $ZodType.init(inst, def);
    inst._zod.parse = (payload, _) => {
        return payload;
    };
    inst._zod.check = (payload) => {
        const input = payload.value;
        const r = def.fn(input);
        if (r instanceof Promise) {
            return r.then((r) => handleRefineResult(r, payload, input, inst));
        }
        handleRefineResult(r, payload, input, inst);
        return;
    };
});
function handleRefineResult(result, payload, input, inst) {
    if (!result) {
        const _iss = {
            code: "custom",
            input,
            inst, // incorporates params.error into issue reporting
            path: [...(inst._zod.def.path ?? [])], // incorporates params.error into issue reporting
            continue: !inst._zod.def.abort,
            // params: inst._zod.def.params,
        };
        if (inst._zod.def.params)
            _iss.params = inst._zod.def.params;
        payload.issues.push(issue(_iss));
    }
}

var _a;
class $ZodRegistry {
    constructor() {
        this._map = new WeakMap();
        this._idmap = new Map();
    }
    add(schema, ..._meta) {
        const meta = _meta[0];
        this._map.set(schema, meta);
        if (meta && typeof meta === "object" && "id" in meta) {
            this._idmap.set(meta.id, schema);
        }
        return this;
    }
    clear() {
        this._map = new WeakMap();
        this._idmap = new Map();
        return this;
    }
    remove(schema) {
        const meta = this._map.get(schema);
        if (meta && typeof meta === "object" && "id" in meta) {
            this._idmap.delete(meta.id);
        }
        this._map.delete(schema);
        return this;
    }
    get(schema) {
        // return this._map.get(schema) as any;
        // inherit metadata
        const p = schema._zod.parent;
        if (p) {
            const pm = { ...(this.get(p) ?? {}) };
            delete pm.id; // do not inherit id
            const f = { ...pm, ...this._map.get(schema) };
            return Object.keys(f).length ? f : undefined;
        }
        return this._map.get(schema);
    }
    has(schema) {
        return this._map.has(schema);
    }
}
// registries
function registry() {
    return new $ZodRegistry();
}
(_a = globalThis).__zod_globalRegistry ?? (_a.__zod_globalRegistry = registry());
const globalRegistry = globalThis.__zod_globalRegistry;

// @__NO_SIDE_EFFECTS__
function _string(Class, params) {
    return new Class({
        type: "string",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _email(Class, params) {
    return new Class({
        type: "string",
        format: "email",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _guid(Class, params) {
    return new Class({
        type: "string",
        format: "guid",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _uuid(Class, params) {
    return new Class({
        type: "string",
        format: "uuid",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _uuidv4(Class, params) {
    return new Class({
        type: "string",
        format: "uuid",
        check: "string_format",
        abort: false,
        version: "v4",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _uuidv6(Class, params) {
    return new Class({
        type: "string",
        format: "uuid",
        check: "string_format",
        abort: false,
        version: "v6",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _uuidv7(Class, params) {
    return new Class({
        type: "string",
        format: "uuid",
        check: "string_format",
        abort: false,
        version: "v7",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _url(Class, params) {
    return new Class({
        type: "string",
        format: "url",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _emoji(Class, params) {
    return new Class({
        type: "string",
        format: "emoji",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _nanoid(Class, params) {
    return new Class({
        type: "string",
        format: "nanoid",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
/**
 * @deprecated CUID v1 is deprecated by its authors due to information leakage
 * (timestamps embedded in the id). Use {@link _cuid2} instead.
 * See https://github.com/paralleldrive/cuid.
 */
// @__NO_SIDE_EFFECTS__
function _cuid(Class, params) {
    return new Class({
        type: "string",
        format: "cuid",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _cuid2(Class, params) {
    return new Class({
        type: "string",
        format: "cuid2",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _ulid(Class, params) {
    return new Class({
        type: "string",
        format: "ulid",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _xid(Class, params) {
    return new Class({
        type: "string",
        format: "xid",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _ksuid(Class, params) {
    return new Class({
        type: "string",
        format: "ksuid",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _ipv4(Class, params) {
    return new Class({
        type: "string",
        format: "ipv4",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _ipv6(Class, params) {
    return new Class({
        type: "string",
        format: "ipv6",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _cidrv4(Class, params) {
    return new Class({
        type: "string",
        format: "cidrv4",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _cidrv6(Class, params) {
    return new Class({
        type: "string",
        format: "cidrv6",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _base64(Class, params) {
    return new Class({
        type: "string",
        format: "base64",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _base64url(Class, params) {
    return new Class({
        type: "string",
        format: "base64url",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _e164(Class, params) {
    return new Class({
        type: "string",
        format: "e164",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _jwt(Class, params) {
    return new Class({
        type: "string",
        format: "jwt",
        check: "string_format",
        abort: false,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _isoDateTime(Class, params) {
    return new Class({
        type: "string",
        format: "datetime",
        check: "string_format",
        offset: false,
        local: false,
        precision: null,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _isoDate(Class, params) {
    return new Class({
        type: "string",
        format: "date",
        check: "string_format",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _isoTime(Class, params) {
    return new Class({
        type: "string",
        format: "time",
        check: "string_format",
        precision: null,
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _isoDuration(Class, params) {
    return new Class({
        type: "string",
        format: "duration",
        check: "string_format",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _number(Class, params) {
    return new Class({
        type: "number",
        checks: [],
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _int(Class, params) {
    return new Class({
        type: "number",
        check: "number_format",
        abort: false,
        format: "safeint",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _boolean(Class, params) {
    return new Class({
        type: "boolean",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class) {
    return new Class({
        type: "unknown",
    });
}
// @__NO_SIDE_EFFECTS__
function _never(Class, params) {
    return new Class({
        type: "never",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _lt(value, params) {
    return new $ZodCheckLessThan({
        check: "less_than",
        ...normalizeParams(params),
        value,
        inclusive: false,
    });
}
// @__NO_SIDE_EFFECTS__
function _lte(value, params) {
    return new $ZodCheckLessThan({
        check: "less_than",
        ...normalizeParams(params),
        value,
        inclusive: true,
    });
}
// @__NO_SIDE_EFFECTS__
function _gt(value, params) {
    return new $ZodCheckGreaterThan({
        check: "greater_than",
        ...normalizeParams(params),
        value,
        inclusive: false,
    });
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
    return new $ZodCheckGreaterThan({
        check: "greater_than",
        ...normalizeParams(params),
        value,
        inclusive: true,
    });
}
// @__NO_SIDE_EFFECTS__
function _multipleOf(value, params) {
    return new $ZodCheckMultipleOf({
        check: "multiple_of",
        ...normalizeParams(params),
        value,
    });
}
// @__NO_SIDE_EFFECTS__
function _maxLength(maximum, params) {
    const ch = new $ZodCheckMaxLength({
        check: "max_length",
        ...normalizeParams(params),
        maximum,
    });
    return ch;
}
// @__NO_SIDE_EFFECTS__
function _minLength(minimum, params) {
    return new $ZodCheckMinLength({
        check: "min_length",
        ...normalizeParams(params),
        minimum,
    });
}
// @__NO_SIDE_EFFECTS__
function _length(length, params) {
    return new $ZodCheckLengthEquals({
        check: "length_equals",
        ...normalizeParams(params),
        length,
    });
}
// @__NO_SIDE_EFFECTS__
function _regex(pattern, params) {
    return new $ZodCheckRegex({
        check: "string_format",
        format: "regex",
        ...normalizeParams(params),
        pattern,
    });
}
// @__NO_SIDE_EFFECTS__
function _lowercase(params) {
    return new $ZodCheckLowerCase({
        check: "string_format",
        format: "lowercase",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _uppercase(params) {
    return new $ZodCheckUpperCase({
        check: "string_format",
        format: "uppercase",
        ...normalizeParams(params),
    });
}
// @__NO_SIDE_EFFECTS__
function _includes(includes, params) {
    return new $ZodCheckIncludes({
        check: "string_format",
        format: "includes",
        ...normalizeParams(params),
        includes,
    });
}
// @__NO_SIDE_EFFECTS__
function _startsWith(prefix, params) {
    return new $ZodCheckStartsWith({
        check: "string_format",
        format: "starts_with",
        ...normalizeParams(params),
        prefix,
    });
}
// @__NO_SIDE_EFFECTS__
function _endsWith(suffix, params) {
    return new $ZodCheckEndsWith({
        check: "string_format",
        format: "ends_with",
        ...normalizeParams(params),
        suffix,
    });
}
// @__NO_SIDE_EFFECTS__
function _overwrite(tx) {
    return new $ZodCheckOverwrite({
        check: "overwrite",
        tx,
    });
}
// normalize
// @__NO_SIDE_EFFECTS__
function _normalize(form) {
    return _overwrite((input) => input.normalize(form));
}
// trim
// @__NO_SIDE_EFFECTS__
function _trim() {
    return _overwrite((input) => input.trim());
}
// toLowerCase
// @__NO_SIDE_EFFECTS__
function _toLowerCase() {
    return _overwrite((input) => input.toLowerCase());
}
// toUpperCase
// @__NO_SIDE_EFFECTS__
function _toUpperCase() {
    return _overwrite((input) => input.toUpperCase());
}
// slugify
// @__NO_SIDE_EFFECTS__
function _slugify() {
    return _overwrite((input) => slugify(input));
}
// @__NO_SIDE_EFFECTS__
function _array(Class, element, params) {
    return new Class({
        type: "array",
        element,
        // get element() {
        //   return element;
        // },
        ...normalizeParams(params),
    });
}
// same as _custom but defaults to abort:false
// @__NO_SIDE_EFFECTS__
function _refine(Class, fn, _params) {
    const schema = new Class({
        type: "custom",
        check: "custom",
        fn: fn,
        ...normalizeParams(_params),
    });
    return schema;
}
// @__NO_SIDE_EFFECTS__
function _superRefine(fn, params) {
    const ch = _check((payload) => {
        payload.addIssue = (issue$1) => {
            if (typeof issue$1 === "string") {
                payload.issues.push(issue(issue$1, payload.value, ch._zod.def));
            }
            else {
                // for Zod 3 backwards compatibility
                const _issue = issue$1;
                if (_issue.fatal)
                    _issue.continue = false;
                _issue.code ?? (_issue.code = "custom");
                _issue.input ?? (_issue.input = payload.value);
                _issue.inst ?? (_issue.inst = ch);
                _issue.continue ?? (_issue.continue = !ch._zod.def.abort); // abort is always undefined, so this is always true...
                payload.issues.push(issue(_issue));
            }
        };
        return fn(payload.value, payload);
    }, params);
    return ch;
}
// @__NO_SIDE_EFFECTS__
function _check(fn, params) {
    const ch = new $ZodCheck({
        check: "custom",
        ...normalizeParams(params),
    });
    ch._zod.check = fn;
    return ch;
}

// function initializeContext<T extends schemas.$ZodType>(inputs: JSONSchemaGeneratorParams<T>): ToJSONSchemaContext<T> {
//   return {
//     processor: inputs.processor,
//     metadataRegistry: inputs.metadata ?? globalRegistry,
//     target: inputs.target ?? "draft-2020-12",
//     unrepresentable: inputs.unrepresentable ?? "throw",
//   };
// }
function initializeContext(params) {
    // Normalize target: convert old non-hyphenated versions to hyphenated versions
    let target = params?.target ?? "draft-2020-12";
    if (target === "draft-4")
        target = "draft-04";
    if (target === "draft-7")
        target = "draft-07";
    return {
        processors: params.processors ?? {},
        metadataRegistry: params?.metadata ?? globalRegistry,
        target,
        unrepresentable: params?.unrepresentable ?? "throw",
        override: params?.override ?? (() => { }),
        io: params?.io ?? "output",
        counter: 0,
        seen: new Map(),
        cycles: params?.cycles ?? "ref",
        reused: params?.reused ?? "inline",
        external: params?.external ?? undefined,
    };
}
function process(schema, ctx, _params = { path: [], schemaPath: [] }) {
    var _a;
    const def = schema._zod.def;
    // check for schema in seens
    const seen = ctx.seen.get(schema);
    if (seen) {
        seen.count++;
        // check if cycle
        const isCycle = _params.schemaPath.includes(schema);
        if (isCycle) {
            seen.cycle = _params.path;
        }
        return seen.schema;
    }
    // initialize
    const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
    ctx.seen.set(schema, result);
    // custom method overrides default behavior
    const overrideSchema = schema._zod.toJSONSchema?.();
    if (overrideSchema) {
        result.schema = overrideSchema;
    }
    else {
        const params = {
            ..._params,
            schemaPath: [..._params.schemaPath, schema],
            path: _params.path,
        };
        if (schema._zod.processJSONSchema) {
            schema._zod.processJSONSchema(ctx, result.schema, params);
        }
        else {
            const _json = result.schema;
            const processor = ctx.processors[def.type];
            if (!processor) {
                throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
            }
            processor(schema, ctx, _json, params);
        }
        const parent = schema._zod.parent;
        if (parent) {
            // Also set ref if processor didn't (for inheritance)
            if (!result.ref)
                result.ref = parent;
            process(parent, ctx, params);
            ctx.seen.get(parent).isParent = true;
        }
    }
    // metadata
    const meta = ctx.metadataRegistry.get(schema);
    if (meta)
        Object.assign(result.schema, meta);
    if (ctx.io === "input" && isTransforming(schema)) {
        // examples/defaults only apply to output type of pipe
        delete result.schema.examples;
        delete result.schema.default;
    }
    // set prefault as default
    if (ctx.io === "input" && "_prefault" in result.schema)
        (_a = result.schema).default ?? (_a.default = result.schema._prefault);
    delete result.schema._prefault;
    // pulling fresh from ctx.seen in case it was overwritten
    const _result = ctx.seen.get(schema);
    return _result.schema;
}
function extractDefs(ctx, schema
// params: EmitParams
) {
    // iterate over seen map;
    const root = ctx.seen.get(schema);
    if (!root)
        throw new Error("Unprocessed schema. This is a bug in Zod.");
    // Track ids to detect duplicates across different schemas
    const idToSchema = new Map();
    for (const entry of ctx.seen.entries()) {
        const id = ctx.metadataRegistry.get(entry[0])?.id;
        if (id) {
            const existing = idToSchema.get(id);
            if (existing && existing !== entry[0]) {
                throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
            }
            idToSchema.set(id, entry[0]);
        }
    }
    // returns a ref to the schema
    // defId will be empty if the ref points to an external schema (or #)
    const makeURI = (entry) => {
        // comparing the seen objects because sometimes
        // multiple schemas map to the same seen object.
        // e.g. lazy
        // external is configured
        const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
        if (ctx.external) {
            const externalId = ctx.external.registry.get(entry[0])?.id; // ?? "__shared";// `__schema${ctx.counter++}`;
            // check if schema is in the external registry
            const uriGenerator = ctx.external.uri ?? ((id) => id);
            if (externalId) {
                return { ref: uriGenerator(externalId) };
            }
            // otherwise, add to __shared
            const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
            entry[1].defId = id; // set defId so it will be reused if needed
            return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${id}` };
        }
        if (entry[1] === root) {
            return { ref: "#" };
        }
        // self-contained schema
        const uriPrefix = `#`;
        const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
        const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
        return { defId, ref: defUriPrefix + defId };
    };
    // stored cached version in `def` property
    // remove all properties, set $ref
    const extractToDef = (entry) => {
        // if the schema is already a reference, do not extract it
        if (entry[1].schema.$ref) {
            return;
        }
        const seen = entry[1];
        const { ref, defId } = makeURI(entry);
        seen.def = { ...seen.schema };
        // defId won't be set if the schema is a reference to an external schema
        // or if the schema is the root schema
        if (defId)
            seen.defId = defId;
        // wipe away all properties except $ref
        const schema = seen.schema;
        for (const key in schema) {
            delete schema[key];
        }
        schema.$ref = ref;
    };
    // throw on cycles
    // break cycles
    if (ctx.cycles === "throw") {
        for (const entry of ctx.seen.entries()) {
            const seen = entry[1];
            if (seen.cycle) {
                throw new Error("Cycle detected: " +
                    `#/${seen.cycle?.join("/")}/<root>` +
                    '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
            }
        }
    }
    // extract schemas into $defs
    for (const entry of ctx.seen.entries()) {
        const seen = entry[1];
        // convert root schema to # $ref
        if (schema === entry[0]) {
            extractToDef(entry); // this has special handling for the root schema
            continue;
        }
        // extract schemas that are in the external registry
        if (ctx.external) {
            const ext = ctx.external.registry.get(entry[0])?.id;
            if (schema !== entry[0] && ext) {
                extractToDef(entry);
                continue;
            }
        }
        // extract schemas with `id` meta
        const id = ctx.metadataRegistry.get(entry[0])?.id;
        if (id) {
            extractToDef(entry);
            continue;
        }
        // break cycles
        if (seen.cycle) {
            // any
            extractToDef(entry);
            continue;
        }
        // extract reused schemas
        if (seen.count > 1) {
            if (ctx.reused === "ref") {
                extractToDef(entry);
                // biome-ignore lint:
                continue;
            }
        }
    }
}
function finalize(ctx, schema) {
    const root = ctx.seen.get(schema);
    if (!root)
        throw new Error("Unprocessed schema. This is a bug in Zod.");
    // flatten refs - inherit properties from parent schemas
    const flattenRef = (zodSchema) => {
        const seen = ctx.seen.get(zodSchema);
        // already processed
        if (seen.ref === null)
            return;
        const schema = seen.def ?? seen.schema;
        const _cached = { ...schema };
        const ref = seen.ref;
        seen.ref = null; // prevent infinite recursion
        if (ref) {
            flattenRef(ref);
            const refSeen = ctx.seen.get(ref);
            const refSchema = refSeen.schema;
            // merge referenced schema into current
            if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
                // older drafts can't combine $ref with other properties
                schema.allOf = schema.allOf ?? [];
                schema.allOf.push(refSchema);
            }
            else {
                Object.assign(schema, refSchema);
            }
            // restore child's own properties (child wins)
            Object.assign(schema, _cached);
            const isParentRef = zodSchema._zod.parent === ref;
            // For parent chain, child is a refinement - remove parent-only properties
            if (isParentRef) {
                for (const key in schema) {
                    if (key === "$ref" || key === "allOf")
                        continue;
                    if (!(key in _cached)) {
                        delete schema[key];
                    }
                }
            }
            // When ref was extracted to $defs, remove properties that match the definition
            if (refSchema.$ref && refSeen.def) {
                for (const key in schema) {
                    if (key === "$ref" || key === "allOf")
                        continue;
                    if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
                        delete schema[key];
                    }
                }
            }
        }
        // If parent was extracted (has $ref), propagate $ref to this schema
        // This handles cases like: readonly().meta({id}).describe()
        // where processor sets ref to innerType but parent should be referenced
        const parent = zodSchema._zod.parent;
        if (parent && parent !== ref) {
            // Ensure parent is processed first so its def has inherited properties
            flattenRef(parent);
            const parentSeen = ctx.seen.get(parent);
            if (parentSeen?.schema.$ref) {
                schema.$ref = parentSeen.schema.$ref;
                // De-duplicate with parent's definition
                if (parentSeen.def) {
                    for (const key in schema) {
                        if (key === "$ref" || key === "allOf")
                            continue;
                        if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
                            delete schema[key];
                        }
                    }
                }
            }
        }
        // execute overrides
        ctx.override({
            zodSchema: zodSchema,
            jsonSchema: schema,
            path: seen.path ?? [],
        });
    };
    for (const entry of [...ctx.seen.entries()].reverse()) {
        flattenRef(entry[0]);
    }
    const result = {};
    if (ctx.target === "draft-2020-12") {
        result.$schema = "https://json-schema.org/draft/2020-12/schema";
    }
    else if (ctx.target === "draft-07") {
        result.$schema = "http://json-schema.org/draft-07/schema#";
    }
    else if (ctx.target === "draft-04") {
        result.$schema = "http://json-schema.org/draft-04/schema#";
    }
    else if (ctx.target === "openapi-3.0") ;
    else ;
    if (ctx.external?.uri) {
        const id = ctx.external.registry.get(schema)?.id;
        if (!id)
            throw new Error("Schema is missing an `id` property");
        result.$id = ctx.external.uri(id);
    }
    Object.assign(result, root.def ?? root.schema);
    // The `id` in `.meta()` is a Zod-specific registration tag used to extract
    // schemas into $defs — it is not user-facing JSON Schema metadata. Strip it
    // from the output body where it would otherwise leak. The id is preserved
    // implicitly via the $defs key (and via $ref paths).
    const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
    if (rootMetaId !== undefined && result.id === rootMetaId)
        delete result.id;
    // build defs object
    const defs = ctx.external?.defs ?? {};
    for (const entry of ctx.seen.entries()) {
        const seen = entry[1];
        if (seen.def && seen.defId) {
            if (seen.def.id === seen.defId)
                delete seen.def.id;
            defs[seen.defId] = seen.def;
        }
    }
    // set definitions in result
    if (ctx.external) ;
    else {
        if (Object.keys(defs).length > 0) {
            if (ctx.target === "draft-2020-12") {
                result.$defs = defs;
            }
            else {
                result.definitions = defs;
            }
        }
    }
    try {
        // this "finalizes" this schema and ensures all cycles are removed
        // each call to finalize() is functionally independent
        // though the seen map is shared
        const finalized = JSON.parse(JSON.stringify(result));
        Object.defineProperty(finalized, "~standard", {
            value: {
                ...schema["~standard"],
                jsonSchema: {
                    input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
                    output: createStandardJSONSchemaMethod(schema, "output", ctx.processors),
                },
            },
            enumerable: false,
            writable: false,
        });
        return finalized;
    }
    catch (_err) {
        throw new Error("Error converting schema to JSON.");
    }
}
function isTransforming(_schema, _ctx) {
    const ctx = _ctx ?? { seen: new Set() };
    if (ctx.seen.has(_schema))
        return false;
    ctx.seen.add(_schema);
    const def = _schema._zod.def;
    if (def.type === "transform")
        return true;
    if (def.type === "array")
        return isTransforming(def.element, ctx);
    if (def.type === "set")
        return isTransforming(def.valueType, ctx);
    if (def.type === "lazy")
        return isTransforming(def.getter(), ctx);
    if (def.type === "promise" ||
        def.type === "optional" ||
        def.type === "nonoptional" ||
        def.type === "nullable" ||
        def.type === "readonly" ||
        def.type === "default" ||
        def.type === "prefault") {
        return isTransforming(def.innerType, ctx);
    }
    if (def.type === "intersection") {
        return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
    }
    if (def.type === "record" || def.type === "map") {
        return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
    }
    if (def.type === "pipe") {
        if (_schema._zod.traits.has("$ZodCodec"))
            return true;
        return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
    }
    if (def.type === "object") {
        for (const key in def.shape) {
            if (isTransforming(def.shape[key], ctx))
                return true;
        }
        return false;
    }
    if (def.type === "union") {
        for (const option of def.options) {
            if (isTransforming(option, ctx))
                return true;
        }
        return false;
    }
    if (def.type === "tuple") {
        for (const item of def.items) {
            if (isTransforming(item, ctx))
                return true;
        }
        if (def.rest && isTransforming(def.rest, ctx))
            return true;
        return false;
    }
    return false;
}
/**
 * Creates a toJSONSchema method for a schema instance.
 * This encapsulates the logic of initializing context, processing, extracting defs, and finalizing.
 */
const createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
    const ctx = initializeContext({ ...params, processors });
    process(schema, ctx);
    extractDefs(ctx, schema);
    return finalize(ctx, schema);
};
const createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
    const { libraryOptions, target } = params ?? {};
    const ctx = initializeContext({ ...(libraryOptions ?? {}), target, io, processors });
    process(schema, ctx);
    extractDefs(ctx, schema);
    return finalize(ctx, schema);
};

const formatMap = {
    guid: "uuid",
    url: "uri",
    datetime: "date-time",
    json_string: "json-string",
    regex: "", // do not set
};
// ==================== SIMPLE TYPE PROCESSORS ====================
const stringProcessor = (schema, ctx, _json, _params) => {
    const json = _json;
    json.type = "string";
    const { minimum, maximum, format, patterns, contentEncoding } = schema._zod
        .bag;
    if (typeof minimum === "number")
        json.minLength = minimum;
    if (typeof maximum === "number")
        json.maxLength = maximum;
    // custom pattern overrides format
    if (format) {
        json.format = formatMap[format] ?? format;
        if (json.format === "")
            delete json.format; // empty format is not valid
        // JSON Schema format: "time" requires a full time with offset or Z
        // z.iso.time() does not include timezone information, so format: "time" should never be used
        if (format === "time") {
            delete json.format;
        }
    }
    if (contentEncoding)
        json.contentEncoding = contentEncoding;
    if (patterns && patterns.size > 0) {
        const regexes = [...patterns];
        if (regexes.length === 1)
            json.pattern = regexes[0].source;
        else if (regexes.length > 1) {
            json.allOf = [
                ...regexes.map((regex) => ({
                    ...(ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0"
                        ? { type: "string" }
                        : {}),
                    pattern: regex.source,
                })),
            ];
        }
    }
};
const numberProcessor = (schema, ctx, _json, _params) => {
    const json = _json;
    const { minimum, maximum, format, multipleOf, exclusiveMaximum, exclusiveMinimum } = schema._zod.bag;
    if (typeof format === "string" && format.includes("int"))
        json.type = "integer";
    else
        json.type = "number";
    // when both minimum and exclusiveMinimum exist, pick the more restrictive one
    const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
    const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
    const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
    if (exMin) {
        if (legacy) {
            json.minimum = exclusiveMinimum;
            json.exclusiveMinimum = true;
        }
        else {
            json.exclusiveMinimum = exclusiveMinimum;
        }
    }
    else if (typeof minimum === "number") {
        json.minimum = minimum;
    }
    if (exMax) {
        if (legacy) {
            json.maximum = exclusiveMaximum;
            json.exclusiveMaximum = true;
        }
        else {
            json.exclusiveMaximum = exclusiveMaximum;
        }
    }
    else if (typeof maximum === "number") {
        json.maximum = maximum;
    }
    if (typeof multipleOf === "number")
        json.multipleOf = multipleOf;
};
const booleanProcessor = (_schema, _ctx, json, _params) => {
    json.type = "boolean";
};
const neverProcessor = (_schema, _ctx, json, _params) => {
    json.not = {};
};
const unknownProcessor = (_schema, _ctx, _json, _params) => {
    // empty schema accepts anything
};
const enumProcessor = (schema, _ctx, json, _params) => {
    const def = schema._zod.def;
    const values = getEnumValues(def.entries);
    // Number enums can have both string and number values
    if (values.every((v) => typeof v === "number"))
        json.type = "number";
    if (values.every((v) => typeof v === "string"))
        json.type = "string";
    json.enum = values;
};
const customProcessor = (_schema, ctx, _json, _params) => {
    if (ctx.unrepresentable === "throw") {
        throw new Error("Custom types cannot be represented in JSON Schema");
    }
};
const transformProcessor = (_schema, ctx, _json, _params) => {
    if (ctx.unrepresentable === "throw") {
        throw new Error("Transforms cannot be represented in JSON Schema");
    }
};
// ==================== COMPOSITE TYPE PROCESSORS ====================
const arrayProcessor = (schema, ctx, _json, params) => {
    const json = _json;
    const def = schema._zod.def;
    const { minimum, maximum } = schema._zod.bag;
    if (typeof minimum === "number")
        json.minItems = minimum;
    if (typeof maximum === "number")
        json.maxItems = maximum;
    json.type = "array";
    json.items = process(def.element, ctx, {
        ...params,
        path: [...params.path, "items"],
    });
};
const objectProcessor = (schema, ctx, _json, params) => {
    const json = _json;
    const def = schema._zod.def;
    json.type = "object";
    json.properties = {};
    const shape = def.shape;
    for (const key in shape) {
        json.properties[key] = process(shape[key], ctx, {
            ...params,
            path: [...params.path, "properties", key],
        });
    }
    // required keys
    const allKeys = new Set(Object.keys(shape));
    const requiredKeys = new Set([...allKeys].filter((key) => {
        const v = def.shape[key]._zod;
        if (ctx.io === "input") {
            return v.optin === undefined;
        }
        else {
            return v.optout === undefined;
        }
    }));
    if (requiredKeys.size > 0) {
        json.required = Array.from(requiredKeys);
    }
    // catchall
    if (def.catchall?._zod.def.type === "never") {
        // strict
        json.additionalProperties = false;
    }
    else if (!def.catchall) {
        // regular
        if (ctx.io === "output")
            json.additionalProperties = false;
    }
    else if (def.catchall) {
        json.additionalProperties = process(def.catchall, ctx, {
            ...params,
            path: [...params.path, "additionalProperties"],
        });
    }
};
const unionProcessor = (schema, ctx, json, params) => {
    const def = schema._zod.def;
    // Exclusive unions (inclusive === false) use oneOf (exactly one match) instead of anyOf (one or more matches)
    // This includes both z.xor() and discriminated unions
    const isExclusive = def.inclusive === false;
    const options = def.options.map((x, i) => process(x, ctx, {
        ...params,
        path: [...params.path, isExclusive ? "oneOf" : "anyOf", i],
    }));
    if (isExclusive) {
        json.oneOf = options;
    }
    else {
        json.anyOf = options;
    }
};
const intersectionProcessor = (schema, ctx, json, params) => {
    const def = schema._zod.def;
    const a = process(def.left, ctx, {
        ...params,
        path: [...params.path, "allOf", 0],
    });
    const b = process(def.right, ctx, {
        ...params,
        path: [...params.path, "allOf", 1],
    });
    const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
    const allOf = [
        ...(isSimpleIntersection(a) ? a.allOf : [a]),
        ...(isSimpleIntersection(b) ? b.allOf : [b]),
    ];
    json.allOf = allOf;
};
const recordProcessor = (schema, ctx, _json, params) => {
    const json = _json;
    const def = schema._zod.def;
    json.type = "object";
    // For looseRecord with regex patterns, use patternProperties
    // This correctly represents "only validate keys matching the pattern" semantics
    // and composes well with allOf (intersections)
    const keyType = def.keyType;
    const keyBag = keyType._zod.bag;
    const patterns = keyBag?.patterns;
    if (def.mode === "loose" && patterns && patterns.size > 0) {
        // Use patternProperties for looseRecord with regex patterns
        const valueSchema = process(def.valueType, ctx, {
            ...params,
            path: [...params.path, "patternProperties", "*"],
        });
        json.patternProperties = {};
        for (const pattern of patterns) {
            json.patternProperties[pattern.source] = valueSchema;
        }
    }
    else {
        // Default behavior: use propertyNames + additionalProperties
        if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
            json.propertyNames = process(def.keyType, ctx, {
                ...params,
                path: [...params.path, "propertyNames"],
            });
        }
        json.additionalProperties = process(def.valueType, ctx, {
            ...params,
            path: [...params.path, "additionalProperties"],
        });
    }
    // Add required for keys with discrete values (enum, literal, etc.)
    const keyValues = keyType._zod.values;
    if (keyValues) {
        const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
        if (validKeyValues.length > 0) {
            json.required = validKeyValues;
        }
    }
};
const nullableProcessor = (schema, ctx, json, params) => {
    const def = schema._zod.def;
    const inner = process(def.innerType, ctx, params);
    const seen = ctx.seen.get(schema);
    if (ctx.target === "openapi-3.0") {
        seen.ref = def.innerType;
        json.nullable = true;
    }
    else {
        json.anyOf = [inner, { type: "null" }];
    }
};
const nonoptionalProcessor = (schema, ctx, _json, params) => {
    const def = schema._zod.def;
    process(def.innerType, ctx, params);
    const seen = ctx.seen.get(schema);
    seen.ref = def.innerType;
};
const defaultProcessor = (schema, ctx, json, params) => {
    const def = schema._zod.def;
    process(def.innerType, ctx, params);
    const seen = ctx.seen.get(schema);
    seen.ref = def.innerType;
    json.default = JSON.parse(JSON.stringify(def.defaultValue));
};
const prefaultProcessor = (schema, ctx, json, params) => {
    const def = schema._zod.def;
    process(def.innerType, ctx, params);
    const seen = ctx.seen.get(schema);
    seen.ref = def.innerType;
    if (ctx.io === "input")
        json._prefault = JSON.parse(JSON.stringify(def.defaultValue));
};
const catchProcessor = (schema, ctx, json, params) => {
    const def = schema._zod.def;
    process(def.innerType, ctx, params);
    const seen = ctx.seen.get(schema);
    seen.ref = def.innerType;
    let catchValue;
    try {
        catchValue = def.catchValue(undefined);
    }
    catch {
        throw new Error("Dynamic catch values are not supported in JSON Schema");
    }
    json.default = catchValue;
};
const pipeProcessor = (schema, ctx, _json, params) => {
    const def = schema._zod.def;
    const inIsTransform = def.in._zod.traits.has("$ZodTransform");
    const innerType = ctx.io === "input" ? (inIsTransform ? def.out : def.in) : def.out;
    process(innerType, ctx, params);
    const seen = ctx.seen.get(schema);
    seen.ref = innerType;
};
const readonlyProcessor = (schema, ctx, json, params) => {
    const def = schema._zod.def;
    process(def.innerType, ctx, params);
    const seen = ctx.seen.get(schema);
    seen.ref = def.innerType;
    json.readOnly = true;
};
const optionalProcessor = (schema, ctx, _json, params) => {
    const def = schema._zod.def;
    process(def.innerType, ctx, params);
    const seen = ctx.seen.get(schema);
    seen.ref = def.innerType;
};

const ZodISODateTime = /*@__PURE__*/ $constructor("ZodISODateTime", (inst, def) => {
    $ZodISODateTime.init(inst, def);
    ZodStringFormat.init(inst, def);
});
function datetime(params) {
    return _isoDateTime(ZodISODateTime, params);
}
const ZodISODate = /*@__PURE__*/ $constructor("ZodISODate", (inst, def) => {
    $ZodISODate.init(inst, def);
    ZodStringFormat.init(inst, def);
});
function date(params) {
    return _isoDate(ZodISODate, params);
}
const ZodISOTime = /*@__PURE__*/ $constructor("ZodISOTime", (inst, def) => {
    $ZodISOTime.init(inst, def);
    ZodStringFormat.init(inst, def);
});
function time(params) {
    return _isoTime(ZodISOTime, params);
}
const ZodISODuration = /*@__PURE__*/ $constructor("ZodISODuration", (inst, def) => {
    $ZodISODuration.init(inst, def);
    ZodStringFormat.init(inst, def);
});
function duration(params) {
    return _isoDuration(ZodISODuration, params);
}

const initializer = (inst, issues) => {
    $ZodError.init(inst, issues);
    inst.name = "ZodError";
    Object.defineProperties(inst, {
        format: {
            value: (mapper) => formatError(inst, mapper),
            // enumerable: false,
        },
        flatten: {
            value: (mapper) => flattenError(inst, mapper),
            // enumerable: false,
        },
        addIssue: {
            value: (issue) => {
                inst.issues.push(issue);
                inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
            },
            // enumerable: false,
        },
        addIssues: {
            value: (issues) => {
                inst.issues.push(...issues);
                inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
            },
            // enumerable: false,
        },
        isEmpty: {
            get() {
                return inst.issues.length === 0;
            },
            // enumerable: false,
        },
    });
    // Object.defineProperty(inst, "isEmpty", {
    //   get() {
    //     return inst.issues.length === 0;
    //   },
    // });
};
const ZodRealError = /*@__PURE__*/ $constructor("ZodError", initializer, {
    Parent: Error,
});
// /** @deprecated Use `z.core.$ZodErrorMapCtx` instead. */
// export type ErrorMapCtx = core.$ZodErrorMapCtx;

const parse = /* @__PURE__ */ _parse(ZodRealError);
const parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
const safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
const safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
// Codec functions
const encode = /* @__PURE__ */ _encode(ZodRealError);
const decode = /* @__PURE__ */ _decode(ZodRealError);
const encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
const decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
const safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
const safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
const safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
const safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// Lazy-bind builder methods.
//
// Builder methods (`.optional`, `.array`, `.refine`, ...) live as
// non-enumerable getters on each concrete schema constructor's
// prototype. On first access from an instance the getter allocates
// `fn.bind(this)` and caches it as an own property on that instance,
// so detached usage (`const m = schema.optional; m()`) still works
// and the per-instance allocation only happens for methods actually
// touched.
//
// One install per (prototype, group), memoized by `_installedGroups`.
const _installedGroups = /* @__PURE__ */ new WeakMap();
function _installLazyMethods(inst, group, methods) {
    const proto = Object.getPrototypeOf(inst);
    let installed = _installedGroups.get(proto);
    if (!installed) {
        installed = new Set();
        _installedGroups.set(proto, installed);
    }
    if (installed.has(group))
        return;
    installed.add(group);
    for (const key in methods) {
        const fn = methods[key];
        Object.defineProperty(proto, key, {
            configurable: true,
            enumerable: false,
            get() {
                const bound = fn.bind(this);
                Object.defineProperty(this, key, {
                    configurable: true,
                    writable: true,
                    enumerable: true,
                    value: bound,
                });
                return bound;
            },
            set(v) {
                Object.defineProperty(this, key, {
                    configurable: true,
                    writable: true,
                    enumerable: true,
                    value: v,
                });
            },
        });
    }
}
const ZodType = /*@__PURE__*/ $constructor("ZodType", (inst, def) => {
    $ZodType.init(inst, def);
    Object.assign(inst["~standard"], {
        jsonSchema: {
            input: createStandardJSONSchemaMethod(inst, "input"),
            output: createStandardJSONSchemaMethod(inst, "output"),
        },
    });
    inst.toJSONSchema = createToJSONSchemaMethod(inst, {});
    inst.def = def;
    inst.type = def.type;
    Object.defineProperty(inst, "_def", { value: def });
    // Parse-family is intentionally kept as per-instance closures: these are
    // the hot path AND the most-detached methods (`arr.map(schema.parse)`,
    // `const { parse } = schema`, etc.). Eager closures here mean callers pay
    // ~12 closure allocations per schema but get monomorphic call sites and
    // detached usage that "just works".
    inst.parse = (data, params) => parse(inst, data, params, { callee: inst.parse });
    inst.safeParse = (data, params) => safeParse(inst, data, params);
    inst.parseAsync = async (data, params) => parseAsync(inst, data, params, { callee: inst.parseAsync });
    inst.safeParseAsync = async (data, params) => safeParseAsync(inst, data, params);
    inst.spa = inst.safeParseAsync;
    inst.encode = (data, params) => encode(inst, data, params);
    inst.decode = (data, params) => decode(inst, data, params);
    inst.encodeAsync = async (data, params) => encodeAsync(inst, data, params);
    inst.decodeAsync = async (data, params) => decodeAsync(inst, data, params);
    inst.safeEncode = (data, params) => safeEncode(inst, data, params);
    inst.safeDecode = (data, params) => safeDecode(inst, data, params);
    inst.safeEncodeAsync = async (data, params) => safeEncodeAsync(inst, data, params);
    inst.safeDecodeAsync = async (data, params) => safeDecodeAsync(inst, data, params);
    // All builder methods are placed on the internal prototype as lazy-bind
    // getters. On first access per-instance, a bound thunk is allocated and
    // cached as an own property; subsequent accesses skip the getter. This
    // means: no per-instance allocation for unused methods, full
    // detachability preserved (`const m = schema.optional; m()` works), and
    // shared underlying function references across all instances.
    _installLazyMethods(inst, "ZodType", {
        check(...chks) {
            const def = this.def;
            return this.clone(mergeDefs(def, {
                checks: [
                    ...(def.checks ?? []),
                    ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch),
                ],
            }), { parent: true });
        },
        with(...chks) {
            return this.check(...chks);
        },
        clone(def, params) {
            return clone(this, def, params);
        },
        brand() {
            return this;
        },
        register(reg, meta) {
            reg.add(this, meta);
            return this;
        },
        refine(check, params) {
            return this.check(refine(check, params));
        },
        superRefine(refinement, params) {
            return this.check(superRefine(refinement, params));
        },
        overwrite(fn) {
            return this.check(_overwrite(fn));
        },
        optional() {
            return optional(this);
        },
        exactOptional() {
            return exactOptional(this);
        },
        nullable() {
            return nullable(this);
        },
        nullish() {
            return optional(nullable(this));
        },
        nonoptional(params) {
            return nonoptional(this, params);
        },
        array() {
            return array(this);
        },
        or(arg) {
            return union([this, arg]);
        },
        and(arg) {
            return intersection(this, arg);
        },
        transform(tx) {
            return pipe(this, transform(tx));
        },
        default(d) {
            return _default(this, d);
        },
        prefault(d) {
            return prefault(this, d);
        },
        catch(params) {
            return _catch(this, params);
        },
        pipe(target) {
            return pipe(this, target);
        },
        readonly() {
            return readonly(this);
        },
        describe(description) {
            const cl = this.clone();
            globalRegistry.add(cl, { description });
            return cl;
        },
        meta(...args) {
            // overloaded: meta() returns the registered metadata, meta(data)
            // returns a clone with `data` registered. The mapped type picks
            // up the second overload, so we accept variadic any-args and
            // return `any` to satisfy both at runtime.
            if (args.length === 0)
                return globalRegistry.get(this);
            const cl = this.clone();
            globalRegistry.add(cl, args[0]);
            return cl;
        },
        isOptional() {
            return this.safeParse(undefined).success;
        },
        isNullable() {
            return this.safeParse(null).success;
        },
        apply(fn) {
            return fn(this);
        },
    });
    Object.defineProperty(inst, "description", {
        get() {
            return globalRegistry.get(inst)?.description;
        },
        configurable: true,
    });
    return inst;
});
/** @internal */
const _ZodString = /*@__PURE__*/ $constructor("_ZodString", (inst, def) => {
    $ZodString.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json);
    const bag = inst._zod.bag;
    inst.format = bag.format ?? null;
    inst.minLength = bag.minimum ?? null;
    inst.maxLength = bag.maximum ?? null;
    _installLazyMethods(inst, "_ZodString", {
        regex(...args) {
            return this.check(_regex(...args));
        },
        includes(...args) {
            return this.check(_includes(...args));
        },
        startsWith(...args) {
            return this.check(_startsWith(...args));
        },
        endsWith(...args) {
            return this.check(_endsWith(...args));
        },
        min(...args) {
            return this.check(_minLength(...args));
        },
        max(...args) {
            return this.check(_maxLength(...args));
        },
        length(...args) {
            return this.check(_length(...args));
        },
        nonempty(...args) {
            return this.check(_minLength(1, ...args));
        },
        lowercase(params) {
            return this.check(_lowercase(params));
        },
        uppercase(params) {
            return this.check(_uppercase(params));
        },
        trim() {
            return this.check(_trim());
        },
        normalize(...args) {
            return this.check(_normalize(...args));
        },
        toLowerCase() {
            return this.check(_toLowerCase());
        },
        toUpperCase() {
            return this.check(_toUpperCase());
        },
        slugify() {
            return this.check(_slugify());
        },
    });
});
const ZodString = /*@__PURE__*/ $constructor("ZodString", (inst, def) => {
    $ZodString.init(inst, def);
    _ZodString.init(inst, def);
    inst.email = (params) => inst.check(_email(ZodEmail, params));
    inst.url = (params) => inst.check(_url(ZodURL, params));
    inst.jwt = (params) => inst.check(_jwt(ZodJWT, params));
    inst.emoji = (params) => inst.check(_emoji(ZodEmoji, params));
    inst.guid = (params) => inst.check(_guid(ZodGUID, params));
    inst.uuid = (params) => inst.check(_uuid(ZodUUID, params));
    inst.uuidv4 = (params) => inst.check(_uuidv4(ZodUUID, params));
    inst.uuidv6 = (params) => inst.check(_uuidv6(ZodUUID, params));
    inst.uuidv7 = (params) => inst.check(_uuidv7(ZodUUID, params));
    inst.nanoid = (params) => inst.check(_nanoid(ZodNanoID, params));
    inst.guid = (params) => inst.check(_guid(ZodGUID, params));
    inst.cuid = (params) => inst.check(_cuid(ZodCUID, params));
    inst.cuid2 = (params) => inst.check(_cuid2(ZodCUID2, params));
    inst.ulid = (params) => inst.check(_ulid(ZodULID, params));
    inst.base64 = (params) => inst.check(_base64(ZodBase64, params));
    inst.base64url = (params) => inst.check(_base64url(ZodBase64URL, params));
    inst.xid = (params) => inst.check(_xid(ZodXID, params));
    inst.ksuid = (params) => inst.check(_ksuid(ZodKSUID, params));
    inst.ipv4 = (params) => inst.check(_ipv4(ZodIPv4, params));
    inst.ipv6 = (params) => inst.check(_ipv6(ZodIPv6, params));
    inst.cidrv4 = (params) => inst.check(_cidrv4(ZodCIDRv4, params));
    inst.cidrv6 = (params) => inst.check(_cidrv6(ZodCIDRv6, params));
    inst.e164 = (params) => inst.check(_e164(ZodE164, params));
    // iso
    inst.datetime = (params) => inst.check(datetime(params));
    inst.date = (params) => inst.check(date(params));
    inst.time = (params) => inst.check(time(params));
    inst.duration = (params) => inst.check(duration(params));
});
function string(params) {
    return _string(ZodString, params);
}
const ZodStringFormat = /*@__PURE__*/ $constructor("ZodStringFormat", (inst, def) => {
    $ZodStringFormat.init(inst, def);
    _ZodString.init(inst, def);
});
const ZodEmail = /*@__PURE__*/ $constructor("ZodEmail", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodEmail.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodGUID = /*@__PURE__*/ $constructor("ZodGUID", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodGUID.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodUUID = /*@__PURE__*/ $constructor("ZodUUID", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodUUID.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodURL = /*@__PURE__*/ $constructor("ZodURL", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodURL.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodEmoji = /*@__PURE__*/ $constructor("ZodEmoji", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodEmoji.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodNanoID = /*@__PURE__*/ $constructor("ZodNanoID", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodNanoID.init(inst, def);
    ZodStringFormat.init(inst, def);
});
/**
 * @deprecated CUID v1 is deprecated by its authors due to information leakage
 * (timestamps embedded in the id). Use {@link ZodCUID2} instead.
 * See https://github.com/paralleldrive/cuid.
 */
const ZodCUID = /*@__PURE__*/ $constructor("ZodCUID", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodCUID.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodCUID2 = /*@__PURE__*/ $constructor("ZodCUID2", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodCUID2.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodULID = /*@__PURE__*/ $constructor("ZodULID", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodULID.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodXID = /*@__PURE__*/ $constructor("ZodXID", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodXID.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodKSUID = /*@__PURE__*/ $constructor("ZodKSUID", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodKSUID.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodIPv4 = /*@__PURE__*/ $constructor("ZodIPv4", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodIPv4.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodIPv6 = /*@__PURE__*/ $constructor("ZodIPv6", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodIPv6.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodCIDRv4 = /*@__PURE__*/ $constructor("ZodCIDRv4", (inst, def) => {
    $ZodCIDRv4.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodCIDRv6 = /*@__PURE__*/ $constructor("ZodCIDRv6", (inst, def) => {
    $ZodCIDRv6.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodBase64 = /*@__PURE__*/ $constructor("ZodBase64", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodBase64.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodBase64URL = /*@__PURE__*/ $constructor("ZodBase64URL", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodBase64URL.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodE164 = /*@__PURE__*/ $constructor("ZodE164", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodE164.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodJWT = /*@__PURE__*/ $constructor("ZodJWT", (inst, def) => {
    // ZodStringFormat.init(inst, def);
    $ZodJWT.init(inst, def);
    ZodStringFormat.init(inst, def);
});
const ZodNumber = /*@__PURE__*/ $constructor("ZodNumber", (inst, def) => {
    $ZodNumber.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json);
    _installLazyMethods(inst, "ZodNumber", {
        gt(value, params) {
            return this.check(_gt(value, params));
        },
        gte(value, params) {
            return this.check(_gte(value, params));
        },
        min(value, params) {
            return this.check(_gte(value, params));
        },
        lt(value, params) {
            return this.check(_lt(value, params));
        },
        lte(value, params) {
            return this.check(_lte(value, params));
        },
        max(value, params) {
            return this.check(_lte(value, params));
        },
        int(params) {
            return this.check(int(params));
        },
        safe(params) {
            return this.check(int(params));
        },
        positive(params) {
            return this.check(_gt(0, params));
        },
        nonnegative(params) {
            return this.check(_gte(0, params));
        },
        negative(params) {
            return this.check(_lt(0, params));
        },
        nonpositive(params) {
            return this.check(_lte(0, params));
        },
        multipleOf(value, params) {
            return this.check(_multipleOf(value, params));
        },
        step(value, params) {
            return this.check(_multipleOf(value, params));
        },
        finite() {
            return this;
        },
    });
    const bag = inst._zod.bag;
    inst.minValue =
        Math.max(bag.minimum ?? Number.NEGATIVE_INFINITY, bag.exclusiveMinimum ?? Number.NEGATIVE_INFINITY) ?? null;
    inst.maxValue =
        Math.min(bag.maximum ?? Number.POSITIVE_INFINITY, bag.exclusiveMaximum ?? Number.POSITIVE_INFINITY) ?? null;
    inst.isInt = (bag.format ?? "").includes("int") || Number.isSafeInteger(bag.multipleOf ?? 0.5);
    inst.isFinite = true;
    inst.format = bag.format ?? null;
});
function number(params) {
    return _number(ZodNumber, params);
}
const ZodNumberFormat = /*@__PURE__*/ $constructor("ZodNumberFormat", (inst, def) => {
    $ZodNumberFormat.init(inst, def);
    ZodNumber.init(inst, def);
});
function int(params) {
    return _int(ZodNumberFormat, params);
}
const ZodBoolean = /*@__PURE__*/ $constructor("ZodBoolean", (inst, def) => {
    $ZodBoolean.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json);
});
function boolean(params) {
    return _boolean(ZodBoolean, params);
}
const ZodUnknown = /*@__PURE__*/ $constructor("ZodUnknown", (inst, def) => {
    $ZodUnknown.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor();
});
function unknown() {
    return _unknown(ZodUnknown);
}
const ZodNever = /*@__PURE__*/ $constructor("ZodNever", (inst, def) => {
    $ZodNever.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json);
});
function never(params) {
    return _never(ZodNever, params);
}
const ZodArray = /*@__PURE__*/ $constructor("ZodArray", (inst, def) => {
    $ZodArray.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
    inst.element = def.element;
    _installLazyMethods(inst, "ZodArray", {
        min(n, params) {
            return this.check(_minLength(n, params));
        },
        nonempty(params) {
            return this.check(_minLength(1, params));
        },
        max(n, params) {
            return this.check(_maxLength(n, params));
        },
        length(n, params) {
            return this.check(_length(n, params));
        },
        unwrap() {
            return this.element;
        },
    });
});
function array(element, params) {
    return _array(ZodArray, element, params);
}
const ZodObject = /*@__PURE__*/ $constructor("ZodObject", (inst, def) => {
    $ZodObjectJIT.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
    defineLazy(inst, "shape", () => {
        return def.shape;
    });
    _installLazyMethods(inst, "ZodObject", {
        keyof() {
            return _enum(Object.keys(this._zod.def.shape));
        },
        catchall(catchall) {
            return this.clone({ ...this._zod.def, catchall: catchall });
        },
        passthrough() {
            return this.clone({ ...this._zod.def, catchall: unknown() });
        },
        loose() {
            return this.clone({ ...this._zod.def, catchall: unknown() });
        },
        strict() {
            return this.clone({ ...this._zod.def, catchall: never() });
        },
        strip() {
            return this.clone({ ...this._zod.def, catchall: undefined });
        },
        extend(incoming) {
            return extend(this, incoming);
        },
        safeExtend(incoming) {
            return safeExtend(this, incoming);
        },
        merge(other) {
            return merge(this, other);
        },
        pick(mask) {
            return pick(this, mask);
        },
        omit(mask) {
            return omit(this, mask);
        },
        partial(...args) {
            return partial(ZodOptional, this, args[0]);
        },
        required(...args) {
            return required(ZodNonOptional, this, args[0]);
        },
    });
});
function object(shape, params) {
    const def = {
        type: "object",
        shape: shape ?? {},
        ...normalizeParams(params),
    };
    return new ZodObject(def);
}
const ZodUnion = /*@__PURE__*/ $constructor("ZodUnion", (inst, def) => {
    $ZodUnion.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
    inst.options = def.options;
});
function union(options, params) {
    return new ZodUnion({
        type: "union",
        options: options,
        ...normalizeParams(params),
    });
}
const ZodIntersection = /*@__PURE__*/ $constructor("ZodIntersection", (inst, def) => {
    $ZodIntersection.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
    return new ZodIntersection({
        type: "intersection",
        left: left,
        right: right,
    });
}
const ZodRecord = /*@__PURE__*/ $constructor("ZodRecord", (inst, def) => {
    $ZodRecord.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
    inst.keyType = def.keyType;
    inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
    // v3-compat: z.record(valueType, params?) — defaults keyType to z.string()
    if (!valueType || !valueType._zod) {
        return new ZodRecord({
            type: "record",
            keyType: string(),
            valueType: keyType,
            ...normalizeParams(valueType),
        });
    }
    return new ZodRecord({
        type: "record",
        keyType,
        valueType: valueType,
        ...normalizeParams(params),
    });
}
const ZodEnum = /*@__PURE__*/ $constructor("ZodEnum", (inst, def) => {
    $ZodEnum.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json);
    inst.enum = def.entries;
    inst.options = Object.values(def.entries);
    const keys = new Set(Object.keys(def.entries));
    inst.extract = (values, params) => {
        const newEntries = {};
        for (const value of values) {
            if (keys.has(value)) {
                newEntries[value] = def.entries[value];
            }
            else
                throw new Error(`Key ${value} not found in enum`);
        }
        return new ZodEnum({
            ...def,
            checks: [],
            ...normalizeParams(params),
            entries: newEntries,
        });
    };
    inst.exclude = (values, params) => {
        const newEntries = { ...def.entries };
        for (const value of values) {
            if (keys.has(value)) {
                delete newEntries[value];
            }
            else
                throw new Error(`Key ${value} not found in enum`);
        }
        return new ZodEnum({
            ...def,
            checks: [],
            ...normalizeParams(params),
            entries: newEntries,
        });
    };
});
function _enum(values, params) {
    const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
    return new ZodEnum({
        type: "enum",
        entries,
        ...normalizeParams(params),
    });
}
const ZodTransform = /*@__PURE__*/ $constructor("ZodTransform", (inst, def) => {
    $ZodTransform.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx);
    inst._zod.parse = (payload, _ctx) => {
        if (_ctx.direction === "backward") {
            throw new $ZodEncodeError(inst.constructor.name);
        }
        payload.addIssue = (issue$1) => {
            if (typeof issue$1 === "string") {
                payload.issues.push(issue(issue$1, payload.value, def));
            }
            else {
                // for Zod 3 backwards compatibility
                const _issue = issue$1;
                if (_issue.fatal)
                    _issue.continue = false;
                _issue.code ?? (_issue.code = "custom");
                _issue.input ?? (_issue.input = payload.value);
                _issue.inst ?? (_issue.inst = inst);
                // _issue.continue ??= true;
                payload.issues.push(issue(_issue));
            }
        };
        const output = def.transform(payload.value, payload);
        if (output instanceof Promise) {
            return output.then((output) => {
                payload.value = output;
                payload.fallback = true;
                return payload;
            });
        }
        payload.value = output;
        payload.fallback = true;
        return payload;
    };
});
function transform(fn) {
    return new ZodTransform({
        type: "transform",
        transform: fn,
    });
}
const ZodOptional = /*@__PURE__*/ $constructor("ZodOptional", (inst, def) => {
    $ZodOptional.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
    return new ZodOptional({
        type: "optional",
        innerType: innerType,
    });
}
const ZodExactOptional = /*@__PURE__*/ $constructor("ZodExactOptional", (inst, def) => {
    $ZodExactOptional.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
    return new ZodExactOptional({
        type: "optional",
        innerType: innerType,
    });
}
const ZodNullable = /*@__PURE__*/ $constructor("ZodNullable", (inst, def) => {
    $ZodNullable.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
    return new ZodNullable({
        type: "nullable",
        innerType: innerType,
    });
}
const ZodDefault = /*@__PURE__*/ $constructor("ZodDefault", (inst, def) => {
    $ZodDefault.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
    inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
    return new ZodDefault({
        type: "default",
        innerType: innerType,
        get defaultValue() {
            return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
        },
    });
}
const ZodPrefault = /*@__PURE__*/ $constructor("ZodPrefault", (inst, def) => {
    $ZodPrefault.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
    return new ZodPrefault({
        type: "prefault",
        innerType: innerType,
        get defaultValue() {
            return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
        },
    });
}
const ZodNonOptional = /*@__PURE__*/ $constructor("ZodNonOptional", (inst, def) => {
    $ZodNonOptional.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
    return new ZodNonOptional({
        type: "nonoptional",
        innerType: innerType,
        ...normalizeParams(params),
    });
}
const ZodCatch = /*@__PURE__*/ $constructor("ZodCatch", (inst, def) => {
    $ZodCatch.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
    inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
    return new ZodCatch({
        type: "catch",
        innerType: innerType,
        catchValue: (typeof catchValue === "function" ? catchValue : () => catchValue),
    });
}
const ZodPipe = /*@__PURE__*/ $constructor("ZodPipe", (inst, def) => {
    $ZodPipe.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
    inst.in = def.in;
    inst.out = def.out;
});
function pipe(in_, out) {
    return new ZodPipe({
        type: "pipe",
        in: in_,
        out: out,
        // ...util.normalizeParams(params),
    });
}
const ZodReadonly = /*@__PURE__*/ $constructor("ZodReadonly", (inst, def) => {
    $ZodReadonly.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
    return new ZodReadonly({
        type: "readonly",
        innerType: innerType,
    });
}
const ZodCustom = /*@__PURE__*/ $constructor("ZodCustom", (inst, def) => {
    $ZodCustom.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx);
});
function refine(fn, _params = {}) {
    return _refine(ZodCustom, fn, _params);
}
// superRefine
function superRefine(fn, params) {
    return _superRefine(fn, params);
}

const TeacherSchema = object({
  id: string(),
  name: string().optional(),
  telegramChatId: string().optional(),
  unavailableDates: array(string()).optional()
});
const SubjectSchema = object({
  id: string(),
  name: string().optional(),
  color: string().optional(),
  difficulty: number().optional(),
  requiredRoomType: string().optional()
});
const ClassSchema = object({
  id: string(),
  name: string().optional(),
  shift: string().optional(),
  studentsCount: number().optional()
});
const RoomSchema = object({
  id: string(),
  name: string().optional(),
  capacity: number().optional(),
  type: string().optional()
});
const ScheduleItemSchema = object({
  id: string(),
  classId: string().optional(),
  subjectId: string().optional(),
  teacherId: string().optional(),
  roomId: string().optional(),
  day: string().optional(),
  period: number().optional(),
  shift: string().optional()
});
const SubstitutionSchema = object({
  id: string(),
  scheduleItemId: string().optional(),
  originalTeacherId: string().optional(),
  replacementTeacherId: string().optional(),
  date: string().optional(),
  isMerger: boolean().optional(),
  type: _enum(["teacher", "room", "cancel", "merge"]).optional(),
  originalRoomId: string().optional(),
  replacementRoomId: string().optional(),
  roomChangeReason: string().optional(),
  roomChangeScope: _enum(["lesson", "day", "quarantine"]).optional(),
  roomChangeSource: _enum(["auto", "manual"]).optional(),
  roomConflict: boolean().optional(),
  comment: string().optional()
});
const BellSchema = object({
  shift: string(),
  period: number(),
  start: string(),
  end: string(),
  day: string()
});
const SettingsSchema = record(string(), unknown()).optional();
const AppDataImportSchema = object({
  teachers: array(TeacherSchema).optional(),
  subjects: array(SubjectSchema).optional(),
  classes: array(ClassSchema).optional(),
  rooms: array(RoomSchema).optional(),
  schedule: array(ScheduleItemSchema).optional(),
  schedule2: array(ScheduleItemSchema).optional(),
  substitutions: array(SubstitutionSchema).optional(),
  bellSchedule: array(BellSchema).optional(),
  settings: SettingsSchema,
  dutyZones: array(record(string(), unknown())).optional(),
  dutySchedule: array(record(string(), unknown())).optional(),
  nutritionRecords: array(record(string(), unknown())).optional(),
  absenteeismRecords: array(record(string(), unknown())).optional()
});

const EDIT_PERMISSIONS = [
  { id: "edit_schedule", label: "Редактировать расписание", hint: "Оба полугодия. Учителю правку ещё может включить настройка учреждения." },
  { id: "edit_nutrition", label: "Редактировать питание", hint: "Без галочки раздел только для просмотра." },
  { id: "edit_directory", label: "Редактировать справочники", hint: "Без галочки справочники только для просмотра." },
  { id: "edit_calendar", label: "Редактировать календарь", hint: "Без галочки календарь только для просмотра." },
  { id: "edit_planner", label: "Редактировать планер", hint: "Без галочки планер только для просмотра." }
];
const ALL_PAGES = [
  { id: "dashboard", label: "Рабочий стол" },
  { id: "schedule", label: "Расписание · 1 полугодие" },
  { id: "schedule2", label: "Расписание · 2 полугодие" },
  { id: "substitutions", label: "Замены" },
  { id: "duty", label: "Дежурство" },
  { id: "nutrition", label: "Питание" },
  { id: "absenteeism", label: "Пропуски" },
  { id: "bells", label: "Звонки" },
  { id: "directory", label: "Справочники" },
  { id: "admin", label: "Администрация" },
  { id: "calendar", label: "Календарь" },
  { id: "planner", label: "Планер" },
  { id: "reports", label: "Отчёты" },
  { id: "export", label: "Экспорт" },
  { id: "archive", label: "Архив" },
  { id: "settings", label: "Настройки" }
];
const formatDate = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString("ru-RU");
};
const UsersManagement = () => {
  const { user: currentUser, profile: currentProfile, organizationId, organizations, isSuperAdmin, refreshProfile } = useAuth();
  const { teachers } = useStaticData();
  const { addToast } = useToast();
  const [users, setUsers] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [editingUser, setEditingUser] = reactExports.useState(null);
  const emptyForm = reactExports.useMemo(
    () => ({
      email: "",
      password: "",
      displayName: "",
      firstName: "",
      role: "teacher",
      teacherId: "",
      organizationId: organizationId || "",
      permissions: [],
      allowedPages: []
    }),
    [organizationId]
  );
  const [form, setForm] = reactExports.useState(emptyForm);
  const [selectedUserIds, setSelectedUserIds] = reactExports.useState(/* @__PURE__ */ new Set());
  const [filterOrganizationId, setFilterOrganizationId] = reactExports.useState("");
  const loadUsers = reactExports.useCallback(async () => {
    try {
      setLoading(true);
      const orgFilter = isSuperAdmin ? filterOrganizationId || null : organizationId;
      const list = await supabaseUsersService.getAll(orgFilter);
      setUsers(list.sort((a, b) => a.displayName.localeCompare(b.displayName)));
      setSelectedUserIds(/* @__PURE__ */ new Set());
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось загрузить пользователей" });
    } finally {
      setLoading(false);
    }
  }, [organizationId, filterOrganizationId, isSuperAdmin, addToast]);
  reactExports.useEffect(() => {
    loadUsers();
  }, [loadUsers]);
  const applyRoleDefaults = (role) => {
    const defaults = getRoleDefaults(role);
    setForm((prev) => ({
      ...prev,
      permissions: [...defaults.defaultPermissions],
      allowedPages: [...defaults.defaultPages]
    }));
  };
  const openCreate = () => {
    setEditingUser(null);
    const defaults = getRoleDefaults("teacher");
    setForm({
      ...emptyForm,
      role: "teacher",
      organizationId: organizationId || "",
      permissions: [...defaults.defaultPermissions],
      allowedPages: [...defaults.defaultPages]
    });
    setIsModalOpen(true);
  };
  const openEdit = (u) => {
    setEditingUser(u);
    setForm({
      email: u.email,
      password: "",
      displayName: u.displayName,
      firstName: u.firstName || "",
      role: u.role,
      teacherId: u.teacherId || "",
      organizationId: u.organizationId || organizationId || "",
      permissions: u.permissions,
      allowedPages: u.allowedPages
    });
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setForm(emptyForm);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!isSuperAdmin && form.role === "superadmin") {
        addToast({ type: "warning", title: "Недостаточно прав", message: "Роль суперадминистратора назначает только суперадминистратор" });
        return;
      }
      if (editingUser) {
        await supabaseUsersService.update(editingUser.id, {
          displayName: form.displayName,
          firstName: form.firstName,
          role: form.role,
          teacherId: form.teacherId || null,
          organizationId: form.organizationId || null,
          permissions: form.permissions,
          allowedPages: form.allowedPages,
          password: form.password || void 0
        });
        auditLog.log(
          currentUser?.email || "unknown",
          currentProfile?.role || "unknown",
          "update",
          "user",
          form.displayName || editingUser.email,
          `Обновлён пользователь ${editingUser.email} (роль: ${form.role})`,
          form.organizationId || organizationId
        );
        if (editingUser.id === currentUser?.id) {
          await refreshProfile();
        }
        addToast({
          type: "success",
          title: "Сохранено",
          message: editingUser.id === currentUser?.id ? "Ваши разделы и права обновлены. Меню применится сразу." : "Права пользователя обновлены"
        });
      } else {
        if (!form.password || form.password.length < 6) {
          addToast({ type: "warning", title: "Пароль слишком короткий", message: "Минимум 6 символов" });
          return;
        }
        await supabaseUsersService.create({
          email: form.email,
          password: form.password,
          displayName: form.displayName,
          firstName: form.firstName,
          role: form.role,
          teacherId: form.teacherId || null,
          permissions: form.permissions,
          allowedPages: form.allowedPages,
          organizationId: form.organizationId || organizationId,
          createdBy: currentUser?.id
        });
        auditLog.log(
          currentUser?.email || "unknown",
          currentProfile?.role || "unknown",
          "create",
          "user",
          form.displayName || form.email,
          `Создан пользователь ${form.email} (роль: ${form.role})`,
          form.organizationId || organizationId
        );
        addToast({ type: "success", title: "Пользователь создан" });
      }
      closeModal();
      await loadUsers();
    } catch (err) {
      logger.error(err);
      addToast({ type: "danger", title: "Ошибка", message: `Не удалось сохранить: ${err}` });
    }
  };
  const toggleActive = async (u) => {
    if (u.id === currentUser?.id) {
      addToast({ type: "warning", title: "Нельзя заблокировать себя" });
      return;
    }
    try {
      await supabaseUsersService.setActive(u.id, !u.isActive);
      auditLog.log(
        currentUser?.email || "unknown",
        currentProfile?.role || "unknown",
        "update",
        "user",
        u.displayName || u.email,
        `Пользователь ${u.email} ${u.isActive ? "заблокирован" : "активирован"}`,
        u.organizationId || organizationId
      );
      await loadUsers();
      addToast({
        type: "success",
        title: u.isActive ? "Пользователь заблокирован" : "Пользователь активирован"
      });
    } catch (err) {
      logger.error(err);
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось изменить статус" });
    }
  };
  const handleDelete = async (u) => {
    if (u.id === currentUser?.id) {
      addToast({ type: "warning", title: "Нельзя удалить себя" });
      return;
    }
    if (!window.confirm(`Удалить пользователя ${u.displayName}?`)) return;
    try {
      await supabaseUsersService.delete(u.id);
      auditLog.log(
        currentUser?.email || "unknown",
        currentProfile?.role || "unknown",
        "delete",
        "user",
        u.displayName || u.email,
        `Удалён пользователь ${u.email}`,
        u.organizationId || organizationId
      );
      await loadUsers();
      addToast({ type: "success", title: "Пользователь удалён" });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось удалить пользователя" });
    }
  };
  const togglePermission = (permission) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permission) ? prev.permissions.filter((p) => p !== permission) : [...prev.permissions, permission]
    }));
  };
  const togglePage = (pageId) => {
    setForm((prev) => ({
      ...prev,
      allowedPages: prev.allowedPages.includes(pageId) ? prev.allowedPages.filter((p) => p !== pageId) : [...prev.allowedPages, pageId]
    }));
  };
  const toggleSelectUser = (id) => {
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const selectAll = () => {
    if (selectedUserIds.size === users.length) {
      setSelectedUserIds(/* @__PURE__ */ new Set());
    } else {
      setSelectedUserIds(new Set(users.map((u) => u.id)));
    }
  };
  const bulkDeactivate = async () => {
    if (!window.confirm(`Заблокировать ${selectedUserIds.size} пользователей?`)) return;
    try {
      const promises = Array.from(selectedUserIds).map((id) => supabaseUsersService.setActive(id, false));
      await Promise.all(promises);
      await loadUsers();
      addToast({ type: "success", title: "Готово", message: `${selectedUserIds.size} пользователей заблокировано` });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось выполнить массовое действие" });
    }
  };
  const bulkActivate = async () => {
    if (!window.confirm(`Активировать ${selectedUserIds.size} пользователей?`)) return;
    try {
      const promises = Array.from(selectedUserIds).map((id) => supabaseUsersService.setActive(id, true));
      await Promise.all(promises);
      await loadUsers();
      addToast({ type: "success", title: "Готово", message: `${selectedUserIds.size} пользователей активировано` });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось выполнить массовое действие" });
    }
  };
  const bulkDelete = async () => {
    if (!window.confirm(`Удалить ${selectedUserIds.size} пользователей? Это необратимо.`)) return;
    try {
      const promises = Array.from(selectedUserIds).map((id) => supabaseUsersService.delete(id));
      await Promise.all(promises);
      await loadUsers();
      addToast({ type: "success", title: "Готово", message: `${selectedUserIds.size} пользователей удалено` });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось выполнить массовое действие" });
    }
  };
  if (currentProfile?.role !== "admin" && !isSuperAdmin) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center justify-center py-12 text-slate-500", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Shield", size: 48, className: "mb-4" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-lg font-medium", children: "Доступ запрещён" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", children: "Только администратор может управлять пользователями" })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold text-slate-800 dark:text-white", children: "Пользователи" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-500 dark:text-slate-400", children: "Создавайте учётные записи, настраивайте роли, права и доступные разделы" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: openCreate,
          className: "inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Plus", size: 18 }),
            "Добавить пользователя"
          ]
        }
      )
    ] }),
    isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: "Организация:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: filterOrganizationId,
          onChange: (e) => setFilterOrganizationId(e.target.value),
          className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-sm focus:ring-2 focus:ring-indigo-500 outline-none",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Все организации" }),
            organizations.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: o.id, children: o.name }, o.id))
          ]
        }
      )
    ] }),
    loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center py-12 text-slate-500", children: "Загрузка..." }) : users.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-12 bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Users", size: 48, className: "mx-auto mb-3 text-slate-300" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500", children: "Пользователей пока нет" })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
      selectedUserIds.size > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-medium text-amber-800 dark:text-amber-300", children: [
          "Выбрано: ",
          selectedUserIds.size
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: bulkActivate,
            className: "px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors",
            children: "Активировать"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: bulkDeactivate,
            className: "px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors",
            children: "Заблокировать"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: bulkDelete,
            className: "px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 bg-white dark:bg-slate-800 border border-red-300 dark:border-red-700 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors",
            children: "Удалить"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => setSelectedUserIds(/* @__PURE__ */ new Set()),
            className: "px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors",
            children: "Снять выбор"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-left text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 w-10", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              checked: selectedUserIds.size === users.length && users.length > 0,
              onChange: selectAll,
              className: "rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Пользователь" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Роль" }),
          isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Организация" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Разрешения" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Разделы" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Статус" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Последний вход" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold text-right", children: "Действия" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: users.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: `hover:bg-slate-50 dark:hover:bg-slate-700/50 ${selectedUserIds.has(u.id) ? "bg-indigo-50/50 dark:bg-indigo-900/10" : ""}`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              checked: selectedUserIds.has(u.id),
              onChange: () => toggleSelectUser(u.id),
              className: "rounded border-slate-300 text-indigo-600 focus:ring-indigo-500",
              disabled: u.id === currentUser?.id
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-medium text-slate-800 dark:text-slate-100", children: u.displayName }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500", children: u.email }),
            u.teacherId && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[10px] text-indigo-500 mt-0.5", children: [
              "Учитель: ",
              teachers.find((t) => t.id === u.teacherId)?.name || u.teacherId
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300", children: ROLE_DEFINITIONS.find((r) => r.id === u.role)?.name || u.role }) }),
          isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs text-slate-500", children: organizations.find((o) => o.id === u.organizationId)?.name || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-500", children: [
            u.permissions.length,
            " прав"
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-500", children: [
            u.allowedPages.length,
            " разделов"
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: () => toggleActive(u),
              className: `inline-flex items-center gap-1.5 text-xs font-medium ${u.isActive ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `w-2 h-2 rounded-full ${u.isActive ? "bg-emerald-500" : "bg-slate-300"}`
                  }
                ),
                u.isActive ? "Активен" : "Заблокирован"
              ]
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs text-slate-500", children: formatDate(u.lastLoginAt) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => toggleActive(u),
                className: `p-1.5 rounded-lg transition-colors ${u.isActive ? "text-amber-500 hover:text-amber-600 hover:bg-amber-50" : "text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50"}`,
                title: u.isActive ? "Заблокировать" : "Активировать",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: u.isActive ? "Lock" : "Unlock", size: 16 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => openEdit(u),
                className: "p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors",
                title: "Редактировать",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit2", size: 16 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => handleDelete(u),
                className: "p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors",
                title: "Удалить",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 16 })
              }
            )
          ] }) })
        ] }, u.id)) })
      ] }) }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { isOpen: isModalOpen, onClose: closeModal, title: editingUser ? "Редактировать пользователя" : "Новый пользователь", maxWidth: "max-w-3xl", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "form",
      {
        onSubmit: handleSubmit,
        className: "space-y-6",
        autoComplete: "off",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute w-0 h-0 overflow-hidden opacity-0 pointer-events-none", "aria-hidden": "true", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "text", name: "username", tabIndex: -1, autoComplete: "username", defaultValue: "" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "password", name: "password", tabIndex: -1, autoComplete: "current-password", defaultValue: "" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "ФИО / Имя" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  name: "gym_display_name",
                  value: form.displayName,
                  onChange: (e) => setForm({ ...form, displayName: e.target.value }),
                  className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none",
                  autoComplete: "off",
                  autoCorrect: "off",
                  autoCapitalize: "off",
                  spellCheck: false,
                  "data-lpignore": "true",
                  "data-1p-ignore": "true",
                  required: true
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Как обращаться" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  name: "gym_first_name",
                  value: form.firstName,
                  onChange: (e) => setForm({ ...form, firstName: e.target.value }),
                  className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none",
                  placeholder: "Иван",
                  autoComplete: "off",
                  autoCorrect: "off",
                  autoCapitalize: "off",
                  spellCheck: false,
                  "data-lpignore": "true",
                  "data-1p-ignore": "true"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Email" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "email",
                  name: "gym_user_email",
                  value: form.email,
                  disabled: !!editingUser,
                  onChange: (e) => setForm({ ...form, email: e.target.value }),
                  className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 disabled:bg-slate-100 dark:disabled:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none",
                  autoComplete: "off",
                  "data-lpignore": "true",
                  "data-1p-ignore": "true",
                  required: true
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: editingUser ? "Новый пароль (оставьте пустым, чтобы не менять)" : "Пароль" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "password",
                  name: "gym_new_password",
                  value: form.password,
                  onChange: (e) => setForm({ ...form, password: e.target.value }),
                  className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none",
                  minLength: editingUser ? void 0 : 6,
                  required: !editingUser,
                  autoComplete: "new-password",
                  "data-lpignore": "true",
                  "data-1p-ignore": "true",
                  readOnly: true,
                  onFocus: (e) => {
                    e.currentTarget.readOnly = false;
                  }
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "md:col-span-2 flex items-end gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Роль" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "select",
                  {
                    value: form.role,
                    onChange: (e) => setForm((prev) => ({ ...prev, role: e.target.value })),
                    className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none",
                    children: ROLE_DEFINITIONS.filter((r) => isSuperAdmin || r.id !== "superadmin").map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: r.id, children: [
                      r.name,
                      " — ",
                      r.description
                    ] }, r.id))
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    applyRoleDefaults(form.role);
                    addToast({
                      type: "info",
                      title: "Пресет роли",
                      message: form.role === "teacher" || form.role === "canteen" ? "Короткий набор страниц для роли применён. При необходимости снимите лишние галочки." : "Права и страницы сброшены к шаблону роли."
                    });
                  },
                  className: "px-3 py-2.5 text-sm font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 rounded-xl border-2 border-indigo-300 dark:border-indigo-700 transition-colors shrink-0",
                  title: "Короткое меню: подставить страницы и права как у выбранной роли (учитель/столовая — минимальный набор)",
                  children: "Как для роли"
                }
              )
            ] }),
            isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "md:col-span-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Организация" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "select",
                {
                  value: form.organizationId,
                  onChange: (e) => setForm((prev) => ({ ...prev, organizationId: e.target.value })),
                  className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "— Все организации —" }),
                    organizations.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: o.id, children: o.name }, o.id))
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "md:col-span-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Привязка к учителю (необязательно)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "select",
                {
                  value: form.teacherId,
                  onChange: (e) => setForm((prev) => ({ ...prev, teacherId: e.target.value })),
                  className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "— Не привязан —" }),
                    teachers.slice().sort((a, b) => a.name.localeCompare(b.name)).map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: t.id, children: t.name }, t.id))
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400 mt-1", children: "Позволяет системе понимать, какой учитель соответствует этой учётной записи" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1", children: "Правка внутри разделов" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-500 dark:text-slate-400 mb-2", children: "Замены, дежурство, звонки, пропуски, отчёты, экспорт и архив правятся всеми, кому открыт раздел. Пропуски: учитель работает со своими классами, администратор — со всеми. Пользователи и организации открываются из «Настроек» по роли, отдельной галочки у них нет." }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-dark-700/50", children: EDIT_PERMISSIONS.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "label",
              {
                className: "flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer",
                title: p.hint,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: form.permissions.includes(p.id),
                      onChange: () => togglePermission(p.id),
                      className: "mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                    p.label,
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-[11px] text-slate-400 font-normal", children: p.hint })
                  ] })
                ]
              },
              p.id
            )) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1", children: "Доступные разделы" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-500 dark:text-slate-400 mb-2", children: "Эти галочки показывают пункты меню. Оба полугодия — один пункт «Расписание»: он виден, если отмечено хотя бы одно." }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-2 p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-dark-700/50", children: ALL_PAGES.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "label",
              {
                className: "flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: form.allowedPages.includes(p.id),
                      onChange: () => togglePage(p.id),
                      className: "mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: p.label })
                ]
              },
              p.id
            )) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 pt-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: closeModal,
                className: "flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors",
                children: "Отмена"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "submit",
                className: "flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors",
                children: editingUser ? "Сохранить" : "Создать"
              }
            )
          ] })
        ]
      }
    ) })
  ] });
};

const emptyForm = {
  id: "",
  name: "",
  type: "gymnasium",
  city: "",
  address: "",
  contactEmail: "",
  logoUrl: "",
  isActive: true
};
const OrganizationsManagement = () => {
  const { addToast } = useToast();
  const { refreshOrganizations, user, profile } = useAuth();
  const [organizations, setOrganizations] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [editingOrg, setEditingOrg] = reactExports.useState(null);
  const [form, setForm] = reactExports.useState(emptyForm);
  const loadOrganizations = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("organizations").select("*").order("name");
      if (error) throw error;
      const list = (data || []).map((o) => ({
        id: o.id,
        name: o.name,
        type: o.type || "gymnasium",
        city: o.city || "",
        address: o.address || "",
        contactEmail: o.contact_email || "",
        logoUrl: o.logo_url || "",
        isActive: o.is_active !== false
      }));
      setOrganizations(list);
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось загрузить организации" });
    } finally {
      setLoading(false);
    }
  };
  reactExports.useEffect(() => {
    loadOrganizations();
  }, []);
  const openCreate = () => {
    setEditingOrg(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };
  const openEdit = (org) => {
    setEditingOrg(org);
    setForm({ ...org });
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingOrg(null);
    setForm(emptyForm);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        type: form.type,
        city: form.city || null,
        address: form.address || null,
        contact_email: form.contactEmail || null,
        logo_url: form.logoUrl || null,
        is_active: form.isActive
      };
      if (editingOrg) {
        const { error } = await supabase.from("organizations").update(payload).eq("id", editingOrg.id);
        if (error) throw error;
        auditLog.log(
          user?.email || "unknown",
          profile?.role || "unknown",
          "update",
          "organization",
          form.name,
          `Обновлена организация ${form.name}`,
          editingOrg.id
        );
        addToast({ type: "success", title: "Сохранено", message: "Организация обновлена" });
      } else {
        const newId = crypto.randomUUID();
        const { error } = await supabase.from("organizations").insert({ ...payload, id: newId });
        if (error) throw error;
        auditLog.log(
          user?.email || "unknown",
          profile?.role || "unknown",
          "create",
          "organization",
          form.name,
          `Создана организация ${form.name}`,
          newId
        );
        addToast({ type: "success", title: "Создано", message: "Организация добавлена" });
      }
      closeModal();
      await loadOrganizations();
      await refreshOrganizations();
    } catch (err) {
      addToast({ type: "danger", title: "Ошибка", message: `Не удалось сохранить: ${err}` });
    }
  };
  const handleDelete = async (org) => {
    if (!window.confirm(`Удалить организацию «${org.name}»? Это действие нельзя отменить.`)) return;
    try {
      const { error } = await supabase.from("organizations").delete().eq("id", org.id);
      if (error) throw error;
      auditLog.log(
        user?.email || "unknown",
        profile?.role || "unknown",
        "delete",
        "organization",
        org.name,
        `Удалена организация ${org.name}`,
        org.id
      );
      addToast({ type: "success", title: "Удалено", message: "Организация удалена" });
      await loadOrganizations();
      await refreshOrganizations();
    } catch (err) {
      addToast({ type: "danger", title: "Ошибка", message: `Не удалось удалить: ${err}` });
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-lg font-bold text-slate-800 dark:text-white", children: "Организации" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-500 dark:text-slate-400", children: "Создавайте и управляйте учреждениями образования" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: openCreate,
          className: "inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Plus", size: 18 }),
            "Добавить организацию"
          ]
        }
      )
    ] }),
    loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center py-12 text-slate-500", children: "Загрузка..." }) : organizations.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-12 bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Building2", size: 48, className: "mx-auto mb-3 text-slate-300" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500", children: "Организаций пока нет" })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-left text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Название" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Тип" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Город" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold", children: "Статус" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 font-semibold text-right", children: "Действия" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: organizations.map((org) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-700/50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-medium text-slate-800 dark:text-slate-100", children: org.name }),
          org.address && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500", children: org.address })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-600 dark:text-slate-300 capitalize", children: org.type }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-slate-600 dark:text-slate-300", children: org.city || "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${org.isActive ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400"}`,
            children: org.isActive ? "Активна" : "Заблокирована"
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => openEdit(org),
              className: "p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors",
              title: "Редактировать",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit2", size: 16 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => handleDelete(org),
              className: "p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors",
              title: "Удалить",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 16 })
            }
          )
        ] }) })
      ] }, org.id)) })
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { isOpen: isModalOpen, onClose: closeModal, title: editingOrg ? "Редактировать организацию" : "Новая организация", maxWidth: "max-w-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Название *" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: form.name,
            onChange: (e) => setForm({ ...form, name: e.target.value }),
            className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none",
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Тип" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              value: form.type,
              onChange: (e) => setForm({ ...form, type: e.target.value }),
              className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "gymnasium", children: "Гимназия" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "school", children: "Школа" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "kindergarten", children: "Детский сад" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "college", children: "Колледж" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "other", children: "Другое" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Город" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: form.city,
              onChange: (e) => setForm({ ...form, city: e.target.value }),
              className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Адрес" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: form.address,
            onChange: (e) => setForm({ ...form, address: e.target.value }),
            className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Email для связи" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "email",
            value: form.contactEmail,
            onChange: (e) => setForm({ ...form, contactEmail: e.target.value }),
            className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-indigo-500 outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "org-is-active",
            type: "checkbox",
            checked: form.isActive,
            onChange: (e) => setForm({ ...form, isActive: e.target.checked }),
            className: "rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "org-is-active", className: "text-sm text-slate-700 dark:text-slate-300", children: "Активна" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 pt-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: closeModal,
            className: "flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors",
            children: "Отмена"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "submit",
            className: "flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors",
            children: editingOrg ? "Сохранить" : "Создать"
          }
        )
      ] })
    ] }) })
  ] });
};

const ARCHIVE_VERSION = "1.0";
const supabaseCount = async (table, filters) => {
  let query = supabase.from(table).select("*", { count: "exact", head: true });
  if (filters) {
    filters.forEach((f) => {
      query = query.eq(f.column, f.value);
    });
  }
  const { count, error } = await query;
  if (error) {
    logger.error(`Failed to count ${table}:`, error);
    return 0;
  }
  return count || 0;
};
const mapSubstitution = (raw) => ({
  id: raw.id,
  date: raw.date,
  scheduleItemId: raw.schedule_item_id || "",
  originalTeacherId: raw.original_teacher_id || "",
  replacementTeacherId: raw.replacement_teacher_id || "",
  replacementRoomId: raw.replacement_room_id || void 0,
  replacementClassId: raw.replacement_class_id || void 0,
  replacementSubjectId: raw.replacement_subject_id || void 0,
  isMerger: raw.is_merger || false,
  lessonAbsenceReason: raw.lesson_absence_reason || void 0,
  refusals: raw.refusals || [],
  comment: raw.comment || void 0,
  dayComment: raw.day_comment || void 0,
  type: raw.sub_type || void 0,
  originalRoomId: raw.original_room_id || void 0,
  roomChangeReason: raw.room_change_reason || void 0,
  roomChangeScope: raw.room_change_scope || void 0,
  roomChangeSource: raw.room_change_source || void 0,
  roomConflict: Boolean(raw.room_conflict),
  isRead: raw.is_read || false,
  organizationId: raw.organization_id
});
const mapNutritionRecord = (raw) => ({
  id: raw.id,
  date: raw.date,
  classId: raw.class_id || "",
  totalCount: raw.total_count || 0,
  benefitCount: raw.benefit_count || 0,
  regularCount: raw.regular_count || 0,
  enteredBy: raw.entered_by || void 0,
  enteredAt: raw.entered_at || void 0,
  organizationId: raw.organization_id
});
const mapAbsenteeismRecord = (raw) => ({
  id: raw.id,
  date: raw.date,
  classId: raw.class_id || "",
  absences: raw.absences || [],
  enteredBy: raw.entered_by || void 0,
  enteredAt: raw.entered_at || void 0,
  updatedAt: raw.updated_at || void 0,
  updatedBy: raw.updated_by || void 0,
  organizationId: raw.organization_id
});
const supabaseFetchAll = async (table, columns = "*", mapper, organizationId) => {
  let query = supabase.from(table).select(columns);
  if (organizationId) query = query.eq("organization_id", organizationId);
  const { data, error } = await query;
  if (error) {
    logger.error(`Failed to fetch ${table}:`, error);
    throw new Error(`Не удалось прочитать таблицу ${table}`);
  }
  if (!mapper) return data || [];
  return (data || []).map((d) => mapper(d));
};
const supabaseDeleteAll = async (table, organizationId) => {
  const { error } = await supabase.from(table).delete().eq("organization_id", organizationId);
  if (error) {
    logger.error(`Failed to clear ${table}:`, error);
    throw new Error(`Не удалось очистить таблицу ${table}`);
  }
};
const archiveService = {
  buildArchive: async (data, yearLabel, organizationId, _academicYearEnd) => {
    const [allSubstitutions, allNutrition, allAbsenteeism] = await Promise.all([
      supabaseFetchAll("substitutions", "*", mapSubstitution, organizationId).catch(() => []),
      supabaseFetchAll("nutrition", "*", mapNutritionRecord, organizationId).catch(() => []),
      supabaseFetchAll("absenteeism", "*", mapAbsenteeismRecord, organizationId).catch(
        () => []
      )
    ]);
    const teacherMap = new Map(data.teachers.map((t) => [t.id, t.name]));
    const subjectMap = new Map(data.subjects.map((s) => [s.id, s.name]));
    const classMap = new Map(data.classes.map((c) => [c.id, c.name]));
    const roomMap = new Map(data.rooms.map((r) => [r.id, r.name]));
    const zoneMap = new Map(data.dutyZones.map((z) => [z.id, z.name]));
    const scheduleItemMap = new Map(data.schedule.map((s) => [s.id, s]));
    data.schedule2.forEach((s) => {
      if (!scheduleItemMap.has(s.id)) scheduleItemMap.set(s.id, s);
    });
    const resolveTeacher = (id) => {
      if (!id) return "";
      if (id === "conducted") return "Проведён классным руководителем";
      if (id === "cancelled") return "Отменён";
      return teacherMap.get(id) || id;
    };
    const schedule1 = data.schedule.map((item) => ({
      ...item,
      className: classMap.get(item.classId) || item.classId,
      subjectName: subjectMap.get(item.subjectId) || item.subjectId,
      teacherName: teacherMap.get(item.teacherId) || item.teacherId,
      roomName: item.roomId ? roomMap.get(item.roomId) || item.roomId : void 0
    }));
    const schedule2 = data.schedule2.map((item) => ({
      ...item,
      className: classMap.get(item.classId) || item.classId,
      subjectName: subjectMap.get(item.subjectId) || item.subjectId,
      teacherName: teacherMap.get(item.teacherId) || item.teacherId,
      roomName: item.roomId ? roomMap.get(item.roomId) || item.roomId : void 0
    }));
    const substitutions = allSubstitutions.map((s) => {
      const baseItem = scheduleItemMap.get(s.scheduleItemId);
      return {
        ...s,
        className: baseItem ? classMap.get(baseItem.classId) || baseItem.classId : "",
        subjectName: baseItem ? subjectMap.get(baseItem.subjectId) || baseItem.subjectId : "",
        originalTeacherName: resolveTeacher(s.originalTeacherId),
        replacementTeacherName: resolveTeacher(s.replacementTeacherId),
        roomName: baseItem?.roomId ? roomMap.get(baseItem.roomId) || baseItem.roomId : void 0,
        replacementRoomName: s.replacementRoomId ? roomMap.get(s.replacementRoomId) || s.replacementRoomId : void 0
      };
    });
    const dutySchedule = data.dutySchedule.map((r) => ({
      ...r,
      teacherName: teacherMap.get(r.teacherId) || r.teacherId,
      zoneName: zoneMap.get(r.zoneId) || r.zoneId
    }));
    const nutritionRecords = allNutrition.map((r) => ({
      ...r,
      className: classMap.get(r.classId) || r.classId
    }));
    const absenteeismRecords = allAbsenteeism.map((r) => ({
      ...r,
      className: classMap.get(r.classId) || r.classId
    }));
    const archive = {
      version: ARCHIVE_VERSION,
      archivedAt: (/* @__PURE__ */ new Date()).toISOString(),
      yearLabel,
      settingsSnapshot: {
        calendarEvents: data.settings.calendarEvents,
        sessionTimeoutMinutes: data.settings.sessionTimeoutMinutes,
        substitutionDayComments: data.settings.substitutionDayComments || {}
      },
      staticSnapshot: {
        teachers: data.teachers.map((t) => ({ id: t.id, name: t.name })),
        subjects: data.subjects.map((s) => ({ id: s.id, name: s.name })),
        classes: data.classes.map((c) => ({ id: c.id, name: c.name, shift: c.shift })),
        rooms: data.rooms.map((r) => ({ id: r.id, name: r.name })),
        dutyZones: data.dutyZones.map((z) => ({ id: z.id, name: z.name, floor: z.floor }))
      },
      schedule1,
      schedule2,
      substitutions,
      dutySchedule,
      nutritionRecords,
      absenteeismRecords,
      substitutionDayComments: data.settings.substitutionDayComments || {}
    };
    return archive;
  },
  downloadArchive: (archive) => {
    const safeLabel = archive.yearLabel.replace(/[^a-zA-Z0-9\-_]/g, "_");
    const date = formatDateISO(new Date(archive.archivedAt));
    const blob = new Blob([JSON.stringify(archive, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `archive_${safeLabel}_${date}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
  clearAnnualCollections: async (organizationId, academicYearEnd) => {
    const orgId = organizationId || "";
    if (!orgId) throw new Error("organizationId is required to clear annual collections");
    await supabaseDeleteAll("substitutions", orgId);
    if (academicYearEnd !== void 0) {
      const { error, count } = await supabase.from("schedule_items").delete({ count: "exact" }).eq("organization_id", orgId).eq("academic_year", academicYearEnd);
      if (error) {
        logger.error("Failed to clear schedule_items by year:", error);
        throw new Error("Не удалось очистить расписание");
      }
      if (!count || count === 0) {
        await supabaseDeleteAll("schedule_items", orgId);
      }
    } else {
      await supabaseDeleteAll("schedule_items", orgId);
    }
    for (const table of ["duty", "nutrition", "absenteeism"]) {
      await supabaseDeleteAll(table, orgId);
    }
    await supabase.from("settings").update({ substitution_day_comments: {} }).eq("organization_id", orgId);
  },
  getCounts: async (organizationId) => {
    const baseFilters = organizationId ? [{ column: "organization_id", value: organizationId }] : [];
    const [schedule1, schedule2, substitutions, duty, nutrition, absenteeism] = await Promise.all([
      supabaseCount("schedule_items", [...baseFilters, { column: "semester", value: 1 }]),
      supabaseCount("schedule_items", [...baseFilters, { column: "semester", value: 2 }]),
      supabaseCount("substitutions", baseFilters),
      supabaseCount("duty", baseFilters),
      supabaseCount("nutrition", baseFilters),
      supabaseCount("absenteeism", baseFilters)
    ]);
    return {
      schedule1,
      schedule2,
      substitutions,
      dutySchedule: duty,
      nutritionRecords: nutrition,
      absenteeismRecords: absenteeism
    };
  },
  closeAcademicYear: async (organizationId, academicYearEnd, data, saveData, nextYearEnd) => {
    if (!organizationId) {
      throw new Error("organizationId is required");
    }
    try {
      await archiveService.clearAnnualCollections(organizationId, academicYearEnd);
      await saveData({
        schedule: [],
        schedule2: [],
        substitutions: [],
        dutySchedule: [],
        nutritionRecords: [],
        absenteeismRecords: [],
        settings: {
          ...data.settings,
          substitutionDayComments: {},
          currentYear: nextYearEnd
        }
      });
      logger.info(`Academic year ${academicYearEnd} successfully closed for org ${organizationId}`);
    } catch (error) {
      logger.error("Failed to close academic year:", error);
      throw error;
    }
  },
  verifyYearClosure: async (organizationId, nextYearEnd) => {
    if (!organizationId) {
      return {
        success: false,
        errors: ["organizationId is required"]
      };
    }
    const errors = [];
    try {
      const { count: scheduleCount, error: scheduleError } = await supabase.from("schedule_items").select("*", { count: "exact", head: true }).eq("organization_id", organizationId);
      if (scheduleError) {
        errors.push(`Ошибка проверки расписания: ${scheduleError.message}`);
      } else if ((scheduleCount || 0) > 0) {
        errors.push(`В БД остаётся ${scheduleCount} записей расписания`);
      }
      const { count: subCount, error: subError } = await supabase.from("substitutions").select("*", { count: "exact", head: true }).eq("organization_id", organizationId);
      if (subError) {
        errors.push(`Ошибка проверки подстановок: ${subError.message}`);
      } else if ((subCount || 0) > 0) {
        errors.push(`В БД остаётся ${subCount} подстановок`);
      }
      const { data: settings, error: settingsError } = await supabase.from("settings").select("current_year").eq("organization_id", organizationId).maybeSingle();
      if (settingsError) {
        errors.push(`Ошибка проверки настроек: ${settingsError.message}`);
      } else if (settings?.current_year !== nextYearEnd) {
        errors.push(
          `currentYear не обновлён. Ожидалось: ${nextYearEnd}, получено: ${settings?.current_year}`
        );
      }
    } catch (error) {
      errors.push(`Критическая ошибка при проверке: ${error.message}`);
    }
    return {
      success: errors.length === 0,
      errors
    };
  }
};

const getCurrentAcademicYearEnd = (settingsCurrentYear) => {
  if (settingsCurrentYear) return settingsCurrentYear;
  const now = /* @__PURE__ */ new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  return month >= 8 ? year + 1 : year;
};
const yearLabelFromEnd = (yearEnd) => `${yearEnd - 1}/${yearEnd}`;
const defaultYearLabel = (currentYear) => yearLabelFromEnd(getCurrentAcademicYearEnd(currentYear));
const COUNT_LABELS = [
  { key: "schedule1", label: "Расписание 1 пол." },
  { key: "schedule2", label: "Расписание 2 пол." },
  { key: "substitutions", label: "Замены" },
  { key: "dutySchedule", label: "Дежурства" },
  { key: "nutritionRecords", label: "Записи питания" },
  { key: "absenteeismRecords", label: "Записи пропусков" }
];
const ArchiveYearSection = () => {
  const { data, saveData } = useData();
  const { organizationId } = useAuth();
  const { addToast } = useToast();
  const [counts, setCounts] = reactExports.useState(null);
  const [loadingCounts, setLoadingCounts] = reactExports.useState(false);
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [yearLabel, setYearLabel] = reactExports.useState(defaultYearLabel(data.settings.currentYear));
  const [fileSavedConfirmed, setFileSavedConfirmed] = reactExports.useState(false);
  const [isProcessing, setIsProcessing] = reactExports.useState(false);
  const totalRecords = reactExports.useMemo(
    () => counts ? Object.values(counts).reduce((sum, c) => sum + c, 0) : 0,
    [counts]
  );
  const currentYearEnd = reactExports.useMemo(
    () => getCurrentAcademicYearEnd(data.settings.currentYear),
    [data.settings.currentYear]
  );
  const nextYearEnd = reactExports.useMemo(() => currentYearEnd + 1, [currentYearEnd]);
  const loadCounts = async () => {
    setLoadingCounts(true);
    try {
      const c = await archiveService.getCounts(organizationId);
      setCounts(c);
    } catch (error) {
      logger.error("Failed to load archive counts", error);
    } finally {
      setLoadingCounts(false);
    }
  };
  reactExports.useEffect(() => {
    loadCounts();
  }, [organizationId]);
  const openModal = () => {
    if (!organizationId) {
      addToast({
        type: "danger",
        title: "Ошибка",
        message: "Не удалось определить организацию. Пожалуйста, переподключитесь."
      });
      return;
    }
    setYearLabel(yearLabelFromEnd(currentYearEnd));
    setFileSavedConfirmed(false);
    setIsModalOpen(true);
    loadCounts();
  };
  const closeModal = () => {
    if (isProcessing) return;
    setIsModalOpen(false);
  };
  const handleCloseYear = async () => {
    if (!organizationId) {
      addToast({
        type: "danger",
        title: "Ошибка",
        message: "Организация не определена. Операция отменена."
      });
      return;
    }
    if (!navigator.onLine) {
      addToast({
        type: "warning",
        title: "Нет соединения",
        message: "Закрытие учебного года требует подключения к интернету."
      });
      return;
    }
    setIsProcessing(true);
    try {
      const archive = await archiveService.buildArchive(data, yearLabel.trim(), organizationId, currentYearEnd);
      archiveService.downloadArchive(archive);
      await archiveService.closeAcademicYear(
        organizationId,
        currentYearEnd,
        data,
        saveData,
        nextYearEnd
      );
      const integrityCheck = await archiveService.verifyYearClosure(organizationId, nextYearEnd);
      if (!integrityCheck.success) {
        throw new Error(
          `Ошибка целостности данных после закрытия: ${integrityCheck.errors.join(", ")}`
        );
      }
      setCounts({
        schedule1: 0,
        schedule2: 0,
        substitutions: 0,
        dutySchedule: 0,
        nutritionRecords: 0,
        absenteeismRecords: 0
      });
      setIsModalOpen(false);
      addToast({
        type: "success",
        title: "Учебный год закрыт",
        message: `Архив ${archive.yearLabel} сохранён. Учебный год обновлён на ${yearLabelFromEnd(nextYearEnd)}.`
      });
    } catch (error) {
      logger.error("Failed to close academic year", error);
      addToast({
        type: "danger",
        title: "Ошибка при закрытии года",
        message: error.message || "Не удалось закрыть учебный год. Проверьте наличие интернета и повторите."
      });
    } finally {
      setIsProcessing(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-start justify-between gap-4 mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Archive", size: 20 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Закрыть учебный год" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 rounded-full", children: "Только администратор" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5", children: "Выгрузить годовые данные в файл и очистить их из базы. Справочники и настройки останутся." })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-5", children: COUNT_LABELS.map(({ key, label }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "bg-slate-50 dark:bg-slate-700/30 rounded-xl p-3 border border-slate-100 dark:border-slate-700",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider", children: label }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-black text-slate-800 dark:text-white", children: loadingCounts || !counts ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-block w-4 h-4 rounded-full border-2 border-slate-200 border-t-indigo-500 animate-spin" }) : counts[key] })
        ]
      },
      key
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: openModal,
          disabled: loadingCounts || totalRecords === 0,
          className: `px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition ${totalRecords === 0 || loadingCounts ? "bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed" : "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Archive", size: 16 }),
            "Закрыть учебный год"
          ]
        }
      ),
      totalRecords === 0 && !loadingCounts && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-slate-500 dark:text-slate-400", children: "Нет данных для архивации." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        isOpen: isModalOpen,
        onClose: closeModal,
        title: "Закрыть учебный год",
        maxWidth: "max-w-lg",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 text-sm text-amber-800 dark:text-amber-300", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "AlertTriangle", size: 18, className: "shrink-0 mt-0.5" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "Это необратимая операция. Перед очисткой базы будет автоматически скачан JSON-файл архива." })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5", children: "Учебный год для архива" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: yearLabel,
                onChange: (e) => setYearLabel(e.target.value),
                className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 focus:ring-2 focus:ring-amber-500 outline-none",
                placeholder: "2025/2026"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1.5 text-xs text-slate-500 dark:text-slate-400", children: [
              "Закрывается",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-slate-700 dark:text-slate-300", children: yearLabelFromEnd(currentYearEnd) }),
              ". После закрытия текущий учебный год автоматически станет",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-slate-700 dark:text-slate-300", children: yearLabelFromEnd(nextYearEnd) }),
              "."
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-sm text-slate-600 dark:text-slate-300 space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Будет заархивировано:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "list-disc list-inside text-slate-500 dark:text-slate-400", children: COUNT_LABELS.map(({ key, label }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
              label,
              ": ",
              counts?.[key] ?? 0
            ] }, key)) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-dark-700/50 cursor-pointer", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "checkbox",
                checked: fileSavedConfirmed,
                onChange: (e) => setFileSavedConfirmed(e.target.checked),
                className: "mt-0.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-slate-700 dark:text-slate-300", children: "Я сохранил скачанный архивный файл и подтверждаю необратимую очистку годовых данных из базы." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 pt-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: closeModal,
                disabled: isProcessing,
                className: "flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50",
                children: "Отмена"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handleCloseYear,
                disabled: isProcessing || !yearLabel.trim() || !fileSavedConfirmed,
                className: "flex-1 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2",
                children: isProcessing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-block w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" }),
                  "Обработка..."
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Download", size: 16 }),
                  "Скачать и очистить"
                ] })
              }
            )
          ] })
        ] })
      }
    )
  ] });
};

const SECTIONS = [
  { id: "integrations", label: "Интеграции", icon: "Plug" },
  { id: "institution", label: "Учреждение", icon: "Building" },
  { id: "schedule", label: "Расписание", icon: "Calendar" },
  { id: "notifications", label: "Уведомления", icon: "MessageSquare" },
  { id: "widgets", label: "Виджеты", icon: "Layout" },
  { id: "system", label: "Система", icon: "Database" },
  { id: "users", label: "Пользователи", icon: "Users" },
  { id: "organizations", label: "Организации", icon: "Building2" }
];
const PasswordInput = ({ value, onChange, placeholder, id }) => {
  const [show, setShow] = reactExports.useState(false);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "input",
      {
        id,
        type: show ? "text" : "password",
        value,
        onChange: (e) => onChange(e.target.value),
        placeholder,
        autoComplete: "off",
        spellCheck: false,
        className: "w-full border border-slate-200 dark:border-slate-600 p-3 pr-12 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500 font-mono tracking-wide"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => setShow(!show),
        className: "absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition",
        title: show ? "Скрыть" : "Показать",
        "aria-label": show ? "Скрыть секрет" : "Показать секрет",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: show ? "EyeOff" : "Eye", size: 18 })
      }
    )
  ] });
};
const SectionCard = ({ title, icon, description, children, isDirty, onSave, isSaving }) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-6 py-5 border-b border-slate-100 dark:border-slate-700 flex items-start justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: icon, size: 20 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: title }),
          description && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5", children: description })
        ] })
      ] }),
      isDirty && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-lg border border-amber-100 dark:border-amber-900", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" }),
        "Изменено"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-6 space-y-6", children }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-6 py-4 bg-slate-50 dark:bg-slate-700/20 border-t border-slate-100 dark:border-slate-700 flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        onClick: onSave,
        disabled: !isDirty || isSaving,
        className: `px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${isDirty && !isSaving ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-none" : "bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed"}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: isSaving ? "Loader" : "Save", size: 16, className: isSaving ? "animate-spin" : "" }),
          isSaving ? "Сохранение..." : "Сохранить"
        ]
      }
    ) })
  ] });
};
const ConfirmModal = ({ isOpen, title, message, confirmText = "Подтвердить", danger, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in",
      onClick: (e) => e.target === e.currentTarget && onCancel(),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-md p-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-lg font-bold text-slate-800 dark:text-white mb-2", children: title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-600 dark:text-slate-300 mb-6", children: message }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: onCancel,
              className: "px-4 py-2 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition",
              children: "Отмена"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: onConfirm,
              className: `px-4 py-2 rounded-xl text-sm font-bold text-white transition ${danger ? "bg-red-600 hover:bg-red-700" : "bg-indigo-600 hover:bg-indigo-700"}`,
              children: confirmText
            }
          )
        ] })
      ] })
    }
  );
};
const CalendarEventsEditor = ({ events, onChange }) => {
  const [form, setForm] = reactExports.useState({
    id: "",
    date: "",
    title: "",
    type: "holiday",
    description: "",
    showInWidget: true
  });
  const handleAdd = () => {
    if (!form.date || !form.title.trim()) return;
    onChange([...events, { ...form, id: generateId() }]);
    setForm({ id: "", date: "", title: "", type: "holiday", description: "", showInWidget: true });
  };
  const handleRemove = (id) => {
    onChange(events.filter((e) => e.id !== id));
  };
  const typeOptions = [
    { value: "holiday", label: "Каникулы/выходной" },
    { value: "celebration", label: "Праздник" },
    { value: "exam", label: "Экзамен/контрольная" },
    { value: "meeting", label: "Собрание" },
    { value: "event", label: "Мероприятие" },
    { value: "other", label: "Другое" }
  ];
  const sorted = reactExports.useMemo(
    () => [...events].sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title)),
    [events]
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-12 gap-3 items-end", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Дата (ДД.ММ.ГГГГ)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          DateInput,
          {
            value: form.date,
            onChange: (v) => setForm({ ...form, date: v }),
            className: "w-full border border-slate-200 dark:border-slate-600 p-2.5 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Название" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: form.title,
            onChange: (e) => setForm({ ...form, title: e.target.value }),
            placeholder: "Например: Осенняя каникула",
            className: "w-full border border-slate-200 dark:border-slate-600 p-2.5 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Тип" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "select",
          {
            value: form.type,
            onChange: (e) => setForm({ ...form, type: e.target.value }),
            className: "w-full border border-slate-200 dark:border-slate-600 p-2.5 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
            children: typeOptions.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: o.value, children: o.label }, o.value))
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sm:col-span-1 flex items-end pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer", title: "Показывать на рабочем столе", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "checkbox",
            checked: form.showInWidget !== false,
            onChange: (e) => setForm({ ...form, showInWidget: e.target.checked }),
            className: "rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Monitor", size: 16 })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sm:col-span-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleAdd,
          disabled: !form.date || !form.title.trim(),
          className: "w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-600 text-white rounded-xl text-sm font-bold transition flex items-center justify-center gap-2",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Plus", size: 16 }),
            " Добавить"
          ]
        }
      ) })
    ] }),
    sorted.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-400", children: "Нет добавленных праздников или событий." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border border-slate-100 dark:border-slate-700 rounded-xl overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold", children: "Дата" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold", children: "Название" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold", children: "Тип" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold", children: "Описание" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-3 py-2 text-xs font-bold text-center", children: "На столе" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-3 py-2 text-xs font-bold text-right", children: "Действие" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: sorted.map((ev) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-800/50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300", children: formatDateEuropean(ev.date) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2 text-slate-700 dark:text-slate-200 font-medium", children: ev.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded border bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300", children: typeOptions.find((o) => o.value === ev.type)?.label || ev.type }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2 text-slate-400 dark:text-slate-500 max-w-[200px] truncate", title: ev.description, children: ev.description || "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2 text-center", children: ev.showInWidget !== false && /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Monitor", size: 16, className: "mx-auto text-indigo-500", title: "Показывается на рабочем столе" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => handleRemove(ev.id),
            className: "p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition",
            title: "Удалить",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 16 })
          }
        ) })
      ] }, ev.id)) })
    ] }) })
  ] });
};
const DASHBOARD_WIDGET_ROLES = ["admin", "teacher", "canteen", "superadmin"];
const DEFAULT_DASHBOARD_WIDGET_ACCESS = {
  admin: ["weather", "today", "kpi", "search", "substitutions", "occupancy", "conflicts", "birthdays", "notes"],
  teacher: ["weather", "today", "kpi", "search", "substitutions", "occupancy", "conflicts", "birthdays", "notes"],
  canteen: ["weather", "today", "kpi", "search", "substitutions", "occupancy", "conflicts", "birthdays", "notes"],
  superadmin: ["weather", "today", "kpi", "search", "substitutions", "occupancy", "conflicts", "birthdays", "notes"]
};
const DASHBOARD_WIDGETS = [
  { id: "weather", label: "Погода" },
  { id: "today", label: "Сегодня" },
  { id: "kpi", label: "KPI" },
  { id: "search", label: "Поиск" },
  { id: "substitutions", label: "Замены" },
  { id: "occupancy", label: "Штат" },
  { id: "conflicts", label: "Конфликты" },
  { id: "birthdays", label: "Праздники" },
  { id: "notes", label: "Заметки" }
];
const SettingsPage = () => {
  const {
    settings,
    privateSettings,
    saveStaticData,
    subjects,
    teachers,
    classes,
    rooms,
    bellSchedule,
    dutyZones
  } = useStaticData();
  const {
    schedule1,
    schedule2,
    substitutions,
    dutySchedule,
    nutritionRecords,
    absenteeismRecords
  } = useScheduleData();
  const { saveData, data } = useData();
  const { addToast } = useToast();
  const { role, organizationId } = useAuth();
  const visibleSections = role === "superadmin" ? SECTIONS : SECTIONS.filter((s) => s.id !== "organizations");
  const [activeSection, setActiveSection] = reactExports.useState("integrations");
  const [isSavingSection, setIsSavingSection] = reactExports.useState(null);
  const [confirmResetOpen, setConfirmResetOpen] = reactExports.useState(false);
  const dbFileInputRef = reactExports.useRef(null);
  const [skippedImportRows, setSkippedImportRows] = reactExports.useState([]);
  const [importReportOpen, setImportReportOpen] = reactExports.useState(false);
  const fullAppData = reactExports.useMemo(
    () => ({
      subjects,
      teachers,
      classes,
      rooms,
      settings,
      bellSchedule,
      schedule: schedule1,
      schedule2,
      substitutions,
      dutyZones,
      dutySchedule,
      nutritionRecords,
      absenteeismRecords,
      privateSettings
    }),
    [
      subjects,
      teachers,
      classes,
      rooms,
      settings,
      bellSchedule,
      schedule1,
      schedule2,
      substitutions,
      dutyZones,
      dutySchedule,
      nutritionRecords,
      absenteeismRecords,
      privateSettings
    ]
  );
  const validateImportData = (data2) => {
    const result = AppDataImportSchema.safeParse(data2);
    if (!result.success) {
      return result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    }
    const d = result.data;
    const errors = [];
    if (!d.teachers?.length && !d.schedule?.length && !d.schedule2?.length) {
      errors.push("Файл не содержит распознаваемых данных (teachers/schedule/schedule2)");
    }
    const classIds = new Set((d.classes || []).map((c) => c.id));
    const teacherIds = new Set((d.teachers || []).map((t) => t.id));
    const roomIds = new Set((d.rooms || []).map((r) => r.id));
    const roomByName = new Map((d.rooms || []).map((r) => [r.name, r.id]));
    const scheduleItemIds = /* @__PURE__ */ new Set([
      ...(d.schedule || []).map((s) => s.id),
      ...(d.schedule2 || []).map((s) => s.id)
    ]);
    (d.schedule || []).forEach((item, index) => {
      if (item.classId && !classIds.has(item.classId)) {
        errors.push(`schedule[${index}]: classId "${item.classId}" не найден в classes`);
      }
      if (item.teacherId && !teacherIds.has(item.teacherId)) {
        errors.push(`schedule[${index}]: teacherId "${item.teacherId}" не найден в teachers`);
      }
      if (item.roomId && !roomIds.has(item.roomId) && !roomByName.has(item.roomId)) {
        errors.push(`schedule[${index}]: roomId "${item.roomId}" не найден в rooms`);
      }
    });
    (d.schedule2 || []).forEach((item, index) => {
      if (item.classId && !classIds.has(item.classId)) {
        errors.push(`schedule2[${index}]: classId "${item.classId}" не найден в classes`);
      }
      if (item.teacherId && !teacherIds.has(item.teacherId)) {
        errors.push(`schedule2[${index}]: teacherId "${item.teacherId}" не найден в teachers`);
      }
      if (item.roomId && !roomIds.has(item.roomId) && !roomByName.has(item.roomId)) {
        errors.push(`schedule2[${index}]: roomId "${item.roomId}" не найден в rooms`);
      }
    });
    (d.substitutions || []).forEach((sub, index) => {
      if (sub.scheduleItemId && !scheduleItemIds.has(sub.scheduleItemId)) {
        errors.push(`substitutions[${index}]: scheduleItemId "${sub.scheduleItemId}" не найден в schedule/schedule2`);
      }
      if (sub.originalTeacherId && !teacherIds.has(sub.originalTeacherId)) {
        errors.push(`substitutions[${index}]: originalTeacherId "${sub.originalTeacherId}" не найден в teachers`);
      }
      if (sub.replacementTeacherId && !["conducted", "cancelled"].includes(sub.replacementTeacherId) && !teacherIds.has(sub.replacementTeacherId)) {
        errors.push(`substitutions[${index}]: replacementTeacherId "${sub.replacementTeacherId}" не найден в teachers`);
      }
    });
    return errors;
  };
  const handleFullImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const rawJson = JSON.parse(ev.target?.result);
        const json = stripDangerousKeys(rawJson);
        const skippedRows = [];
        const classIds = new Set((json.classes || []).map((c) => c.id));
        const subjectIds = new Set((json.subjects || []).map((s) => s.id));
        const roomIds = new Set((json.rooms || []).map((r) => r.id));
        const roomByName = new Map((json.rooms || []).map((r) => [r.name, r.id]));
        const teacherIds = new Set((json.teachers || []).map((t) => t.id));
        const normalizeSchedule = (items, semester) => {
          if (!items) return void 0;
          return items.map((item) => {
            if (item.roomId && !roomIds.has(item.roomId) && roomByName.has(item.roomId)) {
              return { ...item, roomId: roomByName.get(item.roomId) };
            }
            return item;
          }).filter((item) => {
            if (item.classId && !classIds.has(item.classId)) {
              skippedRows.push({
                type: "schedule",
                id: item.id,
                semester,
                reason: `Не найден класс с ID «${item.classId}»`
              });
              return false;
            }
            let reason;
            if (item.subjectId && !subjectIds.has(item.subjectId)) {
              reason = `Не найден предмет с ID «${item.subjectId}»`;
            } else if (item.teacherId && !teacherIds.has(item.teacherId)) {
              reason = `Не найден учитель с ID «${item.teacherId}»`;
            } else if (item.roomId && !roomIds.has(item.roomId)) {
              reason = `Не найден кабинет с ID «${item.roomId}»`;
            }
            if (reason) skippedRows.push({ type: "schedule", id: item.id, semester, reason });
            return true;
          });
        };
        json.schedule = normalizeSchedule(json.schedule, 1);
        json.schedule2 = normalizeSchedule(json.schedule2, 2);
        const scheduleItemIds = /* @__PURE__ */ new Set([
          ...(json.schedule || []).map((s) => s.id),
          ...(json.schedule2 || []).map((s) => s.id)
        ]);
        json.substitutions = (json.substitutions || []).filter((sub) => {
          const row = { type: "substitution", id: sub.id, date: sub.date };
          if (sub.scheduleItemId && !scheduleItemIds.has(sub.scheduleItemId)) {
            skippedRows.push({ ...row, reason: `Не найден урок с ID «${sub.scheduleItemId}»` });
            return false;
          }
          if (sub.originalTeacherId && !teacherIds.has(sub.originalTeacherId)) {
            skippedRows.push({ ...row, reason: `Не найден исходный учитель с ID «${sub.originalTeacherId}»` });
            return false;
          }
          if (sub.replacementTeacherId && !["conducted", "cancelled"].includes(sub.replacementTeacherId) && !teacherIds.has(sub.replacementTeacherId)) {
            skippedRows.push({ ...row, reason: `Не найден замещающий учитель с ID «${sub.replacementTeacherId}»` });
            return false;
          }
          return true;
        });
        const skippedSchedule = skippedRows.filter((row) => row.type === "schedule").length;
        const skippedSubstitutions = skippedRows.filter((row) => row.type === "substitution").length;
        const validationErrors = validateImportData(json);
        if (validationErrors.length > 0) {
          addToast({
            type: "danger",
            title: "Неверный формат файла",
            message: validationErrors.join("\n")
          });
          return;
        }
        if (window.confirm("Это перезапишет всю базу данных (все расписания, замены, списки). Продолжить?")) {
          const initial = getInitialData();
          const mergedData = {
            ...initial,
            rooms: json.rooms || initial.rooms,
            classes: json.classes || [],
            schedule: json.schedule || [],
            schedule2: json.schedule2 || [],
            teachers: json.teachers || [],
            subjects: json.subjects || [],
            substitutions: json.substitutions || [],
            dutyZones: json.dutyZones || initial.dutyZones,
            dutySchedule: json.dutySchedule || [],
            nutritionRecords: json.nutritionRecords || [],
            absenteeismRecords: json.absenteeismRecords || [],
            bellSchedule: json.bellSchedule || initial.bellSchedule,
            settings: { ...settings, ...json.settings || {} }
          };
          try {
            await saveData(mergedData);
            if (skippedSchedule > 0 || skippedSubstitutions > 0) {
              setSkippedImportRows(skippedRows);
              setImportReportOpen(true);
              addToast({
                type: "warning",
                title: "Импорт выполнен с потерями",
                message: `База восстановлена, но пропущено ${skippedSchedule} строк расписания и ${skippedSubstitutions} замен из-за устаревших ссылок.`
              });
            } else {
              addToast({ type: "success", title: "Успешно", message: "База данных успешно восстановлена!" });
            }
          } catch (error) {
            logger.error("Full import failed:", error);
            const err = error;
            addToast({
              type: "danger",
              title: "Импорт не выполнен",
              message: err.message || err.details || "Произошла ошибка при сохранении данных. Проверьте файл и попробуйте снова."
            });
          }
        }
      } catch {
        addToast({ type: "danger", title: "Ошибка", message: "Ошибка чтения файла." });
      }
    };
    reader.readAsText(file);
  };
  const [telegramToken, setTelegramToken] = reactExports.useState("");
  const [feedbackChatId, setFeedbackChatId] = reactExports.useState("");
  const [substitutionChatIds, setSubstitutionChatIds] = reactExports.useState("");
  const [adminTelegramChatId, setAdminTelegramChatId] = reactExports.useState("");
  const [weatherApiKey, setWeatherApiKey] = reactExports.useState("");
  const [weatherCity, setWeatherCity] = reactExports.useState("");
  const [schoolName, setSchoolName] = reactExports.useState("");
  const [directorName, setDirectorName] = reactExports.useState("");
  const [unionChairName, setUnionChairName] = reactExports.useState("");
  const [secretaryName, setSecretaryName] = reactExports.useState("");
  const [currentYear, setCurrentYear] = reactExports.useState("");
  const [semesterConfig, setSemesterConfig] = reactExports.useState({ firstSemesterMonths: [], secondSemesterMonths: [] });
  const [bellPresets, setBellPresets] = reactExports.useState([]);
  const [isScheduleLocked, setIsScheduleLocked] = reactExports.useState(false);
  const [allowTeacherEdit, setAllowTeacherEdit] = reactExports.useState(false);
  const [autoBackup, setAutoBackup] = reactExports.useState(false);
  const [backupTime, setBackupTime] = reactExports.useState("02:00");
  const [calendarEvents, setCalendarEvents] = reactExports.useState([]);
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = reactExports.useState(30);
  const [nutritionLockEnabled, setNutritionLockEnabled] = reactExports.useState(false);
  const [nutritionLockTime, setNutritionLockTime] = reactExports.useState("10:00");
  const [templates, setTemplates] = reactExports.useState({
    summary: "",
    teacherNotification: "",
    teacherSummary: ""
  });
  const [announcement, setAnnouncement] = reactExports.useState({
    message: "",
    active: false,
    lastUpdated: ""
  });
  const [appAnnouncement, setAppAnnouncement] = reactExports.useState({
    title: "",
    message: "",
    active: false,
    lastUpdated: "",
    publishedAt: ""
  });
  const [dashboardWidgetAccess, setDashboardWidgetAccess] = reactExports.useState(DEFAULT_DASHBOARD_WIDGET_ACCESS);
  const [widgetAccessDirty, setWidgetAccessDirty] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (!settings) return;
    setTelegramToken(privateSettings.telegramToken || "");
    setFeedbackChatId(settings.feedbackChatId || "");
    setSubstitutionChatIds(settings.telegramTemplates?.substitutionChatIds || "");
    setAdminTelegramChatId(settings.adminTelegramChatId || "");
    setWeatherApiKey(privateSettings.weatherApiKey || "");
    setWeatherCity(settings.weatherCity || "Minsk,BY");
    setSchoolName(settings.schoolName || "");
    setDirectorName(settings.directorName || "");
    setUnionChairName(settings.unionChairName || "");
    setSecretaryName(settings.secretaryName || "");
    setCurrentYear(settings.currentYear || "");
    setSemesterConfig(
      settings.semesterConfig || {
        firstSemesterMonths: [8, 9, 10, 11],
        secondSemesterMonths: [0, 1, 2, 3, 4]
      }
    );
    setBellPresets(settings.bellPresets || []);
    setIsScheduleLocked(settings.isScheduleLocked || false);
    setAllowTeacherEdit(settings.allowTeacherEdit || false);
    setAutoBackup(settings.autoBackup || false);
    setBackupTime(settings.backupTime || "02:00");
    setCalendarEvents(settings.calendarEvents || []);
    setSessionTimeoutMinutes(
      typeof settings.sessionTimeoutMinutes === "number" ? settings.sessionTimeoutMinutes : 30
    );
    setNutritionLockEnabled(settings.nutritionLockEnabled === true);
    setNutritionLockTime(settings.nutritionLockTime || "10:00");
    setTemplates(
      settings.telegramTemplates || {
        summary: "⚡️ **ЗАМЕНЫ НА {{date}}** ⚡️\n\n{{content}}",
        teacherNotification: "🔔 **Вам назначена замена!**\n📅 {{date}}\n\n{{content}}\n\nПожалуйста, ознакомьтесь с деталями.",
        teacherSummary: "🔔 **Ваши замены на {{date}}**\n\n{{content}}Пожалуйста, ознакомьтесь с деталями."
      }
    );
    setAnnouncement(
      settings.adminAnnouncement || { message: "", active: false, lastUpdated: "" }
    );
    setAppAnnouncement(
      settings.appAnnouncement || {
        title: "",
        message: "",
        active: false,
        lastUpdated: "",
        publishedAt: ""
      }
    );
    setDashboardWidgetAccess(
      settings.dashboardWidgetAccess ? { ...DEFAULT_DASHBOARD_WIDGET_ACCESS, ...settings.dashboardWidgetAccess } : DEFAULT_DASHBOARD_WIDGET_ACCESS
    );
  }, [settings, privateSettings]);
  reactExports.useEffect(() => {
    if (!settings) return;
    setWidgetAccessDirty(
      JSON.stringify(dashboardWidgetAccess) !== JSON.stringify({ ...DEFAULT_DASHBOARD_WIDGET_ACCESS, ...settings.dashboardWidgetAccess || {} })
    );
  }, [dashboardWidgetAccess, settings]);
  const integrationsDirty = reactExports.useMemo(() => {
    if (!settings) return false;
    return telegramToken !== (privateSettings.telegramToken || "") || feedbackChatId !== (settings.feedbackChatId || "") || substitutionChatIds !== (settings.telegramTemplates?.substitutionChatIds || "") || adminTelegramChatId !== (settings.adminTelegramChatId || "") || weatherApiKey !== (privateSettings.weatherApiKey || "") || weatherCity !== (settings.weatherCity || "Minsk,BY");
  }, [telegramToken, feedbackChatId, substitutionChatIds, adminTelegramChatId, weatherApiKey, weatherCity, settings, privateSettings]);
  const institutionDirty = reactExports.useMemo(() => {
    if (!settings) return false;
    return schoolName !== (settings.schoolName || "") || directorName !== (settings.directorName || "") || unionChairName !== (settings.unionChairName || "") || secretaryName !== (settings.secretaryName || "") || currentYear !== (settings.currentYear || "");
  }, [schoolName, directorName, unionChairName, secretaryName, currentYear, settings]);
  const scheduleDirty = reactExports.useMemo(() => {
    if (!settings) return false;
    const origSem = settings.semesterConfig || {
      firstSemesterMonths: [8, 9, 10, 11],
      secondSemesterMonths: [0, 1, 2, 3, 4]
    };
    const semChanged = JSON.stringify([...semesterConfig.firstSemesterMonths].sort()) !== JSON.stringify([...origSem.firstSemesterMonths].sort()) || JSON.stringify([...semesterConfig.secondSemesterMonths].sort()) !== JSON.stringify([...origSem.secondSemesterMonths].sort());
    const lockChanged = (settings.isScheduleLocked || false) !== isScheduleLocked;
    const teacherEditChanged = (settings.allowTeacherEdit || false) !== allowTeacherEdit;
    const eventsChanged = JSON.stringify((settings.calendarEvents || []).slice().sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title))) !== JSON.stringify(calendarEvents.slice().sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title)));
    return semChanged || lockChanged || teacherEditChanged || eventsChanged;
  }, [semesterConfig, settings, isScheduleLocked, allowTeacherEdit, calendarEvents]);
  const systemDirty = reactExports.useMemo(() => {
    if (!settings) return false;
    return (settings.sessionTimeoutMinutes ?? 30) !== sessionTimeoutMinutes || settings.nutritionLockEnabled === true !== nutritionLockEnabled || (settings.nutritionLockTime || "10:00") !== nutritionLockTime;
  }, [settings, sessionTimeoutMinutes, nutritionLockEnabled, nutritionLockTime]);
  const notificationsDirty = reactExports.useMemo(() => {
    if (!settings) return false;
    const origTemplates = settings.telegramTemplates || {
      summary: "⚡️ **ЗАМЕНЫ НА {{date}}** ⚡️\n\n{{content}}",
      teacherNotification: "🔔 **Вам назначена замена!**\n📅 {{date}}\n\n{{content}}\n\nПожалуйста, ознакомьтесь с деталями.",
      teacherSummary: "🔔 **Ваши замены на {{date}}**\n\n{{content}}Пожалуйста, ознакомьтесь с деталями."
    };
    const origAnnouncement = settings.adminAnnouncement || {
      message: "",
      active: false};
    return templates.summary !== origTemplates.summary || templates.teacherNotification !== origTemplates.teacherNotification || templates.teacherSummary !== origTemplates.teacherSummary || announcement.message !== origAnnouncement.message || announcement.active !== origAnnouncement.active;
  }, [templates, announcement, settings]);
  const saveIntegrations = reactExports.useCallback(async () => {
    setIsSavingSection("integrations");
    try {
      await saveStaticData({
        settings: {
          ...settings,
          feedbackChatId,
          adminTelegramChatId,
          weatherCity,
          weatherApiKey,
          telegramTemplates: {
            ...settings.telegramTemplates || {
              summary: "",
              teacherNotification: "",
              teacherSummary: ""
            },
            substitutionChatIds
          }
        },
        privateSettings: {
          ...privateSettings,
          telegramToken,
          weatherApiKey
        }
      });
      addToast({ type: "success", title: "Сохранено", message: "Настройки интеграций обновлены" });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось сохранить" });
    } finally {
      setIsSavingSection(null);
    }
  }, [settings, privateSettings, telegramToken, feedbackChatId, substitutionChatIds, adminTelegramChatId, weatherApiKey, weatherCity, saveStaticData, addToast]);
  const saveInstitution = reactExports.useCallback(async () => {
    setIsSavingSection("institution");
    try {
      await saveStaticData({
        settings: {
          ...settings,
          schoolName,
          directorName,
          unionChairName,
          secretaryName,
          currentYear: currentYear ? Number(currentYear) : void 0
        }
      });
      addToast({ type: "success", title: "Сохранено", message: "Данные учреждения обновлены" });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось сохранить" });
    } finally {
      setIsSavingSection(null);
    }
  }, [settings, schoolName, directorName, unionChairName, secretaryName, currentYear, saveStaticData, addToast]);
  const saveSchedule = reactExports.useCallback(async () => {
    setIsSavingSection("schedule");
    try {
      await saveStaticData({
        settings: {
          ...settings,
          semesterConfig,
          isScheduleLocked,
          allowTeacherEdit,
          calendarEvents
        }
      });
      addToast({ type: "success", title: "Сохранено", message: "Настройки расписания обновлены" });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось сохранить" });
    } finally {
      setIsSavingSection(null);
    }
  }, [settings, semesterConfig, isScheduleLocked, allowTeacherEdit, calendarEvents, saveStaticData, addToast]);
  const saveSystem = reactExports.useCallback(async () => {
    setIsSavingSection("system");
    try {
      await saveStaticData({
        settings: {
          ...settings,
          sessionTimeoutMinutes,
          nutritionLockEnabled,
          nutritionLockTime
        }
      });
      addToast({ type: "success", title: "Сохранено", message: "Системные настройки обновлены" });
    } catch {
      addToast({
        type: "danger",
        title: "Ошибка",
        message: "Не удалось сохранить. Проверьте интернет. Если блокировка питания — выполните SQL-миграцию nutrition_lock."
      });
    } finally {
      setIsSavingSection(null);
    }
  }, [settings, sessionTimeoutMinutes, nutritionLockEnabled, nutritionLockTime, saveStaticData, addToast]);
  const saveNotifications = reactExports.useCallback(async () => {
    setIsSavingSection("notifications");
    try {
      await saveStaticData({
        settings: {
          ...settings,
          telegramTemplates: {
            ...templates,
            substitutionChatIds: substitutionChatIds || settings.telegramTemplates?.substitutionChatIds || ""
          },
          adminAnnouncement: {
            ...announcement,
            lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
          }
        }
      });
      addToast({ type: "success", title: "Сохранено", message: "Шаблоны и объявление обновлены" });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось сохранить" });
    } finally {
      setIsSavingSection(null);
    }
  }, [settings, templates, announcement, substitutionChatIds, saveStaticData, addToast]);
  const saveWidgetAccess = reactExports.useCallback(async () => {
    setIsSavingSection("widgets");
    try {
      await saveStaticData({
        settings: {
          ...settings,
          dashboardWidgetAccess
        }
      });
      addToast({ type: "success", title: "Сохранено", message: "Права доступа к виджетам обновлены" });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось сохранить" });
    } finally {
      setIsSavingSection(null);
    }
  }, [settings, dashboardWidgetAccess, saveStaticData, addToast]);
  const handleWidgetAccessToggle = reactExports.useCallback(
    (role2, widgetId) => {
      setDashboardWidgetAccess((prev) => {
        const allowed = prev[role2] || [];
        const next = allowed.includes(widgetId) ? allowed.filter((id) => id !== widgetId) : [...allowed, widgetId];
        return {
          ...prev,
          [role2]: next
        };
      });
    },
    []
  );
  const handleExport = () => {
    const exportData = {
      settings: settings || {},
      privateSettings: privateSettings || {},
      exportedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gym-settings-${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: "success", title: "Экспорт", message: "Настройки сохранены в файл" });
  };
  const handleImport = async (file) => {
    try {
      const text = await file.text();
      const rawData = JSON.parse(text);
      const data2 = stripDangerousKeys(rawData);
      if (!data2.settings) throw new Error("Неверный формат файла");
      await saveStaticData({
        settings: { ...settings, ...data2.settings || {} },
        privateSettings: { ...privateSettings, ...data2.privateSettings || {} }
      });
      addToast({ type: "success", title: "Импорт", message: "Настройки восстановлены из файла" });
    } catch {
      addToast({ type: "danger", title: "Ошибка импорта", message: "Файл повреждён или имеет неверный формат" });
    }
  };
  const handleSaveBackupSettings = async () => {
    setIsSavingSection("system");
    try {
      await saveStaticData({
        settings: {
          ...settings,
          autoBackup,
          backupTime
        }
      });
      addToast({ type: "success", title: "Сохранено", message: "Настройки бэкапа обновлены" });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось сохранить" });
    } finally {
      setIsSavingSection(null);
    }
  };
  const handleReset = async () => {
    setConfirmResetOpen(false);
    const defaultSettings = INITIAL_DATA.settings;
    const defaultPrivate = INITIAL_DATA.privateSettings;
    try {
      await saveStaticData({
        settings: {
          ...settings,
          telegramToken: defaultSettings.telegramToken,
          feedbackChatId: defaultSettings.feedbackChatId,
          adminTelegramChatId: defaultSettings.adminTelegramChatId,
          weatherCity: defaultSettings.weatherCity,
          schoolName: defaultSettings.schoolName,
          directorName: defaultSettings.directorName,
          unionChairName: defaultSettings.unionChairName,
          secretaryName: defaultSettings.secretaryName,
          currentYear: defaultSettings.currentYear,
          semesterConfig: defaultSettings.semesterConfig,
          telegramTemplates: defaultSettings.telegramTemplates,
          adminAnnouncement: defaultSettings.adminAnnouncement,
          bellPresets: defaultSettings.bellPresets
        },
        privateSettings: defaultPrivate
      });
      addToast({ type: "success", title: "Сброс", message: "Настройки сброшены к значениям по умолчанию" });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось сбросить настройки" });
    }
  };
  if (!settings) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-full flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Loader", size: 32, className: "animate-spin text-indigo-600" }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "h-full flex flex-col max-w-7xl mx-auto w-full", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shrink-0 mb-4 app-mobile-page-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Settings", className: "text-indigo-600 dark:text-indigo-400" }),
        "Настройки"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500 dark:text-slate-400 text-sm mt-1", children: "Управление интеграциями, данными учреждения, расписанием и уведомлениями" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-hidden flex flex-col lg:flex-row gap-6 min-h-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "lg:w-64 shrink-0 overflow-y-auto overflow-x-hidden lg:overflow-x-visible", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:sticky lg:top-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { className: "flex flex-wrap lg:flex-col gap-2 pb-2 lg:pb-0", children: visibleSections.map((section) => {
        const isActive = activeSection === section.id;
        const hasDirty = section.id === "integrations" && integrationsDirty || section.id === "institution" && institutionDirty || section.id === "schedule" && scheduleDirty || section.id === "notifications" && notificationsDirty || section.id === "system" && systemDirty;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            onClick: () => setActiveSection(section.id),
            className: `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex-shrink-0 lg:flex-shrink ${isActive ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 shadow-sm" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: section.icon, size: 18 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: section.label }),
              hasDirty && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-auto w-2 h-2 rounded-full bg-amber-500" })
            ]
          },
          section.id
        );
      }) }) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0 overflow-y-auto space-y-6 pr-1 pb-4", children: [
        activeSection === "integrations" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          SectionCard,
          {
            title: "Интеграции",
            icon: "Plug",
            description: "Telegram-бот, погода и внешние сервисы",
            isDirty: integrationsDirty,
            onSave: saveIntegrations,
            isSaving: isSavingSection === "integrations",
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Bot Token" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    PasswordInput,
                    {
                      value: telegramToken,
                      onChange: setTelegramToken,
                      placeholder: "123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400 mt-1", children: "Токен от @BotFather. Используется для отправки уведомлений." })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Chat ID для обратной связи" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    PasswordInput,
                    {
                      value: feedbackChatId,
                      onChange: setFeedbackChatId,
                      placeholder: "-100123456789 или 123456789"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400 mt-1", children: "Сюда уходит только «Обратная связь» с рабочего стола, не бланк замен." })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Chat ID для замен (фото)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "textarea",
                    {
                      value: substitutionChatIds,
                      onChange: (e) => setSubstitutionChatIds(e.target.value),
                      rows: 3,
                      placeholder: "-1001234567890\n123456789",
                      className: "w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm font-mono outline-none focus:border-indigo-500"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400 mt-1", children: "Куда кнопки Telegram на страницах замен и режимов звонков шлют картинки. Несколько ID — с новой строки или через запятую: себе и в общий чат учителей. Бот должен быть участником группы." })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Telegram Chat ID администратора" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    PasswordInput,
                    {
                      value: adminTelegramChatId,
                      onChange: setAdminTelegramChatId,
                      placeholder: "123456789"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400 mt-1", children: "Личный ID администратора для системных уведомлений." })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "OpenWeatherMap API Key" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    PasswordInput,
                    {
                      value: weatherApiKey,
                      onChange: setWeatherApiKey,
                      placeholder: "b6907d28..."
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400 mt-1", children: "Ключ для отображения погоды на рабочем столе." })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Город" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "text",
                      value: weatherCity,
                      onChange: (e) => setWeatherCity(e.target.value),
                      placeholder: "Minsk,BY",
                      className: "w-full border border-slate-200 dark:border-slate-600 p-3 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
                    }
                  )
                ] })
              ] })
            ] })
          }
        ),
        activeSection === "institution" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          SectionCard,
          {
            title: "Данные учреждения",
            icon: "Building",
            description: "Информация для документов и печатных форм",
            isDirty: institutionDirty,
            onSave: saveInstitution,
            isSaving: isSavingSection === "institution",
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Название школы" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "text",
                    value: schoolName,
                    onChange: (e) => setSchoolName(e.target.value),
                    placeholder: "ГУО «Гимназия №22 г.Минска»",
                    className: "w-full border border-slate-200 dark:border-slate-600 p-3 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Директор" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "text",
                      value: directorName,
                      onChange: (e) => setDirectorName(e.target.value),
                      placeholder: "Н.В.Кисель",
                      className: "w-full border border-slate-200 dark:border-slate-600 p-3 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Пред. Профкома" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "text",
                      value: unionChairName,
                      onChange: (e) => setUnionChairName(e.target.value),
                      placeholder: "Ю.Г.Миханова",
                      className: "w-full border border-slate-200 dark:border-slate-600 p-3 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Секретарь" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "text",
                      value: secretaryName,
                      onChange: (e) => setSecretaryName(e.target.value),
                      placeholder: "Е.К.Шунто",
                      className: "w-full border border-slate-200 dark:border-slate-600 p-3 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Год (для документов)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "number",
                      value: currentYear,
                      onChange: (e) => setCurrentYear(
                        e.target.value === "" ? "" : Number(e.target.value)
                      ),
                      placeholder: "2026",
                      min: 2e3,
                      max: 2100,
                      className: "w-full border border-slate-200 dark:border-slate-600 p-3 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
                    }
                  )
                ] })
              ] })
            ] })
          }
        ),
        activeSection === "schedule" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          SectionCard,
          {
            title: "Расписание",
            icon: "Calendar",
            description: "Семестры и пресеты звонков",
            isDirty: scheduleDirty,
            onSave: saveSchedule,
            isSaving: isSavingSection === "schedule",
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Calendar", size: 16 }),
                  "Распределение месяцев по семестрам"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  SemesterConfig,
                  {
                    firstSemesterMonths: semesterConfig.firstSemesterMonths,
                    secondSemesterMonths: semesterConfig.secondSemesterMonths,
                    onChange: (first, second) => setSemesterConfig({ firstSemesterMonths: first, secondSemesterMonths: second })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-4 border-t border-slate-100 dark:border-slate-700", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Bell", size: 16 }),
                  "Пресеты звонков"
                ] }),
                bellPresets.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-400", children: "Нет сохранённых пресетов." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: bellPresets.map((preset) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    className: "flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-slate-700 dark:text-slate-200", children: preset.name }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-400", children: [
                          preset.bells.length,
                          " записей"
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-slate-400", children: [
                        "ID: ",
                        preset.id
                      ] })
                    ]
                  },
                  preset.id
                )) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-slate-400 mt-2", children: [
                  "Полноценное редактирование пресетов доступно в разделе",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "#/bells", className: "text-indigo-600 dark:text-indigo-400 underline", children: "Звонки" }),
                  "."
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-4 border-t border-slate-100 dark:border-slate-700", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Lock", size: 16 }),
                  "Безопасность"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-3 cursor-pointer group", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: `relative w-11 h-6 rounded-full transition-colors ${isScheduleLocked ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-600"}`,
                      onClick: () => setIsScheduleLocked(!isScheduleLocked),
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: `absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${isScheduleLocked ? "translate-x-5" : "translate-x-0"}`
                        }
                      )
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-slate-700 dark:text-slate-300", children: "Заблокировать редактирование расписания" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-400", children: "При включении никто не сможет менять уроки, пока админ не разблокирует" })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-3 cursor-pointer group mt-4", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: `relative w-11 h-6 rounded-full transition-colors ${allowTeacherEdit ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-600"}`,
                      onClick: () => setAllowTeacherEdit(!allowTeacherEdit),
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: `absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${allowTeacherEdit ? "translate-x-5" : "translate-x-0"}`
                        }
                      )
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-slate-700 dark:text-slate-300", children: "Разрешить учителям редактировать расписание" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-400", children: "Учитель сможет самостоятельно вносить изменения в расписание уроков" })
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-4 border-t border-slate-100 dark:border-slate-700", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Gift", size: 16 }),
                  "Праздники и события"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400 mb-3", children: "Отображаются в школьном календаре и на виджете рабочего стола." }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarEventsEditor, { events: calendarEvents, onChange: setCalendarEvents })
              ] })
            ] })
          }
        ),
        activeSection === "notifications" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          SectionCard,
          {
            title: "Уведомления",
            icon: "MessageSquare",
            description: "Шаблоны Telegram и доска объявлений",
            isDirty: notificationsDirty,
            onSave: saveNotifications,
            isSaving: isSavingSection === "notifications",
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-8", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Send", size: 16 }),
                  "Шаблоны сообщений Telegram"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(TelegramTemplateEditor, { templates, onChange: setTemplates })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-6 border-t border-slate-100 dark:border-slate-700", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Bell", size: 16 }),
                  "Доска объявлений"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400 mb-3", children: "Сообщение отобразится на рабочем столе всех пользователей." }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "textarea",
                  {
                    value: announcement.message,
                    onChange: (e) => setAnnouncement({ ...announcement, message: e.target.value }),
                    rows: 4,
                    className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500 resize-none",
                    placeholder: "Например: Срочный педсовет сегодня в 14:00..."
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mt-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-3 cursor-pointer", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        className: `w-12 h-6 rounded-full p-1 transition-colors ${announcement.active ? "bg-indigo-500" : "bg-slate-300 dark:bg-slate-600"}`,
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "div",
                          {
                            className: `w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${announcement.active ? "translate-x-6" : "translate-x-0"}`
                          }
                        )
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "checkbox",
                        className: "hidden",
                        checked: announcement.active,
                        onChange: () => setAnnouncement((prev) => ({ ...prev, active: !prev.active }))
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-bold text-slate-700 dark:text-slate-300", children: "Активно" })
                  ] }),
                  announcement.lastUpdated && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-slate-400", children: [
                    "Обновлено: ",
                    formatDateEuropean(announcement.lastUpdated)
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-6 border-t border-slate-100 dark:border-slate-700", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Megaphone", size: 16 }),
                  "Всплывающее уведомление"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400 mb-3", children: "Красивое уведомление с эмодзи и разметкой. Каждый пользователь увидит его один раз после публикации." }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5", children: "Заголовок" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "text",
                        value: appAnnouncement.title || "",
                        onChange: (e) => setAppAnnouncement({ ...appAnnouncement, title: e.target.value }),
                        className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                        placeholder: "🎉 Важная новость"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5", children: "Текст уведомления" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "textarea",
                      {
                        value: appAnnouncement.message,
                        onChange: (e) => setAppAnnouncement({ ...appAnnouncement, message: e.target.value }),
                        rows: 6,
                        className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500 resize-none",
                        placeholder: "Например: **Срочный педсовет** сегодня в 14:00!\\n- Пункт 1\\n- Пункт 2"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1.5 text-[10px] text-slate-400", children: "Поддерживается: **жирный**, *курсив*, - списки, 1. нумерация, [ссылка](https://...), эмодзи." })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5", children: "Предпросмотр" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 p-4 text-sm text-slate-800 dark:text-slate-200", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("h5", { className: "font-bold text-base mb-2", children: appAnnouncement.title || "Уведомление" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: "whitespace-pre-wrap",
                          dangerouslySetInnerHTML: {
                            __html: appAnnouncement.message ? formatAnnouncement(appAnnouncement.message) : '<p class="text-slate-400 italic">Текст уведомления...</p>'
                          }
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          const now = (/* @__PURE__ */ new Date()).toISOString();
                          const next = {
                            ...appAnnouncement,
                            title: appAnnouncement.title || "Уведомление",
                            active: true,
                            publishedAt: now,
                            lastUpdated: now
                          };
                          setAppAnnouncement(next);
                          saveStaticData({
                            settings: {
                              ...settings,
                              appAnnouncement: next
                            }
                          });
                          addToast({
                            type: "success",
                            title: "Опубликовано",
                            message: "Всплывающее уведомление опубликовано."
                          });
                        },
                        className: "px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 transition",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Send", size: 16 }),
                          appAnnouncement.publishedAt ? "Переопубликовать" : "Опубликовать"
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          const next = {
                            ...appAnnouncement,
                            active: false,
                            lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
                          };
                          setAppAnnouncement(next);
                          saveStaticData({
                            settings: {
                              ...settings,
                              appAnnouncement: next
                            }
                          });
                          addToast({
                            type: "info",
                            title: "Снято с публикации",
                            message: "Всплывающее уведомление снято с публикации."
                          });
                        },
                        className: "px-4 py-2.5 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl font-bold text-sm text-slate-700 dark:text-slate-300 transition",
                        children: "Снять с публикации"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-xs text-slate-500 dark:text-slate-400", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "Статус:",
                      " ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: `font-bold ${appAnnouncement.active ? "text-emerald-600 dark:text-emerald-400" : "text-slate-600 dark:text-slate-400"}`,
                          children: appAnnouncement.active ? "Опубликовано" : "Черновик"
                        }
                      )
                    ] }),
                    appAnnouncement.publishedAt && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "Опубликовано:",
                      " ",
                      formatDateEuropean(appAnnouncement.publishedAt)
                    ] })
                  ] })
                ] })
              ] })
            ] })
          }
        ),
        activeSection === "widgets" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          SectionCard,
          {
            title: "Доступ к виджетам",
            icon: "Layout",
            description: "Выберите, какие виджеты доступны пользователям каждой роли",
            isDirty: widgetAccessDirty,
            onSave: saveWidgetAccess,
            isSaving: isSavingSection === "widgets",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "min-w-full text-sm text-slate-700 dark:text-slate-300 border-separate border-spacing-0 w-full", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-slate-100 dark:bg-slate-800", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3 text-left font-bold", children: "Виджет" }),
                  DASHBOARD_WIDGET_ROLES.map((role2) => /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3 text-center font-bold capitalize", children: role2 }, role2))
                ] }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: DASHBOARD_WIDGETS.map((widget) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t border-slate-200 dark:border-slate-700", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 font-medium text-slate-700 dark:text-slate-200", children: widget.label }),
                  DASHBOARD_WIDGET_ROLES.map((role2) => /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "inline-flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: dashboardWidgetAccess[role2].includes(widget.id),
                      onChange: () => handleWidgetAccessToggle(role2, widget.id),
                      className: "h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                    }
                  ) }) }, `${role2}-${widget.id}`))
                ] }, widget.id)) })
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400 mt-4", children: "Настройки действуют на всех пользователей выбранной роли." })
            ]
          }
        ),
        activeSection === "users" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(UsersManagement, {}) }),
        activeSection === "organizations" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(OrganizationsManagement, {}) }),
        activeSection === "system" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArchiveYearSection, {}),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Shield", size: 20 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Автоматический бэкап" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400", children: "Отправка резервной копии в Telegram" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              BackupControls,
              {
                settings,
                privateSettings,
                backupPayload: JSON.stringify(data),
                organizationId,
                autoBackup,
                backupTime,
                onAutoBackupChange: setAutoBackup,
                onBackupTimeChange: setBackupTime,
                onSave: handleSaveBackupSettings,
                isSaving: isSavingSection === "system"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-3 mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Download", size: 20 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Резервная копия настроек" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-1.5 py-0.5 rounded-full", children: "Только настройки" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400", children: "Экспорт и импорт системных настроек, ключей API и шаблонов" })
              ] })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  onClick: handleExport,
                  className: "px-4 py-2.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 rounded-xl font-bold text-sm hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition flex items-center justify-center gap-2",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Download", size: 16 }),
                    "Экспортировать настройки"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "px-4 py-2.5 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-600 transition flex items-center justify-center gap-2 cursor-pointer border border-slate-200 dark:border-slate-600", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Upload", size: 16 }),
                "Импортировать настройки",
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "file",
                    accept: ".json",
                    className: "hidden",
                    onChange: (e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImport(file);
                      e.currentTarget.value = "";
                    }
                  }
                )
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-3 mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Database", size: 20 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Полная копия базы данных" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-bold bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 px-1.5 py-0.5 rounded-full", children: "Вся база данных" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400", children: "Сохранение и восстановление всех данных: расписаний, замен, питания, пропусков, справочников (учителя, классы, предметы)" })
              ] })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  onClick: () => {
                    const { privateSettings: _, ...exportData } = fullAppData;
                    dbService.exportJson(exportData);
                  },
                  className: "px-4 py-2.5 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 rounded-xl font-bold text-sm hover:bg-purple-100 dark:hover:bg-purple-900/40 transition flex items-center justify-center gap-2",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Download", size: 16 }),
                    "Экспортировать всю БД"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "px-4 py-2.5 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-600 transition flex items-center justify-center gap-2 cursor-pointer border border-slate-200 dark:border-slate-600", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Upload", size: 16 }),
                "Восстановить всю БД из JSON",
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "file",
                    ref: dbFileInputRef,
                    accept: ".json",
                    className: "hidden",
                    onChange: handleFullImport
                  }
                )
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Clock", size: 20 }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Безопасность сессии" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400", children: "Автоматический выход при бездействии" })
                ] })
              ] }),
              systemDirty && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-lg border border-amber-100 dark:border-amber-900", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" }),
                "Изменено"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center gap-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 space-y-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 cursor-pointer select-none", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: sessionTimeoutMinutes <= 0,
                      onChange: (e) => setSessionTimeoutMinutes(e.target.checked ? 0 : 30),
                      className: "w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: "Отключить таймаут сессии" })
                ] }),
                sessionTimeoutMinutes > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Таймаут бездействия, мин" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "number",
                      min: 1,
                      max: 120,
                      value: sessionTimeoutMinutes,
                      onChange: (e) => setSessionTimeoutMinutes(
                        Math.max(1, Math.min(120, Number(e.target.value) || 1))
                      ),
                      className: "w-full sm:w-40 border border-slate-200 dark:border-slate-600 p-2.5 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400 mt-1", children: "Через указанное время неактивности пользователь будет автоматически разлогинен." })
                ] }),
                sessionTimeoutMinutes <= 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400", children: "Автоматический выход при бездействии отключён. Сессия останется активной, пока пользователь не выйдет сам." })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  onClick: saveSystem,
                  disabled: !systemDirty || isSavingSection === "system",
                  className: `px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition shrink-0 ${systemDirty && isSavingSection !== "system" ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: isSavingSection === "system" ? "Loader" : "Save", size: 16, className: isSavingSection === "system" ? "animate-spin" : "" }),
                    isSavingSection === "system" ? "Сохранение..." : "Сохранить"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 pt-5 border-t border-slate-100 dark:border-slate-700", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Coffee", size: 20 }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Блокировка питания" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400", children: "После указанного времени дня нельзя менять данные (админ всегда может)" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end gap-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 cursor-pointer select-none", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: nutritionLockEnabled,
                      onChange: (e) => setNutritionLockEnabled(e.target.checked),
                      className: "w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: "Включить блокировку" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5", children: "Время (после него день закрыт)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    DateInput,
                    {
                      type: "time",
                      value: nutritionLockTime,
                      onChange: (v) => setNutritionLockTime(v || "10:00"),
                      disabled: !nutritionLockEnabled,
                      className: "w-full sm:w-40 border border-slate-200 dark:border-slate-600 p-2.5 rounded-xl text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500 disabled:opacity-50"
                    }
                  )
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileText", size: 20 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Журнал действий" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400", children: "Кто и когда изменял данные" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(AuditLogViewer, {})
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "AlertTriangle", size: 20 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Сброс настроек" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400", children: "Вернуть все настройки к значениям по умолчанию" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                onClick: () => setConfirmResetOpen(true),
                className: "px-4 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/40 transition flex items-center gap-2 border border-red-100 dark:border-red-900",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "RotateCcw", size: 16 }),
                  "Сбросить к значениям по умолчанию"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "HardDrive", size: 20 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-slate-800 dark:text-white text-base", children: "Локальный кэш" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400", children: "Очистка устаревших данных из браузера" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                onClick: () => {
                  if (window.confirm("Очистить локальный кэш? Данные в облаке останутся, но после очистки потребуется повторная загрузка.")) {
                    safeLocalStorageRemove(localBackupKey(organizationId));
                    safeLocalStorageRemove(LOCAL_BACKUP_KEY_BASE);
                    safeLocalStorageRemove(syncQueueKey(organizationId));
                    safeLocalStorageRemove(SYNC_QUEUE_KEY_BASE);
                    safeLocalStorageRemove("gym_calendar_events");
                    addToast({ type: "success", title: "Кэш очищен", message: "Локальные данные удалены" });
                  }
                },
                className: "px-4 py-2.5 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 rounded-xl font-bold text-sm hover:bg-orange-100 dark:hover:bg-orange-900/40 transition flex items-center gap-2 border border-orange-100 dark:border-orange-900",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 16 }),
                  "Очистить локальный кэш"
                ]
              }
            )
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfirmModal,
      {
        isOpen: confirmResetOpen,
        title: "Сбросить все настройки?",
        message: "Это действие вернёт все настройки к начальным значениям. Данные справочников, расписания и замен не пострадают. Рекомендуется предварительно сделать экспорт.",
        confirmText: "Сбросить",
        danger: true,
        onConfirm: handleReset,
        onCancel: () => setConfirmResetOpen(false)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Modal,
      {
        isOpen: importReportOpen,
        onClose: () => setImportReportOpen(false),
        title: "Пропущенные строки импорта",
        maxWidth: "max-w-2xl",
        footer: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => setImportReportOpen(false),
            className: "w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition",
            children: "Понятно"
          }
        ),
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-slate-600 dark:text-slate-300 mb-4", children: [
            "Эти строки не были импортированы из-за ссылок на отсутствующие данные. Всего пропущено: ",
            skippedImportRows.length,
            "."
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: skippedImportRows.map((row, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "p-3 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-900/10",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 mb-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-bold text-slate-800 dark:text-white", children: row.type === "schedule" ? `Урок (${row.semester}-е полугодие)` : `Замена${row.date ? ` от ${formatDateEuropean(row.date)}` : ""}` }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("code", { className: "text-xs text-slate-500 dark:text-slate-400 break-all", children: [
                    "ID: ",
                    row.id
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-amber-800 dark:text-amber-300", children: row.reason })
              ]
            },
            `${row.type}-${row.id}-${index}`
          )) })
        ]
      }
    )
  ] });
};
const BackupControls = ({
  settings,
  privateSettings,
  backupPayload,
  organizationId,
  autoBackup,
  backupTime,
  onAutoBackupChange,
  onBackupTimeChange,
  onSave,
  isSaving
}) => {
  const { addToast } = useToast();
  const [isBackingUp, setIsBackingUp] = reactExports.useState(false);
  const handleBackupNow = async () => {
    setIsBackingUp(true);
    try {
      const data = (backupPayload && backupPayload.length > 2 ? backupPayload : null) || safeLocalStorageGet(localBackupKey(organizationId)) || safeLocalStorageGet(LOCAL_BACKUP_KEY_BASE);
      if (!data) {
        addToast({ type: "warning", title: "Бэкап", message: "Нет данных для бэкапа" });
        return;
      }
      const fileName = `gymnasium_backup_${formatDateISO()}.json`;
      const blob = new Blob([data], { type: "application/json" });
      const file = new File([blob], fileName, { type: "application/json" });
      const canShareFiles = typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
      if (isInsideTelegram() && canShareFiles) {
        try {
          await navigator.share({ files: [file], title: fileName });
        } catch (shareErr) {
          if (shareErr.name !== "AbortError") {
            logger.warn("Backup share failed", shareErr);
          }
        }
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      if (privateSettings.telegramToken && settings.feedbackChatId) {
        const formData = new FormData();
        formData.append("chat_id", settings.feedbackChatId);
        formData.append("caption", `Бэкап ${formatDateEuropean(/* @__PURE__ */ new Date())}`);
        formData.append("document", file);
        const tgRes = await fetch(
          `https://api.telegram.org/bot${privateSettings.telegramToken}/sendDocument`,
          { method: "POST", body: formData }
        );
        if (!tgRes.ok) {
          addToast({
            type: "warning",
            title: "Бэкап",
            message: "Файл сформирован, но отправка в Telegram не удалась"
          });
        } else {
          addToast({ type: "success", title: "Бэкап", message: "Файл сохранён и отправлен в Telegram" });
        }
      } else {
        addToast({ type: "success", title: "Бэкап", message: "Файл сохранён" });
      }
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось создать бэкап" });
    } finally {
      setIsBackingUp(false);
    }
  };
  const dirty = (settings.autoBackup || false) !== autoBackup || (settings.backupTime || "02:00") !== backupTime;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: `relative w-11 h-6 rounded-full transition-colors cursor-pointer ${autoBackup ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-600"}`,
          onClick: () => onAutoBackupChange(!autoBackup),
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: `absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${autoBackup ? "translate-x-5" : "translate-x-0"}`
            }
          )
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-slate-700 dark:text-slate-300", children: "Автоматический бэкап" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-400", children: "Каждый день в указанное время" })
      ] })
    ] }),
    autoBackup && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-bold text-slate-700 dark:text-slate-300", children: "Время:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        DateInput,
        {
          type: "time",
          value: backupTime,
          onChange: onBackupTimeChange,
          className: "border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3 pt-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: handleBackupNow,
          disabled: isBackingUp,
          className: "px-4 py-2.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 rounded-xl font-bold text-sm hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition flex items-center gap-2 disabled:opacity-50",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: isBackingUp ? "Loader" : "Download", size: 16, className: isBackingUp ? "animate-spin" : "" }),
            isBackingUp ? "Создание..." : "Создать бэкап сейчас"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: onSave,
          disabled: !dirty || isSaving,
          className: `px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition ${dirty && !isSaving ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: isSaving ? "Loader" : "Save", size: 16, className: isSaving ? "animate-spin" : "" }),
            isSaving ? "Сохранение..." : "Сохранить настройки"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-400", children: "Автобэкап отправляется только в Telegram без сохранения на устройство. Ручной бэкап — скачивает файл и отправляет в Telegram (если настроен)." })
  ] });
};
const AuditLogViewer = () => {
  const [entries, setEntries] = reactExports.useState([]);
  const [isLoading, setIsLoading] = reactExports.useState(false);
  const [viewOrganizationId, setViewOrganizationId] = reactExports.useState("");
  const { addToast } = useToast();
  const { organizationId, organizations, isSuperAdmin } = useAuth();
  const effectiveOrgFilter = isSuperAdmin ? viewOrganizationId || null : organizationId;
  const clearOrgFilter = isSuperAdmin ? viewOrganizationId ? viewOrganizationId : null : organizationId;
  const fetchEntries = reactExports.useCallback(async () => {
    setIsLoading(true);
    try {
      const logs = await auditLog.getEntries(100, effectiveOrgFilter);
      setEntries(logs);
    } catch (e) {
      logger.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [effectiveOrgFilter]);
  reactExports.useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);
  const actionLabels = {
    create: "Создание",
    update: "Изменение",
    delete: "Удаление",
    import: "Импорт",
    export: "Экспорт",
    apply: "Применение"
  };
  const entityLabels = {
    schedule: "Расписание",
    substitution: "Замена",
    teacher: "Учитель",
    class: "Класс",
    room: "Кабинет",
    subject: "Предмет",
    settings: "Настройки",
    bells: "Звонки",
    duty: "Дежурство",
    nutrition: "Питание",
    absenteeism: "Пропуски",
    user: "Пользователь",
    organization: "Организация"
  };
  const actionDescriptions = {
    create: "Создан новый объект",
    update: "Объект изменён",
    delete: "Объект удалён",
    import: "Выполнен импорт данных",
    export: "Выполнен экспорт данных",
    apply: "Настройки применены"
  };
  const handleRefresh = () => fetchEntries();
  const handleExportJson = async () => {
    setIsLoading(true);
    try {
      const all = await auditLog.getEntries(200, effectiveOrgFilter);
      const blob = new Blob([JSON.stringify(all, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `audit_log_${formatDateISO()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast({ type: "success", title: "Экспорт", message: "Журнал действий сохранён в JSON" });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось экспортировать журнал" });
    } finally {
      setIsLoading(false);
    }
  };
  const handleExportExcel = async () => {
    setIsLoading(true);
    try {
      const all = await auditLog.getEntries(200, effectiveOrgFilter);
      if (all.length === 0) {
        addToast({ type: "warning", title: "Журнал пуст", message: "Нет данных для экспорта" });
        return;
      }
      const BOM = "\uFEFF";
      const headers = ["Дата", "Время", "Пользователь", "Роль", "Действие", "Тип объекта", "Название объекта", "Подробное описание"];
      const rows = all.map((e) => {
        const dt = new Date(e.timestamp);
        const date = formatDateEuropean(dt);
        const time = formatTimeHM(dt) + `:${String(dt.getSeconds()).padStart(2, "0")}`;
        const action = actionLabels[e.action] || e.action;
        const entity = entityLabels[e.entityType || ""] || e.entityType || "";
        const baseDesc = actionDescriptions[e.action] || e.action;
        const fullDesc = [
          baseDesc,
          e.entityName ? `Объект: «${e.entityName}»` : "",
          e.details ? `Детали: ${e.details}` : ""
        ].filter(Boolean).join(". ");
        return [date, time, e.userEmail, e.userRole, action, entity, e.entityName || "", fullDesc].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";");
      });
      const csv = BOM + [headers.map((h) => `"${h}"`).join(";"), ...rows].join("\r\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `audit_log_${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast({ type: "success", title: "Экспорт в Excel", message: `Выгружено ${all.length} записей` });
    } catch {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось экспортировать журнал" });
    } finally {
      setIsLoading(false);
    }
  };
  const handleClear = async () => {
    const scope = clearOrgFilter == null ? "все записи во всех организациях" : `записи выбранной организации`;
    if (!window.confirm(`Очистить журнал (${scope})? Это действие необратимо.`)) return;
    setIsLoading(true);
    try {
      await auditLog.clear(clearOrgFilter);
      setEntries([]);
      const remaining = await auditLog.getEntries(20, effectiveOrgFilter);
      if (remaining.length > 0) {
        setEntries(remaining);
        addToast({
          type: "warning",
          title: "Частично очищено",
          message: `В облаке ещё ${remaining.length}+ записей. Проверьте права RLS на таблицу audit_log (DELETE для admin/superadmin).`
        });
      } else {
        addToast({ type: "success", title: "Журнал очищен", message: "Записи удалены из облака и с устройства" });
      }
    } catch (e) {
      addToast({
        type: "danger",
        title: "Ошибка очистки",
        message: e.message || "Не удалось очистить журнал в облаке"
      });
      await fetchEntries();
    } finally {
      setIsLoading(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2 mb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: handleRefresh,
          disabled: isLoading,
          className: "px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition flex items-center gap-1.5 disabled:opacity-50",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: isLoading ? "Loader" : "RefreshCw", size: 12, className: isLoading ? "animate-spin" : "" }),
            " Обновить"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: handleExportJson,
          disabled: isLoading,
          className: "px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition flex items-center gap-1.5 disabled:opacity-50",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Download", size: 12 }),
            " Скачать JSON"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: handleExportExcel,
          disabled: isLoading,
          className: "px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-bold hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition flex items-center gap-1.5 disabled:opacity-50",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", size: 12 }),
            " Экспорт в Excel"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: handleClear,
          disabled: isLoading,
          className: "px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-xs font-bold hover:bg-red-200 dark:hover:bg-red-900/50 transition flex items-center gap-1.5 ml-auto disabled:opacity-50",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 12 }),
            " Очистить журнал"
          ]
        }
      )
    ] }),
    isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: "Организация:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: viewOrganizationId,
          onChange: (e) => setViewOrganizationId(e.target.value),
          className: "px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-dark-700 text-sm focus:ring-2 focus:ring-indigo-500 outline-none",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Все организации" }),
            organizations.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: o.id, children: o.name }, o.id))
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-64 overflow-y-auto custom-scrollbar border border-slate-100 dark:border-slate-700 rounded-xl relative", children: isLoading && entries.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-12 text-center text-sm text-slate-400 flex flex-col items-center justify-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Loader", size: 32, className: "animate-spin text-indigo-600 mb-2" }),
      "Загрузка журнала..."
    ] }) : entries.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 text-center text-sm text-slate-400", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileText", size: 32, className: "mx-auto mb-2 opacity-30" }),
      "Журнал пуст"
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-800 sticky top-0 z-10", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap", children: "Дата/Время" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400", children: "Пользователь" }),
        isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400", children: "Организация" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400", children: "Действие" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400", children: "Объект" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400", children: "Подробности" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: entries.map((entry) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-slate-50 dark:hover:bg-slate-800/50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs", children: formatDateTimeEuropean(entry.timestamp) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2 text-slate-600 dark:text-slate-300 truncate max-w-[120px] text-xs", title: entry.userEmail, children: entry.userEmail }),
        isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2 text-slate-500 dark:text-slate-400 text-xs truncate max-w-[120px]", children: organizations.find((o) => o.id === entry.organizationId)?.name || "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[10px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap ${entry.action === "delete" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : entry.action === "create" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : entry.action === "import" ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"}`, children: actionLabels[entry.action] || entry.action }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-3 py-2 text-slate-600 dark:text-slate-300 text-xs", children: [
          entityLabels[entry.entityType || ""] || entry.entityType || "",
          entry.entityName && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-slate-400 ml-1", children: [
            "«",
            entry.entityName,
            "»"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2 text-slate-400 dark:text-slate-500 text-xs max-w-[180px]", title: entry.details, children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-clamp-1", children: entry.details || "—" }) })
      ] }, entry.id)) })
    ] }) })
  ] });
};

export { SettingsPage };
