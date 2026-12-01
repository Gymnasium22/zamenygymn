import { U as DayOfWeek, x as DAYS, r as reactExports, l as SHIFT_PERIODS, j as jsxRuntimeExports, I as Icon, S as Shift, M as Modal, V as BarChart, _ as __vitePreload, n as exportService, W as reactDomExports, u as useStaticData, a as useScheduleData, b as useToast, e as formatDateISO, X as getActiveSemester, Y as shiftHasExportableSubs, D as DateInput, Z as SubstitutionReportHeader, $ as SubstitutionReportFooter, a0 as SubstitutionExportSheet, s as logger, a1 as escapeHtml, a2 as sanitizeColor, m as React, a3 as parseDateSafe, a4 as isRoomSubstitution, a5 as formatMonthLong, f as formatDateEuropean, a6 as formatRoomArrow, a7 as roomLabel } from './index-9oVu6tYg.js';
import { f as filterSubstitutionsByMonth, a as formatReplacementStatuses } from './substitutionReporting-KvSr-GO8.js';

const DEFAULT_UNKNOWN_DIFFICULTY = 6;
const DIFFICULTY_BY_SUBJECT_NAME = [
  [/математ|алгебр|геометр/i, 12],
  // Математика
  [/иностранн|английск|немецк|французск|испанск/i, 11],
  // Иностранный язык
  [/русск(ий|ого)?\s+язык|рус\.?\s*яз/i, 10],
  // Русский язык
  [/белорусск(ий|ого)?\s+язык|бел\.?\s*яз/i, 10],
  // Белорусский язык
  [/национального\s+меньшинства/i, 10],
  // Язык национального меньшинства
  [/физик/i, 9],
  // Физика
  [/хими/i, 9],
  // Химия
  [/информатик/i, 8],
  // Информатика
  [/астроном/i, 8],
  // Астрономия
  [/биолог/i, 8],
  // Биология
  [/всемирн.*истор/i, 7],
  // Всемирная история
  [/история\s+беларуси/i, 7],
  // История Беларуси
  [/обществовед/i, 7],
  // Обществоведение
  [/белорусск\w*\s+литератур/i, 6],
  // Белорусская литература
  [/русск\w*\s+литератур/i, 6],
  // Русская литература
  [/литература\s+национального\s+меньшинства/i, 6],
  // Литература национального меньшинства
  [/географ/i, 6],
  // География
  [/человек\s+и\s+мир/i, 5],
  // Человек и мир
  [/искусств|отечественная\s+и\s+мировая\s+художественная\s+культура|мхк/i, 4],
  // Искусство (ОМХК)
  [/основы\s+безопасности\s+жизнедеятельности|обж/i, 4],
  // ОБЖ
  [/черчен/i, 4],
  // Черчение
  [/труд|технолог|трудовое\s+обучение/i, 4],
  // Трудовое обучение
  [/физкультур\s+и\s+здоров|физическая\s+культура\s+и\s+здоровье/i, 3],
  // Физическая культура и здоровье
  [/допризывн|медицинск\s+подготов/i, 3]
  // Допризывная и медицинская подготовка
];
const HEAVY_SUBJECT_NAME_PATTERNS = [
  /математ|алгебр|геометр/i,
  /(русск(ий|ого)?\s+язык|рус\.?\s*яз)/i,
  /(белорусск(ий|ого)?\s+язык|бел\.?\s*яз)/i,
  /национального\s+меньшинства/i,
  /иностранн|английск|немецк|французск|испанск/i,
  /физик/i,
  /хими/i
];
function normalizeName(name) {
  return name.trim().replace(/\s+/g, " ").replace(/[.]/g, "").toLowerCase();
}
function getGradeNumber(className) {
  const m = className.trim().match(/^(\d{1,2})/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}
function isVtoXI(grade) {
  if (grade == null) return true;
  return grade >= 5;
}
function isVItoXI(grade) {
  if (grade == null) return true;
  return grade >= 6;
}
function subjectDifficulty(subject, subjectNameFallback) {
  const fromModel = subject?.difficulty;
  if (typeof fromModel === "number" && Number.isFinite(fromModel) && fromModel > 0) return fromModel;
  const name = normalizeName(subject?.name || subjectNameFallback || "");
  if (!name) return DEFAULT_UNKNOWN_DIFFICULTY;
  for (const [re, score] of DIFFICULTY_BY_SUBJECT_NAME) {
    if (re.test(name)) return score;
  }
  return DEFAULT_UNKNOWN_DIFFICULTY;
}
function isHeavySubject(subject, subjectNameFallback, grade) {
  const name = normalizeName(subject?.name || subjectNameFallback || "");
  const isPhysChem = /физик|хими/i.test(name);
  if (isPhysChem) return isVItoXI(grade);
  if (!isVtoXI(grade)) return false;
  return HEAVY_SUBJECT_NAME_PATTERNS.some((re) => re.test(name));
}
function slotKeyOf(item) {
  return `${item.classId}__${item.shift}__${item.day}__${item.period}`;
}
function buildSlotMap(items) {
  const map = /* @__PURE__ */ new Map();
  for (const it of items) {
    const key = slotKeyOf(it);
    const arr = map.get(key) || [];
    arr.push(it);
    map.set(key, arr);
  }
  return map;
}
function flattenSlotMap(map) {
  const out = [];
  for (const arr of map.values()) out.push(...arr);
  return out;
}
function swapSlots(map, keyA, keyB) {
  const a = map.get(keyA) || [];
  const b = map.get(keyB) || [];
  map.set(
    keyA,
    b.map((x) => ({ ...x, day: parseKey(keyA).day, period: parseKey(keyA).period }))
  );
  map.set(
    keyB,
    a.map((x) => ({ ...x, day: parseKey(keyB).day, period: parseKey(keyB).period }))
  );
}
function parseKey(key) {
  const [classId, shift, day, periodStr] = key.split("__");
  return { classId, shift, day, period: Number(periodStr) };
}
function analyzeClassSchedule(params) {
  const { classId, className, shift, periods, slotMap, subjectsById } = params;
  const grade = getGradeNumber(className);
  const recommendedPeakDays = [DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Friday];
  const isProfileClass = grade === 10 || grade === 11;
  const dayLoad = Object.fromEntries(DAYS.map((d) => [d, 0]));
  const violations = [];
  const firstPeriod = periods[0];
  const lastPeriod = periods[periods.length - 1];
  let heavyFirstCount = 0;
  let heavyLastCount = 0;
  const noDuplicateSubjects = [
    "русский язык",
    "рус. язык",
    "белорусский язык",
    "бел. язык",
    "белорусская литература",
    "русская литература"
  ];
  const profileSubjectLimit = [
    { pattern: /математ|алгебр|геометр/i, limit: 2 },
    { pattern: /физик/i, limit: 2 },
    { pattern: /хими/i, limit: 2 },
    { pattern: /биолог/i, limit: 2 },
    { pattern: /иностранн|английск/i, limit: 2 }
  ];
  const subjectCountByDay = {};
  const subjectCountWeek = {};
  const peLessons = [];
  for (const day of DAYS) {
    subjectCountByDay[day] = {};
    for (const period of periods) {
      const key = `${classId}__${shift}__${day}__${period}`;
      const slot = slotMap.get(key) || [];
      for (const it of slot) {
        const subj = subjectsById.get(it.subjectId);
        const subjName = subj?.name || "";
        const diff = subjectDifficulty(subj, void 0);
        dayLoad[day] += diff;
        subjectCountByDay[day][subjName] = (subjectCountByDay[day][subjName] || 0) + 1;
        subjectCountWeek[subjName] = (subjectCountWeek[subjName] || 0) + 1;
        const heavy = isHeavySubject(subj, void 0, grade);
        if (heavy && period === firstPeriod) heavyFirstCount++;
        if (heavy && period === lastPeriod) heavyLastCount++;
        if (/физкультур|физическая\s+культура/i.test(subjName)) {
          peLessons.push({ day, period, name: subjName });
        }
      }
    }
  }
  for (const day of DAYS) {
    let consecutiveHeavy = 0;
    let maxConsecutive = 0;
    let consecutiveStartPeriod = 0;
    for (const period of periods) {
      const key = `${classId}__${shift}__${day}__${period}`;
      const slot = slotMap.get(key) || [];
      const hasHeavy = slot.some((it) => isHeavySubject(subjectsById.get(it.subjectId), void 0, grade));
      if (hasHeavy) {
        if (consecutiveHeavy === 0) consecutiveStartPeriod = period;
        consecutiveHeavy++;
        maxConsecutive = Math.max(maxConsecutive, consecutiveHeavy);
      } else {
        consecutiveHeavy = 0;
      }
    }
    if (maxConsecutive > 2) {
      violations.push({
        type: "heavy_consecutive",
        classId,
        day,
        period: consecutiveStartPeriod + 2,
        count: maxConsecutive
      });
    }
  }
  for (const day of DAYS) {
    for (const [subjName, count] of Object.entries(subjectCountByDay[day])) {
      const normalizedSubj = subjName.toLowerCase();
      if (noDuplicateSubjects.some((s) => normalizedSubj.includes(s)) && count > 1) {
        violations.push({ type: "duplicate_subject_same_day", classId, day, subjectName: subjName });
      }
    }
  }
  if (isProfileClass) {
    for (const [subjName, count] of Object.entries(subjectCountWeek)) {
      for (const { pattern, limit } of profileSubjectLimit) {
        if (pattern.test(subjName) && count > limit) {
          violations.push({ type: "profile_class_subject_limit", classId, subjectName: subjName, count });
        }
      }
    }
  }
  if (peLessons.length >= 2) {
    const peByDay = {};
    peLessons.forEach((pe) => {
      if (!peByDay[pe.day]) peByDay[pe.day] = [];
      peByDay[pe.day].push(pe.period);
    });
    for (const [day, periods2] of Object.entries(peByDay)) {
      if (periods2.length === 2) {
        const [p1, p2] = periods2.sort((a, b) => a - b);
        const hasPeBetween = Array.from({ length: p2 - p1 - 1 }, (_, i) => p1 + 1 + i).some((p) => {
          const key = `${classId}__${shift}__${day}__${p}`;
          const slot = slotMap.get(key) || [];
          return slot.some((it) => /физкультур/i.test(subjectsById.get(it.subjectId)?.name || ""));
        });
        if (!hasPeBetween && p2 - p1 <= 3) {
          violations.push({
            type: "pe_load_pattern",
            classId,
            description: `В ${day} два урока физкультуры (${p1} и ${p2}) без промежуточного`
          });
        }
      }
    }
  }
  for (const day of DAYS) {
    for (let i = 1; i < periods.length - 1; i++) {
      const period = periods[i];
      const key = `${classId}__${shift}__${day}__${period}`;
      const slot = slotMap.get(key) || [];
      if (slot.length === 0) {
        const hasLessonsBefore = periods.slice(0, i).some((p) => (slotMap.get(`${classId}__${shift}__${day}__${p}`) || []).length > 0);
        const hasLessonsAfter = periods.slice(i + 1).some((p) => (slotMap.get(`${classId}__${shift}__${day}__${p}`) || []).length > 0);
        if (hasLessonsBefore && hasLessonsAfter) {
          violations.push({ type: "gap_window", classId, day, period });
        }
      }
    }
  }
  let peakDay = DAYS[0];
  for (const d of DAYS) {
    if ((dayLoad[d] ?? 0) > (dayLoad[peakDay] ?? 0)) peakDay = d;
  }
  if (!recommendedPeakDays.includes(peakDay) && isVtoXI(grade)) {
    violations.push({
      type: "peak_day_not_on_recommended",
      classId,
      peakDay,
      recommendedDays: recommendedPeakDays
    });
  }
  if (isVtoXI(grade)) {
    const wedLoad = dayLoad[DayOfWeek.Wednesday] ?? 0;
    const thuLoad = dayLoad[DayOfWeek.Thursday] ?? 0;
    const friLoad = dayLoad[DayOfWeek.Friday] ?? 0;
    const monLoad = dayLoad[DayOfWeek.Monday] ?? 0;
    const tueLoad = dayLoad[DayOfWeek.Tuesday] ?? 0;
    const maxLoad = Math.max(monLoad, tueLoad, wedLoad, thuLoad, friLoad);
    if (wedLoad < maxLoad * 0.85) {
      violations.push({
        type: "peak_day_not_on_recommended",
        classId,
        peakDay,
        recommendedDays: recommendedPeakDays
      });
    }
    if (thuLoad > wedLoad && wedLoad > 0) {
      violations.push({
        type: "peak_day_not_on_recommended",
        classId,
        peakDay,
        recommendedDays: recommendedPeakDays
      });
    }
  }
  if (heavyFirstCount > 1 && isVtoXI(grade)) {
    violations.push({
      type: "heavy_first_or_last_more_than_once",
      classId,
      position: "first",
      count: heavyFirstCount
    });
  }
  if (heavyLastCount > 1 && isVtoXI(grade)) {
    violations.push({
      type: "heavy_first_or_last_more_than_once",
      classId,
      position: "last",
      count: heavyLastCount
    });
  }
  return { classId, dayLoad, peakDay, violations, heavyFirstCount, heavyLastCount };
}
function classPenalty(params) {
  const { classId, className, shift, periods, slotMap, subjectsById } = params;
  const grade = getGradeNumber(className);
  const analysis = analyzeClassSchedule(params);
  const v = analysis.violations;
  let penalty = 0;
  for (const viol of v) {
    if (viol.type === "heavy_first_or_last_more_than_once") penalty += 5e3 * viol.count;
    if (viol.type === "heavy_consecutive") penalty += 1500 * viol.count;
    if (viol.type === "peak_day_not_on_recommended") penalty += 1500;
    if (viol.type === "gap_window") penalty += 3e3;
    if (viol.type === "duplicate_subject_same_day") penalty += 2e3;
    if (viol.type === "profile_class_subject_limit") penalty += 3e3 * (viol.count - 2);
    if (viol.type === "pe_load_pattern") penalty += 1500;
  }
  if (isVtoXI(grade)) {
    const recommendedPeakDays = [DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Friday];
    if (!recommendedPeakDays.includes(analysis.peakDay)) {
      penalty += 2e3;
    }
    const wedLoad = analysis.dayLoad[DayOfWeek.Wednesday] ?? 0;
    const thuLoad = analysis.dayLoad[DayOfWeek.Thursday] ?? 0;
    const friLoad = analysis.dayLoad[DayOfWeek.Friday] ?? 0;
    if (thuLoad > wedLoad && wedLoad > 0) {
      penalty += (thuLoad - wedLoad) * 500 + 1e3;
    }
    if (friLoad < wedLoad * 0.7 && wedLoad > 0) {
      penalty += (wedLoad - friLoad) * 300;
    }
  }
  for (const day of DAYS) {
    const daySlots = periods.map((p) => ({
      period: p,
      key: `${classId}__${shift}__${day}__${p}`,
      hasLesson: (slotMap.get(`${classId}__${shift}__${day}__${p}`) || []).length > 0
    }));
    for (let i = 1; i < daySlots.length - 1; i++) {
      if (!daySlots[i].hasLesson) {
        const hasLessonsBefore = daySlots.slice(0, i).some((s) => s.hasLesson);
        const hasLessonsAfter = daySlots.slice(i + 1).some((s) => s.hasLesson);
        if (hasLessonsBefore && hasLessonsAfter) {
          penalty += 3e3;
        }
      }
    }
  }
  for (const day of DAYS) {
    const subjectCount = {};
    for (const period of periods) {
      const key = `${classId}__${shift}__${day}__${period}`;
      const slot = slotMap.get(key) || [];
      for (const it of slot) {
        const subj = subjectsById.get(it.subjectId);
        const subjName = subj?.name.toLowerCase() || "";
        subjectCount[subjName] = (subjectCount[subjName] || 0) + 1;
      }
    }
    const noDuplicateSubjects = [
      "русский язык",
      "рус. язык",
      "белорусский язык",
      "бел. язык",
      "белорусская литература",
      "русская литература"
    ];
    for (const [subjName, count] of Object.entries(subjectCount)) {
      if (noDuplicateSubjects.some((s) => subjName.includes(s)) && count > 1) {
        penalty += 2e3 * (count - 1);
      }
    }
  }
  if (isVtoXI(grade)) {
    const first = periods[0];
    const last = periods[periods.length - 1];
    for (const day of DAYS) {
      for (const period of periods) {
        const key = `${classId}__${shift}__${day}__${period}`;
        const slot = slotMap.get(key) || [];
        const hasHeavy = slot.some((it) => isHeavySubject(subjectsById.get(it.subjectId), void 0, grade));
        if (!hasHeavy) continue;
        if (period === first || period === last) penalty += 200;
        if (period < 2 || period > 4) penalty += 80;
        if (period >= 2 && period <= 4) penalty -= 50;
      }
    }
  }
  const loads = DAYS.map((d) => analysis.dayLoad[d] ?? 0);
  const mean = loads.reduce((a, b) => a + b, 0) / Math.max(1, loads.length);
  const variance = loads.reduce((acc, x) => acc + (x - mean) * (x - mean), 0) / Math.max(1, loads.length);
  penalty += variance * 2.5;
  if (isVtoXI(grade)) {
    const high = [
      analysis.dayLoad[DayOfWeek.Tuesday] ?? 0,
      analysis.dayLoad[DayOfWeek.Wednesday] ?? 0,
      analysis.dayLoad[DayOfWeek.Friday] ?? 0
    ];
    const low = [analysis.dayLoad[DayOfWeek.Monday] ?? 0, analysis.dayLoad[DayOfWeek.Thursday] ?? 0];
    const minHigh = Math.min(...high);
    const maxLow = Math.max(...low);
    if (maxLow > minHigh) {
      penalty += (maxLow - minHigh) * 100 + 1500;
    }
    for (const lowDay of [DayOfWeek.Monday, DayOfWeek.Thursday]) {
      for (const highDay of [DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Friday]) {
        if ((analysis.dayLoad[lowDay] ?? 0) > (analysis.dayLoad[highDay] ?? 0)) {
          penalty += 300;
        }
      }
    }
  }
  if (isVtoXI(grade)) {
    for (const day of DAYS) {
      let consecutiveHeavy = 0;
      let maxConsecutive = 0;
      for (const period of periods) {
        const key = `${classId}__${shift}__${day}__${period}`;
        const slot = slotMap.get(key) || [];
        const hasHeavy = slot.some((it) => isHeavySubject(subjectsById.get(it.subjectId), void 0, grade));
        if (hasHeavy) {
          consecutiveHeavy++;
          maxConsecutive = Math.max(maxConsecutive, consecutiveHeavy);
        } else {
          consecutiveHeavy = 0;
        }
      }
      if (maxConsecutive > 2) {
        penalty += (maxConsecutive - 2) * 2e3;
      }
    }
  }
  return penalty;
}
function analyzeSanitarySchedule(params) {
  const { schedule, subjects, classes, periodsByShift } = params;
  const subjectsById = new Map(subjects.map((s) => [s.id, s]));
  const byClass = /* @__PURE__ */ new Map();
  for (const it of schedule) {
    const arr = byClass.get(it.classId) || [];
    arr.push(it);
    byClass.set(it.classId, arr);
  }
  const analysisByClassId = {};
  for (const cls of classes) {
    const periods = periodsByShift[cls.shift] || [];
    const clsItems = byClass.get(cls.id) || [];
    const slotMap = buildSlotMap(clsItems);
    analysisByClassId[cls.id] = analyzeClassSchedule({
      classId: cls.id,
      className: cls.name,
      shift: cls.shift,
      periods,
      slotMap,
      subjectsById
    });
  }
  return analysisByClassId;
}
function generateSanitarySchedule(params) {
  const {
    baseSchedule,
    subjects,
    classes,
    periodsByShift,
    maxIterations = 1e5,
    // Увеличено по умолчанию
    maxSwaps = 1500,
    // Увеличено по умолчанию
    enforceTeacherConflicts = false
    // Отключено по умолчанию для санстанции
  } = params;
  const subjectsById = new Map(subjects.map((s) => [s.id, s]));
  const resultItems = baseSchedule.map((x) => ({ ...x }));
  const teacherSlotKey = (teacherId, shift, day, period) => `${teacherId}__${shift}__${day}__${period}`;
  const buildTeacherOccupancy = (items, excludeClassId) => {
    const occ = /* @__PURE__ */ new Map();
    for (const it of items) {
      if (excludeClassId && it.classId === excludeClassId) continue;
      const key = teacherSlotKey(it.teacherId, it.shift, it.day, it.period);
      occ.set(key, (occ.get(key) || 0) + 1);
    }
    return occ;
  };
  const canMoveSlotWithoutTeacherConflicts = (params2) => {
    if (!enforceTeacherConflicts) return true;
    const { occupancy, fromLessons, toLessons, from, to } = params2;
    for (const it of fromLessons) {
      const key = teacherSlotKey(it.teacherId, to.shift, to.day, to.period);
      if ((occupancy.get(key) || 0) > 0) return false;
    }
    for (const it of toLessons) {
      const key = teacherSlotKey(it.teacherId, from.shift, from.day, from.period);
      if ((occupancy.get(key) || 0) > 0) return false;
    }
    return true;
  };
  const byClassId = /* @__PURE__ */ new Map();
  for (const it of resultItems) {
    const arr = byClassId.get(it.classId) || [];
    arr.push(it);
    byClassId.set(it.classId, arr);
  }
  const analysisByClassId = {};
  let totalSwapsApplied = 0;
  for (const cls of classes) {
    const clsItems = byClassId.get(cls.id) || [];
    const periods = periodsByShift[cls.shift] || [];
    if (periods.length === 0) {
      analysisByClassId[cls.id] = {
        classId: cls.id,
        dayLoad: Object.fromEntries(DAYS.map((d) => [d, 0])),
        peakDay: DAYS[0],
        violations: [],
        heavyFirstCount: 0,
        heavyLastCount: 0
      };
      continue;
    }
    const slotMap = buildSlotMap(clsItems);
    const teacherOccOtherClasses = enforceTeacherConflicts ? buildTeacherOccupancy(resultItems, cls.id) : /* @__PURE__ */ new Map();
    let currentPenalty = classPenalty({
      classId: cls.id,
      className: cls.name,
      shift: cls.shift,
      periods,
      slotMap,
      subjectsById
    });
    const allKeys = [];
    for (const day of DAYS) {
      for (const period of periods) {
        allKeys.push(`${cls.id}__${cls.shift}__${day}__${period}`);
      }
    }
    const firstP = periods[0];
    const lastP = periods[periods.length - 1];
    const preferred = periods.filter((p) => p >= 2 && p <= 4);
    const preferredDays = [DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Friday];
    const trySwap = (keyA, keyB) => {
      const a = slotMap.get(keyA) || [];
      const b = slotMap.get(keyB) || [];
      if (a.length === 0 && b.length === 0) return false;
      const parsedA = parseKey(keyA);
      const parsedB = parseKey(keyB);
      if (!canMoveSlotWithoutTeacherConflicts({
        occupancy: teacherOccOtherClasses,
        fromLessons: a,
        toLessons: b,
        from: { shift: parsedA.shift, day: parsedA.day, period: parsedA.period },
        to: { shift: parsedB.shift, day: parsedB.day, period: parsedB.period }
      })) {
        return false;
      }
      const before = currentPenalty;
      swapSlots(slotMap, keyA, keyB);
      const after = classPenalty({
        classId: cls.id,
        className: cls.name,
        shift: cls.shift,
        periods,
        slotMap,
        subjectsById
      });
      if (after < before) {
        currentPenalty = after;
        totalSwapsApplied++;
        return true;
      }
      swapSlots(slotMap, keyA, keyB);
      return false;
    };
    const grade = getGradeNumber(cls.name);
    const hasHeavyInSlot = (key) => {
      const slot = slotMap.get(key) || [];
      return slot.some((it) => isHeavySubject(subjectsById.get(it.subjectId), void 0, grade));
    };
    for (let pass = 0; pass < 25; pass++) {
      const analysisTmp = analyzeClassSchedule({
        classId: cls.id,
        className: cls.name,
        shift: cls.shift,
        periods,
        slotMap,
        subjectsById
      });
      if (analysisTmp.heavyFirstCount <= 1 && analysisTmp.heavyLastCount <= 1) break;
      for (const day of DAYS) {
        const firstKey = `${cls.id}__${cls.shift}__${day}__${firstP}`;
        const lastKey = `${cls.id}__${cls.shift}__${day}__${lastP}`;
        const maybeFix = (badKey) => {
          if (!hasHeavyInSlot(badKey)) return;
          for (const d2 of preferredDays) {
            for (const p2 of preferred) {
              const goodKey = `${cls.id}__${cls.shift}__${d2}__${p2}`;
              if (hasHeavyInSlot(goodKey)) continue;
              if (trySwap(badKey, goodKey)) return;
            }
          }
          for (const d2 of DAYS) {
            for (const p2 of periods) {
              const goodKey = `${cls.id}__${cls.shift}__${d2}__${p2}`;
              if (goodKey === badKey) continue;
              if (hasHeavyInSlot(goodKey)) continue;
              if (trySwap(badKey, goodKey)) return;
            }
          }
        };
        if (analysisTmp.heavyFirstCount > 1) maybeFix(firstKey);
        if (analysisTmp.heavyLastCount > 1) maybeFix(lastKey);
      }
    }
    for (let pass = 0; pass < 20; pass++) {
      let hasGap = false;
      let gapDay = null;
      let gapPeriod = null;
      for (const day of DAYS) {
        for (let i = 1; i < periods.length - 1; i++) {
          const period = periods[i];
          const key = `${cls.id}__${cls.shift}__${day}__${period}`;
          const slot = slotMap.get(key) || [];
          if (slot.length === 0) {
            const hasLessonsBefore = periods.slice(0, i).some((p) => (slotMap.get(`${cls.id}__${cls.shift}__${day}__${p}`) || []).length > 0);
            const hasLessonsAfter = periods.slice(i + 1).some((p) => (slotMap.get(`${cls.id}__${cls.shift}__${day}__${p}`) || []).length > 0);
            if (hasLessonsBefore && hasLessonsAfter) {
              hasGap = true;
              gapDay = day;
              gapPeriod = period;
              break;
            }
          }
        }
        if (hasGap) break;
      }
      if (!hasGap) break;
      let foundSource = null;
      if (gapDay && gapPeriod) {
        for (let i = periods.length - 1; i >= 0; i--) {
          const p = periods[i];
          if (p === gapPeriod) continue;
          const key = `${cls.id}__${cls.shift}__${gapDay}__${p}`;
          const slot = slotMap.get(key) || [];
          if (slot.length > 0) {
            const hasLessonsBefore = periods.slice(0, i).some((pp) => (slotMap.get(`${cls.id}__${cls.shift}__${gapDay}__${pp}`) || []).length > 0);
            if (!hasLessonsBefore) {
              foundSource = key;
              break;
            }
          }
        }
      }
      if (!foundSource && gapDay && gapPeriod) {
        for (const day of DAYS) {
          if (day === gapDay) continue;
          for (const period of periods) {
            const key = `${cls.id}__${cls.shift}__${day}__${period}`;
            const slot = slotMap.get(key) || [];
            if (slot.length > 0) {
              const daySlots = periods.map((p) => ({
                p,
                hasLesson: p === period ? false : (slotMap.get(`${cls.id}__${cls.shift}__${day}__${p}`) || []).length > 0
              }));
              const idx = daySlots.findIndex((s) => s.p === period);
              const hasLessonsBefore = daySlots.slice(0, idx).some((s) => s.hasLesson);
              const hasLessonsAfter = daySlots.slice(idx + 1).some((s) => s.hasLesson);
              if (!hasLessonsBefore || !hasLessonsAfter) {
                continue;
              }
              foundSource = key;
              break;
            }
          }
          if (foundSource) break;
        }
      }
      if (foundSource && gapDay && gapPeriod) {
        const gapKey = `${cls.id}__${cls.shift}__${gapDay}__${gapPeriod}`;
        trySwap(foundSource, gapKey);
      } else {
        break;
      }
    }
    for (let pass = 0; pass < 30; pass++) {
      const analysisTmp = analyzeClassSchedule({
        classId: cls.id,
        className: cls.name,
        shift: cls.shift,
        periods,
        slotMap,
        subjectsById
      });
      const consec = analysisTmp.violations.filter((x) => x.type === "heavy_consecutive");
      if (consec.length === 0) break;
      for (const v of consec) {
        const badKey = `${cls.id}__${cls.shift}__${v.day}__${v.period}`;
        for (const d2 of preferredDays) {
          for (const p2 of preferred) {
            const goodKey = `${cls.id}__${cls.shift}__${d2}__${p2}`;
            if (goodKey === badKey) continue;
            if (hasHeavyInSlot(goodKey)) continue;
            if (trySwap(badKey, goodKey)) break;
          }
        }
        for (const d2 of DAYS) {
          for (const p2 of periods) {
            const goodKey = `${cls.id}__${cls.shift}__${d2}__${p2}`;
            if (goodKey === badKey) continue;
            if (hasHeavyInSlot(goodKey)) continue;
            if (trySwap(badKey, goodKey)) break;
          }
        }
      }
    }
    for (let pass = 0; pass < 20; pass++) {
      const analysisTmp = analyzeClassSchedule({
        classId: cls.id,
        className: cls.name,
        shift: cls.shift,
        periods,
        slotMap,
        subjectsById
      });
      const peakViolation = analysisTmp.violations.find((x) => x.type === "peak_day_not_on_recommended");
      if (!peakViolation) break;
      const peakDay = analysisTmp.peakDay;
      const nonRecommendedDays = [DayOfWeek.Monday, DayOfWeek.Thursday];
      if (nonRecommendedDays.includes(peakDay)) {
        let maxLoadPeriod = periods[0];
        let maxLoad = 0;
        for (const period of periods) {
          const key = `${cls.id}__${cls.shift}__${peakDay}__${period}`;
          const slot = slotMap.get(key) || [];
          const load = slot.reduce(
            (sum, it) => sum + subjectDifficulty(subjectsById.get(it.subjectId), void 0),
            0
          );
          if (load > maxLoad) {
            maxLoad = load;
            maxLoadPeriod = period;
          }
        }
        for (const recDay of preferredDays) {
          for (const period of preferred) {
            const fromKey = `${cls.id}__${cls.shift}__${peakDay}__${maxLoadPeriod}`;
            const toKey = `${cls.id}__${cls.shift}__${recDay}__${period}`;
            if (fromKey === toKey) continue;
            if (hasHeavyInSlot(toKey)) continue;
            if (trySwap(fromKey, toKey)) break;
          }
        }
      }
    }
    for (let pass = 0; pass < 15; pass++) {
      const analysisTmp = analyzeClassSchedule({
        classId: cls.id,
        className: cls.name,
        shift: cls.shift,
        periods,
        slotMap,
        subjectsById
      });
      const loads = DAYS.map((d) => analysisTmp.dayLoad[d] ?? 0);
      const maxLoadDay = DAYS.reduce((a, b) => loads[DAYS.indexOf(a)] > loads[DAYS.indexOf(b)] ? a : b);
      const minLoadDay = DAYS.reduce((a, b) => loads[DAYS.indexOf(a)] < loads[DAYS.indexOf(b)] ? a : b);
      if (loads[DAYS.indexOf(maxLoadDay)] - loads[DAYS.indexOf(minLoadDay)] < 5) break;
      let maxSlot = null;
      let maxSlotLoad = 0;
      for (const period of periods) {
        const key = `${cls.id}__${cls.shift}__${maxLoadDay}__${period}`;
        const slot = slotMap.get(key) || [];
        const load = slot.reduce(
          (sum, it) => sum + subjectDifficulty(subjectsById.get(it.subjectId), void 0),
          0
        );
        if (load > maxSlotLoad) {
          maxSlotLoad = load;
          maxSlot = key;
        }
      }
      let minSlot = null;
      let minSlotLoad = 999;
      for (const period of periods) {
        const key = `${cls.id}__${cls.shift}__${minLoadDay}__${period}`;
        const slot = slotMap.get(key) || [];
        const load = slot.reduce(
          (sum, it) => sum + subjectDifficulty(subjectsById.get(it.subjectId), void 0),
          0
        );
        if (load < minSlotLoad) {
          minSlotLoad = load;
          minSlot = key;
        }
      }
      if (maxSlot && minSlot && maxSlotLoad > minSlotLoad + 3) {
        trySwap(maxSlot, minSlot);
      } else {
        break;
      }
    }
    const maxIters = Math.max(1e4, maxIterations);
    let temp = 200;
    const coolingRate = 0.9995;
    let swapsThisClass = 0;
    for (let iter = 0; iter < maxIters && swapsThisClass < maxSwaps; iter++) {
      let keyA;
      if (Math.random() < 0.3) {
        const heavyKeys = allKeys.filter((k) => hasHeavyInSlot(k));
        if (heavyKeys.length > 0) {
          keyA = heavyKeys[Math.floor(Math.random() * heavyKeys.length)];
        } else {
          keyA = allKeys[Math.floor(Math.random() * allKeys.length)];
        }
      } else {
        keyA = allKeys[Math.floor(Math.random() * allKeys.length)];
      }
      const idxB = Math.floor(Math.random() * allKeys.length);
      const keyB = allKeys[idxB];
      if (keyA === keyB) continue;
      const a = slotMap.get(keyA) || [];
      const b = slotMap.get(keyB) || [];
      if (a.length === 0 && b.length === 0) continue;
      const parsedA = parseKey(keyA);
      const parsedB = parseKey(keyB);
      if (!canMoveSlotWithoutTeacherConflicts({
        occupancy: teacherOccOtherClasses,
        fromLessons: a,
        toLessons: b,
        from: { shift: parsedA.shift, day: parsedA.day, period: parsedA.period },
        to: { shift: parsedB.shift, day: parsedB.day, period: parsedB.period }
      })) {
        continue;
      }
      swapSlots(slotMap, keyA, keyB);
      const newPenalty = classPenalty({
        classId: cls.id,
        className: cls.name,
        shift: cls.shift,
        periods,
        slotMap,
        subjectsById
      });
      const delta = newPenalty - currentPenalty;
      const accept = delta <= 0 || Math.random() < Math.exp(-delta / Math.max(1e-3, temp));
      if (accept) {
        currentPenalty = newPenalty;
        totalSwapsApplied++;
        swapsThisClass++;
      } else {
        swapSlots(slotMap, keyA, keyB);
      }
      temp *= coolingRate;
      if (currentPenalty < 10) break;
    }
    const finalAnalysis = analyzeClassSchedule({
      classId: cls.id,
      className: cls.name,
      shift: cls.shift,
      periods,
      slotMap,
      subjectsById
    });
    analysisByClassId[cls.id] = finalAnalysis;
    byClassId.set(cls.id, flattenSlotMap(slotMap));
  }
  const schedule = Array.from(byClassId.values()).flat();
  return { schedule, analysisByClassId, swapsApplied: totalSwapsApplied };
}
function applySlotSwaps(params) {
  const { schedule, swaps } = params;
  const items = schedule.map((x) => ({ ...x }));
  const map = buildSlotMap(items);
  for (const s of swaps) {
    const keyA = `${s.classId}__${s.shift}__${s.from.day}__${s.from.period}`;
    const keyB = `${s.classId}__${s.shift}__${s.to.day}__${s.to.period}`;
    swapSlots(map, keyA, keyB);
  }
  return flattenSlotMap(map);
}

function slotId(slot) {
  return `${slot.day}__${slot.period}`;
}
function gradeFromClassName(name) {
  const m = name.trim().match(/^(\d{1,2})/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}
function buildClassGrid(params) {
  const { schedule, classId, shift } = params;
  const map = /* @__PURE__ */ new Map();
  for (const it of schedule) {
    if (it.classId !== classId) continue;
    if (it.shift !== shift) continue;
    const key = slotId({ day: it.day, period: it.period });
    const arr = map.get(key) || [];
    arr.push(it);
    map.set(key, arr);
  }
  return map;
}
function classSortKey(name) {
  const m = name.trim().match(/^(\d{1,2})\s*([А-ЯA-Z])?/);
  const grade = m ? parseInt(m[1], 10) || 0 : 0;
  const letter = m && m[2] || "";
  return { grade, letter, raw: name };
}
function SanitaryScheduleTab(props) {
  const { semester, onSemesterChange, schedule1, schedule2, classes, subjects, rooms } = props;
  const baseSchedule = reactExports.useMemo(() => semester === 2 ? schedule2 : schedule1, [semester, schedule1, schedule2]);
  const eligibleClasses = reactExports.useMemo(
    () => classes.filter((c) => !c.excludeFromReports).slice().sort((a, b) => {
      const ka = classSortKey(a.name);
      const kb = classSortKey(b.name);
      if (ka.grade !== kb.grade) return ka.grade - kb.grade;
      if (ka.letter !== kb.letter) return ka.letter.localeCompare(kb.letter, "ru");
      return ka.raw.localeCompare(kb.raw, "ru");
    }),
    [classes]
  );
  const [searchTerm, setSearchTerm] = reactExports.useState("");
  const [filterShift, setFilterShift] = reactExports.useState("all");
  const filteredEligibleClasses = reactExports.useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return eligibleClasses.filter((c) => {
      const matchesQ = !q || c.name.toLowerCase().includes(q);
      const matchesShift = filterShift === "all" || c.shift === filterShift;
      return matchesQ && matchesShift;
    });
  }, [eligibleClasses, searchTerm, filterShift]);
  const [selectedClassId, setSelectedClassId] = reactExports.useState(() => eligibleClasses[0]?.id || "");
  const selectedClass = reactExports.useMemo(
    () => eligibleClasses.find((c) => c.id === selectedClassId),
    [eligibleClasses, selectedClassId]
  );
  const [viewMode, setViewMode] = reactExports.useState("overview");
  const [manualSwaps, setManualSwaps] = reactExports.useState([]);
  const [activePick, setActivePick] = reactExports.useState(null);
  const [swapError, setSwapError] = reactExports.useState(null);
  const [showAuditModal, setShowAuditModal] = reactExports.useState(false);
  const [isOptimizing, setIsOptimizing] = reactExports.useState(false);
  const [lastOptimizedAt, setLastOptimizedAt] = reactExports.useState("");
  const [modeLabel, setModeLabel] = reactExports.useState("auto");
  const periods = reactExports.useMemo(() => {
    if (!selectedClass) return [];
    return SHIFT_PERIODS[selectedClass.shift] || [];
  }, [selectedClass]);
  const [sanitaryBase, setSanitaryBase] = reactExports.useState(() => {
    const analysisByClassId = analyzeSanitarySchedule({
      schedule: baseSchedule.map((x) => ({ ...x })),
      subjects,
      classes: eligibleClasses.map((c) => ({ id: c.id, name: c.name, shift: c.shift })),
      periodsByShift: SHIFT_PERIODS
    });
    return { schedule: baseSchedule.map((x) => ({ ...x })), analysisByClassId, swapsApplied: 0 };
  });
  reactExports.useEffect(() => {
    const analysisByClassId = analyzeSanitarySchedule({
      schedule: baseSchedule.map((x) => ({ ...x })),
      subjects,
      classes: eligibleClasses.map((c) => ({ id: c.id, name: c.name, shift: c.shift })),
      periodsByShift: SHIFT_PERIODS
    });
    setSanitaryBase({ schedule: baseSchedule.map((x) => ({ ...x })), analysisByClassId, swapsApplied: 0 });
    setModeLabel("base");
    setLastOptimizedAt((/* @__PURE__ */ new Date()).toLocaleString("ru-RU"));
    setSwapError(null);
    setActivePick(null);
    setManualSwaps([]);
    setViewMode("overview");
  }, [semester, baseSchedule, eligibleClasses, subjects]);
  const allClassesStats = reactExports.useMemo(() => {
    const rows = eligibleClasses.map((c) => {
      const a = sanitaryBase.analysisByClassId[c.id];
      const violations = a?.violations?.length ?? 0;
      const heavyFirst = a?.heavyFirstCount ?? 0;
      const heavyLast = a?.heavyLastCount ?? 0;
      const peakDay = a?.peakDay;
      const dayLoad = a?.dayLoad;
      const violationTypes = {
        heavyFirstOrLast: a?.violations.filter((v) => v.type === "heavy_first_or_last_more_than_once").length ?? 0,
        consecutive: a?.violations.filter((v) => v.type === "heavy_consecutive").length ?? 0,
        peakDay: a?.violations.filter((v) => v.type === "peak_day_not_on_recommended").length ?? 0,
        gapWindow: a?.violations.filter((v) => v.type === "gap_window").length ?? 0
        // Форточки
      };
      return {
        id: c.id,
        name: c.name,
        shift: c.shift,
        violations,
        heavyFirst,
        heavyLast,
        peakDay,
        dayLoad,
        violationTypes
      };
    });
    const ok = rows.filter((r) => r.violations === 0).length;
    const totalViolations = rows.reduce((sum, r) => sum + r.violations, 0);
    const totalGaps = rows.reduce((sum, r) => sum + (r.violationTypes?.gapWindow || 0), 0);
    return { rows, ok, total: rows.length, totalViolations, totalGaps };
  }, [eligibleClasses, sanitaryBase.analysisByClassId]);
  const sanitarySchedule = reactExports.useMemo(() => {
    if (!selectedClass) return sanitaryBase.schedule;
    const relevantSwaps = manualSwaps.filter(
      (s) => s.classId === selectedClass.id && s.shift === selectedClass.shift
    );
    return applySlotSwaps({ schedule: sanitaryBase.schedule, swaps: relevantSwaps });
  }, [sanitaryBase.schedule, manualSwaps, selectedClass]);
  const analysis = reactExports.useMemo(() => {
    if (!selectedClass) return null;
    return sanitaryBase.analysisByClassId[selectedClass.id] || null;
  }, [sanitaryBase.analysisByClassId, selectedClass]);
  const subjectsById = reactExports.useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const roomsById = reactExports.useMemo(() => new Map(rooms.map((r) => [r.id, r])), [rooms]);
  const baseGrid = reactExports.useMemo(() => {
    if (!selectedClass) return /* @__PURE__ */ new Map();
    return buildClassGrid({ schedule: baseSchedule, classId: selectedClass.id, shift: selectedClass.shift });
  }, [baseSchedule, selectedClass]);
  const sanitaryGrid = reactExports.useMemo(() => {
    if (!selectedClass) return /* @__PURE__ */ new Map();
    return buildClassGrid({ schedule: sanitarySchedule, classId: selectedClass.id, shift: selectedClass.shift });
  }, [sanitarySchedule, selectedClass]);
  const posterRef = reactExports.useRef(null);
  const [isExporting, setIsExporting] = reactExports.useState(false);
  const downloadPosterPng = async () => {
    if (!posterRef.current) return;
    setIsExporting(true);
    try {
      const { default: html2canvas } = await __vitePreload(async () => { const { default: html2canvas } = await import('./html2canvas.esm-C_tcw68Z.js');return { default: html2canvas }},true              ?[]:void 0);
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        logging: false
      });
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `Плакат_Санстанция_${selectedClass?.name || ""}_${semester}пол.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsExporting(false);
    }
  };
  const downloadPosterXls = () => {
    if (!selectedClass) return;
    const safeName = selectedClass.name.replace(/[\\/:*?"<>|]/g, "_");
    const renderCell = (items) => {
      if (items.length === 0) return "";
      return items.map((it) => {
        const subj = subjectsById.get(it.subjectId);
        const room = it.roomId ? roomsById.get(it.roomId) : void 0;
        const roomName = room ? room.name : it.roomId || "";
        const dir = it.direction ? ` (${it.direction})` : "";
        const roomPart = roomName ? ` <span style="font-size:10px; font-weight:bold;">каб. ${roomName}</span>` : "";
        return `<div style="margin-bottom:4px;"><div style="font-weight:bold;">${subj?.name || ""}${dir}</div>${roomPart}</div>`;
      }).join("");
    };
    let content = `<div class="title">Плакат для санстанции — ${safeName}</div>`;
    content += `<div class="sub">${selectedClass.shift} • ${semester}-е полугодие</div><br/>`;
    content += `<table>`;
    content += `<tr><th class="hdr">Урок</th>`;
    DAYS.forEach((d) => content += `<th class="hdr">${d}</th>`);
    content += `</tr>`;
    periods.forEach((p) => {
      content += `<tr><td class="p">${p}</td>`;
      DAYS.forEach((day) => {
        const items = sanitaryGrid.get(slotId({ day, period: p })) || [];
        content += `<td class="cell">${renderCell(items)}</td>`;
      });
      content += `</tr>`;
    });
    content += `</table>`;
    const styles = `
      table { border-collapse: collapse; font-family: Arial, sans-serif; width: 100%; }
      td, th { border: 2px solid #000; padding: 6px; vertical-align: top; text-align: center; }
      .hdr { background-color: #f3f4f6; font-weight: 800; text-transform: uppercase; }
      .p { width: 50px; background-color: #f8fafc; font-weight: 900; }
      .cell { height: 60px; }
      .title { font-size: 18px; font-weight: 900; }
      .sub { font-size: 11px; color: #334155; }
    `;
    exportService.saveAsExcel(content, `Плакат_Санстанция_${safeName}_${semester}пол.xls`, styles);
  };
  const downloadAllClassesXls = () => {
    const currentSchedule = applySlotSwaps({ schedule: sanitaryBase.schedule, swaps: manualSwaps });
    const targetClasses = eligibleClasses.slice().sort((a, b) => {
      const ka = classSortKey(a.name);
      const kb = classSortKey(b.name);
      if (ka.grade !== kb.grade) return ka.grade - kb.grade;
      if (ka.letter !== kb.letter) return ka.letter.localeCompare(kb.letter, "ru");
      return ka.raw.localeCompare(kb.raw, "ru");
    });
    const shifts = Array.from(new Set(targetClasses.map((c) => c.shift))).sort();
    const dayStyles = {
      [DayOfWeek.Monday]: { label: "#fecaca", cell: "#fee2e2" },
      [DayOfWeek.Tuesday]: { label: "#fed7aa", cell: "#ffedd5" },
      [DayOfWeek.Wednesday]: { label: "#fef08a", cell: "#fef9c3" },
      [DayOfWeek.Thursday]: { label: "#bbf7d0", cell: "#dcfce7" },
      [DayOfWeek.Friday]: { label: "#bfdbfe", cell: "#dbeafe" }
    };
    const getSubjectDifficulty = (subjectId) => {
      const subj = subjects.find((s) => s.id === subjectId);
      if (!subj) return 6;
      if (typeof subj.difficulty === "number" && subj.difficulty > 0) return subj.difficulty;
      const name = subj.name.toLowerCase();
      if (/математ|алгебр|геометр/i.test(name)) return 12;
      if (/иностранн|английск|немецк|французск|испанск/i.test(name)) return 11;
      if (/русск.*язык|рус[.]?яз|белорусск.*язык|бел[.]?яз/i.test(name)) return 10;
      if (/физик/i.test(name)) return 9;
      if (/хими/i.test(name)) return 9;
      if (/информатик/i.test(name)) return 8;
      if (/астроном/i.test(name)) return 8;
      if (/биолог/i.test(name)) return 8;
      if (/всемирн.*истор|история\s+беларуси|обществовед/i.test(name)) return 7;
      if (/литератур/i.test(name)) return 6;
      if (/географ/i.test(name)) return 6;
      if (/человек\s+и\s+мир/i.test(name)) return 5;
      if (/искусств|мхк/i.test(name)) return 4;
      if (/основы\s+безопасности|обж/i.test(name)) return 4;
      if (/черчен|труд|технолог/i.test(name)) return 4;
      if (/физкультур|физическая\s+культура/i.test(name)) return 3;
      return 6;
    };
    const getDifficultyColor = (difficulty) => {
      if (difficulty >= 11) return "#fecaca";
      if (difficulty >= 9) return "#fed7aa";
      if (difficulty >= 7) return "#fef08a";
      if (difficulty >= 5) return "#fef3c7";
      return "#ffffff";
    };
    const isPELesson = (subjectName) => {
      return /физкультур|физическая\s+культура/i.test(subjectName);
    };
    const getLessonDisplayName = (subjectName, direction) => {
      if (isPELesson(subjectName)) {
        if (direction && direction.toLowerCase().includes("игров") || subjectName.toLowerCase().includes("игров")) {
          return `${subjectName} (игровой)`;
        }
        return subjectName;
      }
      return subjectName;
    };
    let content = `
      <table style="width: 100%; margin-bottom: 10px; border: none;">
        <tr>
          <td style="border: none; padding: 4px;"><span class="legend">🔴 <b>11-12 баллов</b> (макс. трудность): математика, ин.яз</span></td>
          <td style="border: none; padding: 4px;"><span class="legend">🟠 <b>9-10 баллов</b>: физика, химия, рус/бел яз</span></td>
          <td style="border: none; padding: 4px;"><span class="legend">🟡 <b>7-8 баллов</b>: информатика, биология, история</span></td>
          <td style="border: none; padding: 4px;"><span class="legend">⚪ <b>3-6 баллов</b>: остальные предметы</span></td>
        </tr>
      </table>
    `;
    shifts.forEach((shift) => {
      const shiftClasses = targetClasses.filter((c) => c.shift === shift);
      const periods2 = SHIFT_PERIODS[shift];
      if (shiftClasses.length === 0) return;
      content += `<table>`;
      content += `<tr>`;
      content += `<td style="border:none"></td>`;
      content += `<td style="border:none"></td>`;
      content += `<td style="border:none"></td>`;
      content += `<td colspan="${shiftClasses.length}" class="shift-header">${shift}</td>`;
      content += `</tr>`;
      content += `<tr>`;
      content += `<td style="border:none"></td>`;
      content += `<td style="border:none"></td>`;
      content += `<td style="border:none"></td>`;
      shiftClasses.forEach((c) => {
        content += `<td class="class-header">${c.name}</td>`;
      });
      content += `</tr>`;
      DAYS.forEach((day) => {
        const colors = dayStyles[day] || { label: "#e5e7eb", cell: "#f3f4f6" };
        periods2.forEach((period, pIndex) => {
          content += `<tr>`;
          if (pIndex === 0) {
            content += `<td rowspan="${periods2.length}" class="day-cell" style="background-color: ${colors.label};">${day.toUpperCase()}</td>`;
          }
          content += `<td class="period-cell" style="background-color: ${colors.label};">${period}</td>`;
          content += `<td class="period-cell" style="background-color: ${colors.label}; font-size: 8pt;">Балл</td>`;
          shiftClasses.forEach((cls) => {
            const lessons = currentSchedule.filter(
              (s) => s.classId === cls.id && s.day === day && s.shift === shift && s.period === period
            );
            content += `<td class="content-cell" style="background-color: ${colors.cell};">`;
            lessons.forEach((lesson, i) => {
              if (i > 0) content += `<br style="mso-data-placement:same-cell;">`;
              const sub = subjects.find((s) => s.id === lesson.subjectId);
              const room = rooms.find((r) => r.id === lesson.roomId);
              const roomName = room ? room.name : lesson.roomId || "";
              const difficulty = getSubjectDifficulty(lesson.subjectId);
              const bgColor = getDifficultyColor(difficulty);
              const displayName = getLessonDisplayName(sub?.name || "", lesson.direction);
              content += `<span class="subject" style="background-color: ${bgColor}; padding: 2px;">${displayName}</span>`;
              if (roomName) content += ` <span class="room">${roomName}</span>`;
              content += ` <span class="difficulty">(${difficulty})</span>`;
            });
            content += `</td>`;
          });
          content += `</tr>`;
        });
        content += `<tr>`;
        content += `<td colspan="2" class="day-total" style="background-color: ${colors.label}; text-align: right; padding-right: 8px;">Сумма баллов за день:</td>`;
        content += `<td class="day-total" style="background-color: ${colors.label};"></td>`;
        shiftClasses.forEach((cls) => {
          const dayLessons = currentSchedule.filter(
            (s) => s.classId === cls.id && s.day === day && s.shift === shift
          );
          const totalDifficulty = dayLessons.reduce(
            (sum, lesson) => sum + getSubjectDifficulty(lesson.subjectId),
            0
          );
          content += `<td class="day-total" style="background-color: ${colors.cell}; font-weight: bold;">${totalDifficulty}</td>`;
        });
        content += `</tr>`;
        content += `<tr><td colspan="${3 + shiftClasses.length}" style="height: 3px; background-color: #000000; border: none;"></td></tr>`;
      });
      content += `<tr>`;
      content += `<td colspan="3" class="week-total" style="text-align: right; padding-right: 8px;">ВСЕГО БАЛЛОВ ЗА НЕДЕЛЮ:</td>`;
      shiftClasses.forEach((cls) => {
        const weekLessons = currentSchedule.filter((s) => s.classId === cls.id && s.shift === shift);
        const weekTotal = weekLessons.reduce((sum, lesson) => sum + getSubjectDifficulty(lesson.subjectId), 0);
        content += `<td class="week-total">${weekTotal}</td>`;
      });
      content += `</tr>`;
      content += `</table><br><br>`;
    });
    const styles = `
      table { border-collapse: collapse; font-family: Arial, sans-serif; width: 100%; }
      td, th { border: 1px solid #000000; text-align: center; vertical-align: middle; padding: 4px; }
      .shift-header { font-size: 16pt; font-weight: bold; background-color: #ffffff; text-align: center; border: 2px solid #000; }
      .class-header { font-size: 12pt; font-weight: bold; background-color: #ffffff; text-align: center; border: 2px solid #000; }
      .day-cell {
        font-weight: bold;
        text-transform: uppercase;
        writing-mode: vertical-lr;
        transform: rotate(180deg);
        text-align: center;
        vertical-align: middle;
        border: 2px solid #000;
        mso-rotate: 90;
      }
      .period-cell { font-weight: bold; border: 2px solid #000; }
      .content-cell { font-weight: bold; border: 1px solid #000; height: 50px; }
      .subject { font-weight: bold; }
      .room { font-size: 8pt; font-weight: bold; }
      .difficulty { font-size: 7pt; font-weight: bold; color: #666; }
      .day-total { font-size: 9pt; font-weight: bold; background-color: #fef3c7; }
      .week-total { font-size: 10pt; font-weight: bold; background-color: #fde68a; border: 2px solid #000; }
      .legend { font-size: 8pt; }
    `;
    exportService.saveAsExcel(content, `Сетка_Расписания_ВСЕ_${semester}пол.xls`, styles);
  };
  const resetManual = () => {
    setManualSwaps([]);
    setActivePick(null);
    setSwapError(null);
  };
  const triggerAuto = async () => {
    setIsOptimizing(true);
    resetManual();
    await new Promise((r) => setTimeout(r, 0));
    const next = generateSanitarySchedule({
      baseSchedule,
      subjects,
      classes: eligibleClasses.map((c) => ({ id: c.id, name: c.name, shift: c.shift })),
      periodsByShift: SHIFT_PERIODS,
      maxIterations: 1e5,
      // Увеличено для лучшей оптимизации
      maxSwaps: 1500,
      // Увеличено для большей свободы перемещений
      enforceTeacherConflicts: false
      // Учителя не учитываются
    });
    setSanitaryBase(next);
    setLastOptimizedAt((/* @__PURE__ */ new Date()).toLocaleString("ru-RU"));
    setModeLabel("auto");
    setIsOptimizing(false);
    setViewMode("overview");
  };
  const resetToBaseSchedule = async () => {
    setIsOptimizing(true);
    resetManual();
    await new Promise((r) => setTimeout(r, 0));
    const analysisByClassId = analyzeSanitarySchedule({
      schedule: baseSchedule.map((x) => ({ ...x })),
      subjects,
      classes: eligibleClasses.map((c) => ({ id: c.id, name: c.name, shift: c.shift })),
      periodsByShift: SHIFT_PERIODS
    });
    setSanitaryBase({ schedule: baseSchedule.map((x) => ({ ...x })), analysisByClassId, swapsApplied: 0 });
    setLastOptimizedAt((/* @__PURE__ */ new Date()).toLocaleString("ru-RU"));
    setModeLabel("base");
    setIsOptimizing(false);
    setViewMode("overview");
  };
  const onCellClick = (slot) => {
    if (!selectedClass) return;
    setSwapError(null);
    if (!activePick) {
      setActivePick(slot);
      return;
    }
    const same = activePick.day === slot.day && activePick.period === slot.period;
    if (same) {
      setActivePick(null);
      return;
    }
    setManualSwaps((prev) => [
      ...prev,
      { classId: selectedClass.id, shift: selectedClass.shift, from: activePick, to: slot }
    ]);
    setActivePick(null);
  };
  const classGrade = selectedClass ? gradeFromClassName(selectedClass.name) : null;
  const isVtoXI = classGrade == null ? true : classGrade >= 5;
  const okViolations = analysis ? analysis.violations.length === 0 : true;
  const dayLoadChart = reactExports.useMemo(() => {
    const rows = eligibleClasses.map((c) => sanitaryBase.analysisByClassId[c.id]).filter(Boolean);
    const totals = Object.fromEntries(DAYS.map((d) => [d, 0]));
    const count = Math.max(1, rows.length);
    for (const a of rows) {
      for (const d of DAYS) totals[d] += a.dayLoad[d] ?? 0;
    }
    const items = DAYS.map((d) => ({
      id: d,
      label: d,
      value: Math.round(totals[d] / count * 10) / 10
    }));
    const max = Math.max(...items.map((x) => x.value), 1);
    return { items, max };
  }, [eligibleClasses, sanitaryBase.analysisByClassId]);
  const criticalClasses = reactExports.useMemo(() => {
    return allClassesStats.rows.filter((r) => {
      if (r.violations === 0) return false;
      const a = sanitaryBase.analysisByClassId[r.id];
      if (!a) return false;
      const manyFirst = a.heavyFirstCount > 2;
      const manyLast = a.heavyLastCount > 2;
      const hasStrong = (a.violations || []).some(
        (v) => v.type === "heavy_consecutive" || v.type === "peak_day_not_on_recommended" || v.type === "heavy_first_or_last_more_than_once"
      );
      return manyFirst || manyLast || hasStrong;
    });
  }, [allClassesStats.rows, sanitaryBase.analysisByClassId]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Shield", className: "text-indigo-600 dark:text-indigo-400" }),
            " Санстанция (недельный шаблон)"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-500 dark:text-slate-400 mt-1", children: "Автонастройка распределяет нагрузку по требованиям, не меняя действующее расписание. Можно вручную обменять ячейки и экспортировать плакат." }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex flex-wrap items-center gap-2 text-xs", children: [
            isOptimizing ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-900 text-indigo-700 dark:text-indigo-300 font-black", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Loader", size: 14, className: "animate-spin" }),
              " Настройка…"
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-bold", children: lastOptimizedAt ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              "Обновлено: ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black", children: lastOptimizedAt })
            ] }) : "Готово" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setViewMode("overview"),
                className: `px-3 py-1.5 rounded-xl font-black border transition ${viewMode === "overview" ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600"}`,
                children: "Обзор"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setViewMode("class"),
                disabled: !selectedClass,
                className: `px-3 py-1.5 rounded-xl font-black border transition disabled:opacity-50 ${viewMode === "class" ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600"}`,
                children: "Редактор класса"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Icon,
              {
                name: "Search",
                size: 18,
                className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                placeholder: "Поиск класса...",
                value: searchTerm,
                onChange: (e) => setSearchTerm(e.target.value),
                className: "pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-44 dark:text-white"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              value: filterShift,
              onChange: (e) => setFilterShift(e.target.value),
              className: "px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-xl font-bold text-sm outline-none",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "Все смены" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: Shift.First, children: "1 смена" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: Shift.Second, children: "2 смена" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl p-1.5 pl-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-slate-500 dark:text-slate-400", children: "Полугодие:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: semester,
                onChange: (e) => onSemesterChange(Number(e.target.value)),
                className: "bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 1, children: "1-е" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 2, children: "2-е" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl p-1.5 pl-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-slate-500 dark:text-slate-400", children: "Класс:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "select",
              {
                value: selectedClassId,
                onChange: (e) => {
                  setSelectedClassId(e.target.value);
                  resetManual();
                },
                className: "bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer max-w-[220px]",
                children: filteredEligibleClasses.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c.id, children: c.name }, String(c.id)))
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { onClick: triggerAuto, className: "btn-primary btn-ripple flex items-center gap-2", children: [
            isOptimizing ? /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Loader", size: 18, className: "animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Zap", size: 18 }),
            " ",
            "Автонастройка"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: resetManual,
              className: "px-4 py-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-600 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "RotateCcw", size: 18 }),
                " Сброс правок"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: resetToBaseSchedule,
              className: "px-4 py-3 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border border-rose-100 dark:border-rose-900 rounded-xl font-bold hover:bg-rose-100 dark:hover:bg-rose-900/30 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "RotateCcw", size: 18 }),
                " Вернуть как в расписании"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: downloadPosterPng,
              disabled: isExporting || !selectedClass || viewMode !== "class",
              className: "px-4 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 dark:shadow-none flex items-center gap-2 disabled:opacity-50",
              children: isExporting ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Loader", size: 18, className: "animate-spin" }),
                " Создание..."
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Download", size: 18 }),
                " Скачать плакат"
              ] })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: downloadPosterXls,
              disabled: !selectedClass || viewMode !== "class",
              className: "px-4 py-3 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-purple-900 rounded-xl font-bold hover:bg-purple-100 dark:hover:bg-purple-900/50 transition flex items-center gap-2 disabled:opacity-50",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", size: 18 }),
                " Скачать XLS"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: downloadAllClassesXls,
              className: "px-4 py-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-600 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", size: 18 }),
                " XLS (все классы)"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: () => setShowAuditModal(true),
              className: "px-4 py-3 bg-slate-100 dark:bg-slate-700/70 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "AlertTriangle", size: 18 }),
                " Аудит"
              ]
            }
          )
        ] })
      ] }),
      swapError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900 rounded-xl text-sm font-bold text-red-700 dark:text-red-200 flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "AlertTriangle", size: 16 }),
        " ",
        swapError
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        isOpen: showAuditModal,
        onClose: () => setShowAuditModal(false),
        title: "Аудит СанПиН (все классы)",
        maxWidth: "max-w-5xl",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-slate-600 dark:text-slate-300", children: "Показаны классы с замечаниями после автонастройки. Клик по строке — перейти к классу." }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-slate-200 dark:border-slate-700 p-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider mb-2", children: "День / средняя нагрузка / норма" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("table", { className: "w-full text-xs", children: /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: dayLoadChart.items.map((item) => {
                const isHighDay = item.id === DayOfWeek.Tuesday || item.id === DayOfWeek.Wednesday || item.id === DayOfWeek.Friday;
                const labelNorm = isHighDay ? "Пик" : "Легче";
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "tr",
                  {
                    className: "border-b border-slate-100 dark:border-slate-700 last:border-0",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-1 pr-2 font-bold text-slate-700 dark:text-slate-200 w-10", children: item.label }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "py-1 pr-2 text-slate-600 dark:text-slate-300", children: [
                        item.value.toFixed(1),
                        " б."
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-1 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: isHighDay ? "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300" : "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-200",
                          children: labelNorm
                        }
                      ) })
                    ]
                  },
                  String(item.id)
                );
              }) }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-rose-200 dark:border-rose-900 p-4 bg-rose-50/50 dark:bg-rose-900/10", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-rose-700 dark:text-rose-300 uppercase tracking-wider", children: "Классы с критическими нарушениями" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-rose-700 dark:text-rose-300", children: criticalClasses.length })
              ] }),
              criticalClasses.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500 dark:text-slate-300", children: "Критические нарушения не обнаружены." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-1 text-xs", children: criticalClasses.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "li",
                {
                  className: "flex items-center justify-between gap-2 cursor-pointer hover:bg-rose-100 dark:hover:bg-rose-900/30 px-2 py-1 rounded-lg",
                  onClick: () => {
                    setSelectedClassId(r.id);
                    resetManual();
                    setViewMode("class");
                    setShowAuditModal(false);
                  },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-rose-700 dark:text-rose-200", children: r.name }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-black text-rose-500 dark:text-rose-300", children: [
                      "нарушений: ",
                      r.violations
                    ] })
                  ]
                },
                String(r.id)
              )) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left p-3 font-black text-xs uppercase tracking-wider text-slate-500", children: "Класс" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left p-3 font-black text-xs uppercase tracking-wider text-slate-500", children: "Смена" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left p-3 font-black text-xs uppercase tracking-wider text-slate-500", children: "Замечания" })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: allClassesStats.rows.filter((r) => r.violations > 0).map((r) => {
              const a = sanitaryBase.analysisByClassId[r.id];
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "tr",
                {
                  className: "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800",
                  onClick: () => {
                    setSelectedClassId(r.id);
                    resetManual();
                    setShowAuditModal(false);
                  },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 font-bold text-slate-800 dark:text-slate-100", children: r.name }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 text-slate-600 dark:text-slate-300", children: r.shift }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "p-3", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-1 text-xs font-bold text-red-700 dark:text-red-300", children: (a?.violations || []).slice(0, 6).map((v, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
                        v.type === "heavy_first_or_last_more_than_once" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                          "Тяжёлые на",
                          " ",
                          v.position === "first" ? "1-м" : "последнем",
                          ":",
                          " ",
                          v.count,
                          " раз (норма ≤ 1)"
                        ] }),
                        v.type === "heavy_consecutive" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                          "Тяжёлые подряд: ",
                          v.day,
                          " (около ",
                          v.period,
                          "-го)"
                        ] }),
                        v.type === "peak_day_not_on_recommended" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                          "Пик нагрузки на ",
                          v.peakDay,
                          " (рекомендуется Вт/Ср/Пт)"
                        ] })
                      ] }, idx)) }),
                      (a?.violations?.length || 0) > 6 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 text-[10px] text-slate-400", children: [
                        "…ещё ",
                        (a?.violations?.length || 0) - 6
                      ] })
                    ] })
                  ]
                },
                String(r.id)
              );
            }) })
          ] }) }),
          allClassesStats.rows.filter((r) => r.violations > 0).length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200 font-bold", children: "Отлично: замечаний не найдено." })
        ] })
      }
    ),
    viewMode === "overview" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider", children: "Автонастройка" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-bold text-slate-800 dark:text-white", children: "Итог по всем классам" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1 text-xs text-slate-500 dark:text-slate-400", children: "Клик по строке — открыть редактор выбранного класса (и ручные обмены)." }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 text-xs font-bold text-slate-500 dark:text-slate-400", children: [
            "Режим:",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black", children: modeLabel === "auto" ? "Автонастройка" : "Как в действующем расписании" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400", children: [
            "OK: ",
            allClassesStats.ok,
            " / ",
            allClassesStats.total
          ] }),
          allClassesStats.totalViolations > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400", children: [
            "Нарушений: ",
            allClassesStats.totalViolations
          ] }),
          allClassesStats.totalGaps > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400", children: [
            "Форточек: ",
            allClassesStats.totalGaps
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-700", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-4 mb-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider", children: "График" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-bold text-slate-800 dark:text-white", children: "Средняя нагрузка по дням" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-slate-500 dark:text-slate-400 mt-1", children: "Среднее по всем классам (баллы по шкале трудности)." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-500 bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2", children: "Пик: Вт/Ср/Пт" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(BarChart, { items: dayLoadChart.items, max: dayLoadChart.max, barClassName: "bg-indigo-600" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-700", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider", children: "Подсказки" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-sm font-bold text-slate-700 dark:text-slate-200 mt-2 space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              "1) Жми ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black", children: "Автонастройка" }),
              " → смотри, где остались замечания."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "2) Открой класс → сделай 1–2 обмена вокруг тяжёлых предметов." }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              "3) Экспортируй ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black", children: "XLS (все классы)" }),
              "."
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 max-h-[520px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "sticky top-0 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left p-3 font-black text-xs uppercase tracking-wider text-slate-500", children: "Класс" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left p-3 font-black text-xs uppercase tracking-wider text-slate-500", children: "Смена" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-right p-3 font-black text-xs uppercase tracking-wider text-slate-500", children: "Замечания" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: allClassesStats.rows.filter((r) => {
          const q = searchTerm.trim().toLowerCase();
          const matchesQ = !q || r.name.toLowerCase().includes(q);
          const matchesShift = filterShift === "all" || r.shift === filterShift;
          return matchesQ && matchesShift;
        }).map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "tr",
          {
            className: `cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${r.id === selectedClassId ? "bg-indigo-50/60 dark:bg-indigo-900/20" : ""}`,
            onClick: () => {
              setSelectedClassId(r.id);
              resetManual();
              setViewMode("class");
            },
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 font-bold text-slate-800 dark:text-slate-100", children: r.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 text-slate-600 dark:text-slate-300", children: r.shift }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 text-right font-black", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: r.violations === 0 ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400",
                  children: r.violations
                }
              ) })
            ]
          },
          String(r.id)
        )) })
      ] }) })
    ] }),
    viewMode === "class" && selectedClass && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 xl:grid-cols-3 gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "xl:col-span-2 bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-4 mb-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider", children: "Ручная правка" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-bold text-slate-800 dark:text-white", children: "Нажми ячейку → нажми вторую ячейку, чтобы обменять" })
          ] }),
          activePick && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-900 rounded-xl px-3 py-2", children: [
            "Выбрано: ",
            activePick.day,
            " • ",
            activePick.period,
            " урок"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: posterRef, className: "bg-white text-slate-900 p-6 rounded-xl border border-slate-200", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-end justify-between gap-4 border-b-2 border-slate-800 pb-3 mb-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-500 uppercase tracking-wider", children: "Плакат для санстанции" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-2xl font-black tracking-tight", children: selectedClass.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-bold text-slate-500 uppercase tracking-wider mt-1", children: [
                selectedClass.shift,
                " • ",
                semester,
                "-е полугодие"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider", children: "Версия" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold", children: manualSwaps.length ? `Правки: ${manualSwaps.length}` : `Авто` })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse border-2 border-black text-center text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border-2 border-black bg-slate-100 w-12", children: "Урок" }),
              DAYS.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "th",
                {
                  className: "border-2 border-black bg-slate-100 py-2 font-black uppercase tracking-wider",
                  children: d
                },
                String(d)
              ))
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: periods.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border-2 border-black font-black bg-slate-50", children: p }),
              DAYS.map((day) => {
                const k = slotId({ day, period: p });
                const items = sanitaryGrid.get(k) || [];
                const isPicked = activePick && activePick.day === day && activePick.period === p;
                const hasChanges = manualSwaps.some(
                  (s) => s.from.day === day && s.from.period === p || s.to.day === day && s.to.period === p
                );
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "td",
                  {
                    onClick: () => onCellClick({ day, period: p }),
                    className: [
                      "border-2 border-black p-2 align-top cursor-pointer select-none transition",
                      isPicked ? "ring-4 ring-indigo-400 ring-inset bg-indigo-50" : "hover:bg-slate-50",
                      hasChanges ? "bg-amber-50" : ""
                    ].join(" "),
                    children: items.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-slate-300 font-bold", children: "—" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-1", children: items.map((it) => {
                      const subj = subjectsById.get(it.subjectId);
                      const room = it.roomId ? roomsById.get(it.roomId) : void 0;
                      const roomName = room ? room.name : it.roomId || "";
                      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "div",
                        {
                          className: "leading-tight",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-black", children: subj?.name || "—" }),
                            (it.direction || roomName) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[10px] font-bold text-slate-500", children: [
                              it.direction ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mr-2", children: it.direction }) : null,
                              roomName ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                                "каб. ",
                                roomName
                              ] }) : null
                            ] })
                          ]
                        },
                        String(it.id)
                      );
                    }) })
                  },
                  String(k)
                );
              })
            ] }, String(p))) })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "Сформировано автоматически • Для проверки санстанции" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-mono", children: [
              "swaps:auto ",
              sanitaryBase.swapsApplied,
              " • manual ",
              manualSwaps.length
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider", children: "Автонастройка" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-bold text-slate-800 dark:text-white", children: "Итог по всем классам" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200", children: [
              "OK: ",
              allClassesStats.ok,
              " / ",
              allClassesStats.total
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 text-xs text-slate-500 dark:text-slate-400", children: "Автонастройка всегда выполняется сразу для всей недели и всех классов. Выбор класса влияет только на просмотр и ручные правки." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 max-h-[320px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "sticky top-0 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left p-3 font-black text-xs uppercase tracking-wider text-slate-500", children: "Класс" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left p-3 font-black text-xs uppercase tracking-wider text-slate-500", children: "Смена" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-right p-3 font-black text-xs uppercase tracking-wider text-slate-500", children: "Замечания" })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-700", children: allClassesStats.rows.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "tr",
              {
                className: `cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${r.id === selectedClassId ? "bg-indigo-50/60 dark:bg-indigo-900/20" : ""}`,
                onClick: () => {
                  setSelectedClassId(r.id);
                  resetManual();
                },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 font-bold text-slate-800 dark:text-slate-100", children: r.name }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 text-slate-600 dark:text-slate-300", children: r.shift }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 text-right font-black", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: r.violations === 0 ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400",
                      children: r.violations
                    }
                  ) })
                ]
              },
              String(r.id)
            )) })
          ] }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider", children: "Проверка требований" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-bold text-slate-800 dark:text-white", children: "Статус" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: [
                  "px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider",
                  okViolations ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
                ].join(" "),
                children: okViolations ? "Соответствует" : "Есть замечания"
              }
            )
          ] }),
          !isVtoXI && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 text-xs font-bold text-slate-500 bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl p-3", children: "Для классов ниже V требования по “тяжёлым предметам” не применяются в полном объёме (по текущей логике проверки)." }),
          analysis && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] font-black text-slate-400 uppercase tracking-wider", children: "Тяжёлые на 1-м" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-2xl font-black text-slate-800 dark:text-white", children: analysis.heavyFirstCount }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] font-bold text-slate-500", children: "Норма: ≤ 1 / нед." })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] font-black text-slate-400 uppercase tracking-wider", children: "Тяжёлые на последнем" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-2xl font-black text-slate-800 dark:text-white", children: analysis.heavyLastCount }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] font-bold text-slate-500", children: "Норма: ≤ 1 / нед." })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-700", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider mb-2", children: "Нагрузка (баллы) по дням" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: DAYS.map((d) => {
                const v = analysis.dayLoad[d] ?? 0;
                const isPeak = analysis.peakDay === d;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 text-xs font-black text-slate-600 dark:text-slate-300", children: d }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: `h-2 ${isPeak ? "bg-indigo-600" : "bg-slate-400"}`,
                      style: { width: `${Math.min(100, v / 70 * 100)}%` }
                    }
                  ) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 text-right text-xs font-black text-slate-700 dark:text-slate-200", children: v.toFixed(0) })
                ] }, String(d));
              }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 text-[10px] text-slate-400", children: "Пик рекомендуется на Вт/Ср и/или Пт (V–XI)." })
            ] }),
            !okViolations && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-red-700 dark:text-red-300 uppercase tracking-wider mb-2", children: "Замечания" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "text-xs font-bold text-red-700 dark:text-red-200 space-y-1", children: analysis.violations.slice(0, 8).map((viol, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
                viol.type === "heavy_first_or_last_more_than_once" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  "Тяжёлые на",
                  " ",
                  viol.position === "first" ? "1-м" : "последнем",
                  " уроке:",
                  " ",
                  viol.count,
                  " раз (норма ≤ 1)"
                ] }),
                viol.type === "heavy_consecutive" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  "Тяжёлые подряд: ",
                  viol.day,
                  ", около ",
                  viol.period,
                  "-го урока"
                ] }),
                viol.type === "peak_day_not_on_recommended" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  "Пик нагрузки на ",
                  viol.peakDay,
                  " (рекомендуется Вт/Ср/Пт)"
                ] })
              ] }, idx)) }),
              analysis.violations.length > 8 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 text-[10px] text-red-600 dark:text-red-300", children: [
                "…ещё ",
                analysis.violations.length - 8
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 text-[10px] text-red-700/80 dark:text-red-200/80", children: "Подсказка: попробуй “Автонастройка”, а затем 1–2 обмена ячеек вокруг тяжёлых предметов (лучше на 2–4 урок)." })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-slate-400 uppercase tracking-wider", children: "Сравнение" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg font-bold text-slate-800 dark:text-white mb-3", children: "Действующее vs Санитарное" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1", children: "Действующее" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-slate-600 dark:text-slate-200", children: "Нажатия по ячейкам не влияют на это расписание." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider mb-1", children: "Для санстанции" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-amber-800/80 dark:text-amber-200/80", children: "Авто + ручные обмены • экспортируем “плакат” отсюда." })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 grid grid-cols-1 gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { className: "rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("summary", { className: "cursor-pointer select-none px-4 py-3 bg-white dark:bg-dark-900 font-bold text-slate-700 dark:text-slate-200", children: "Показать действующее (мини-таблица)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 bg-white dark:bg-dark-900", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse border border-slate-200 dark:border-slate-700 text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-slate-50 dark:bg-slate-800", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border border-slate-200 dark:border-slate-700 p-2 w-10", children: "У" }),
                DAYS.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "th",
                  {
                    className: "border border-slate-200 dark:border-slate-700 p-2",
                    children: d
                  },
                  String(d)
                ))
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: periods.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "border border-slate-200 dark:border-slate-700 p-2 font-black bg-slate-50 dark:bg-slate-800", children: p }),
                DAYS.map((day) => {
                  const k = slotId({ day, period: p });
                  const items = baseGrid.get(k) || [];
                  return /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "td",
                    {
                      className: "border border-slate-200 dark:border-slate-700 p-2 align-top",
                      children: items.map((it) => {
                        const subj = subjectsById.get(it.subjectId);
                        return /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "div",
                          {
                            className: "font-bold",
                            children: subj?.name || "—"
                          },
                          String(it.id)
                        );
                      })
                    },
                    String(k)
                  );
                })
              ] }, String(p))) })
            ] }) }) })
          ] }) })
        ] })
      ] })
    ] })
  ] });
}

const PrintPreviewModal = ({ isOpen, onClose, title, htmlContent }) => {
  const [scale, setScale] = reactExports.useState(0.6);
  reactExports.useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);
  if (!isOpen) return null;
  const fullHtml = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body { margin: 0; padding: 20px; font-family: 'Segoe UI', Arial, sans-serif; background: white; }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid #cbd5e1; padding: 6px 10px; font-size: 12px; }
                th { background: #f1f5f9; font-weight: bold; }
            </style>
        </head>
        <body>${htmlContent}</body>
        </html>
    `;
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-lg font-bold text-slate-800 dark:text-white", children: title }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => setScale((s) => Math.max(0.3, s - 0.1)), className: "p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded", children: "−" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              Math.round(scale * 100),
              "%"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => setScale((s) => Math.min(1.5, s + 0.1)), className: "p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded", children: "+" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: onClose,
              className: "p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "X", size: 20 })
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-auto bg-slate-100 dark:bg-slate-900 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "bg-white shadow-lg mx-auto origin-top",
          style: { width: "210mm", transform: `scale(${scale})`, transformOrigin: "top center" },
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "iframe",
            {
              srcDoc: fullHtml,
              className: "w-full border-0",
              style: { width: "210mm", height: "297mm" },
              title: "preview"
            }
          )
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-6 py-4 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: onClose,
            className: "px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium",
            children: "Закрыть"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            onClick: () => window.print(),
            className: "px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors text-sm font-medium",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Printer", size: 16, className: "inline mr-2" }),
              "Печать"
            ]
          }
        )
      ] })
    ] }) }),
    document.body
  );
};

function normalizeSubjectName(name) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}
function isBelarusianName(name) {
  const n = normalizeSubjectName(name);
  return n.includes("белорус") || n.includes("беларус");
}
function isRussianLiterature(name) {
  const n = normalizeSubjectName(name);
  if (isBelarusianName(n)) return false;
  return n.includes("русск") && (n.includes("литератур") || n.includes("літаратур"));
}
function isRussianLanguage(name) {
  const n = normalizeSubjectName(name);
  if (isBelarusianName(n)) return false;
  return n.includes("русск") && n.includes("язык") && !isRussianLiterature(name);
}
function isBelarusianLiterature(name) {
  const n = normalizeSubjectName(name);
  return isBelarusianName(n) && (n.includes("литератур") || n.includes("літаратур"));
}
function isBelarusianLanguage(name) {
  const n = normalizeSubjectName(name);
  if (n.includes("беларуская мова") || n.includes("белорусская мова")) return true;
  return isBelarusianName(n) && n.includes("язык") && !isBelarusianLiterature(name);
}
function isLangLitMergedSubject(name) {
  return isRussianLanguage(name) || isRussianLiterature(name) || isBelarusianLanguage(name) || isBelarusianLiterature(name);
}
function buildMergedLangGroup(title, members, markOf) {
  if (members.length === 0) return null;
  const markById = /* @__PURE__ */ new Map();
  members.forEach((m) => {
    const mark = markOf(m.name);
    if (mark) markById.set(m.id, mark);
  });
  return { title, subjectIds: members.map((m) => m.id), markById };
}
function buildPosterSubjectGroups(subjectList) {
  const groups = [];
  const russian = buildMergedLangGroup(
    "Русский язык и литература",
    subjectList.filter((s) => isRussianLanguage(s.name) || isRussianLiterature(s.name)),
    (name) => isRussianLiterature(name) ? "Л" : isRussianLanguage(name) ? "Я" : void 0
  );
  const belarusian = buildMergedLangGroup(
    "Белорусский язык и литература",
    subjectList.filter((s) => isBelarusianLanguage(s.name) || isBelarusianLiterature(s.name)),
    (name) => isBelarusianLiterature(name) ? "Л" : isBelarusianLanguage(name) ? "Я" : void 0
  );
  if (russian) groups.push(russian);
  if (belarusian) groups.push(belarusian);
  for (const subject of subjectList) {
    if (isLangLitMergedSubject(subject.name)) continue;
    groups.push({ title: subject.name, subjectIds: [subject.id], markById: /* @__PURE__ */ new Map() });
  }
  return groups;
}
const MatrixPrintContent = ({ classes, matrixGrade, currentSchedule, subjects, rooms }) => {
  const targetClasses = classes.filter((c) => c.name.startsWith(matrixGrade)).sort((a, b) => a.name.localeCompare(b.name));
  const shifts = Array.from(new Set(targetClasses.map((c) => c.shift))).sort();
  const dayStyles = {
    [DayOfWeek.Monday]: { label: "bg-red-200", cell: "bg-red-100" },
    [DayOfWeek.Tuesday]: { label: "bg-orange-200", cell: "bg-orange-100" },
    [DayOfWeek.Wednesday]: { label: "bg-yellow-200", cell: "bg-yellow-100" },
    [DayOfWeek.Thursday]: { label: "bg-green-200", cell: "bg-green-100" },
    [DayOfWeek.Friday]: { label: "bg-blue-200", cell: "bg-blue-100" }
  };
  if (targetClasses.length === 0)
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center p-10", children: "Нет классов для выбранной параллели" });
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-sans text-black", children: shifts.map((shift) => {
    const shiftClasses = targetClasses.filter((c) => c.shift === shift);
    const periods = SHIFT_PERIODS[shift];
    if (shiftClasses.length === 0) return null;
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-10 page-break-inside-avoid", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse border-2 border-black text-center text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("thead", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border-2 border-black w-8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border-2 border-black w-8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "th",
            {
              colSpan: shiftClasses.length,
              className: "border-2 border-black py-2 text-xl uppercase font-black tracking-widest bg-white",
              children: shift
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border-2 border-black w-8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "border-2 border-black w-8" }),
          shiftClasses.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "th",
            {
              className: "border-2 border-black py-2 font-bold text-lg bg-white w-32",
              children: c.name
            },
            String(c.id)
          ))
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: DAYS.map((day) => {
        const styles = dayStyles[day] || { label: "bg-gray-200", cell: "bg-gray-100" };
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(React.Fragment, { children: [
          periods.map((period, pIndex) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            pIndex === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "td",
              {
                rowSpan: periods.length,
                className: `border-2 border-black font-bold uppercase text-xs writing-vertical-lr rotate-180 p-1 ${styles.label}`,
                style: {
                  writingMode: "vertical-lr",
                  transform: "rotate(180deg)"
                },
                children: day === DayOfWeek.Monday ? "ПОНЕДЕЛЬНИК" : day === DayOfWeek.Tuesday ? "ВТОРНИК" : day === DayOfWeek.Wednesday ? "СРЕДА" : day === DayOfWeek.Thursday ? "ЧЕТВЕРГ" : day === DayOfWeek.Friday ? "ПЯТНИЦА" : day
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "td",
              {
                className: `border-2 border-black font-bold text-base ${styles.label}`,
                children: period
              }
            ),
            shiftClasses.map((cls) => {
              const lessons = currentSchedule.filter(
                (s) => s.classId === cls.id && s.day === day && s.shift === shift && s.period === period
              );
              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                "td",
                {
                  className: `border-2 border-black p-1 h-12 ${styles.cell}`,
                  children: lessons.map((lesson) => {
                    const subj = subjects.find(
                      (s) => s.id === lesson.subjectId
                    );
                    const room = rooms.find(
                      (r) => r.id === lesson.roomId
                    );
                    const roomName = room ? room.name : lesson.roomId || "";
                    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        className: "flex justify-center items-center gap-1 leading-tight text-sm font-bold",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: subj?.name }),
                          roomName && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black", children: roomName })
                        ]
                      },
                      String(lesson.id)
                    );
                  })
                },
                String(cls.id)
              );
            })
          ] }, `${String(day)}-${period}`)),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { className: "h-1 bg-black border-2 border-black", children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 2 + shiftClasses.length }) })
        ] }, String(day));
      }) })
    ] }) }, String(shift));
  }) });
};
const ExportPage = () => {
  const { subjects, teachers, classes, rooms, settings } = useStaticData();
  const {
    schedule1,
    schedule2,
    substitutions
  } = useScheduleData();
  const { addToast } = useToast();
  const printRef1 = reactExports.useRef(null);
  const printRef2 = reactExports.useRef(null);
  const [exportDate, setExportDate] = reactExports.useState(formatDateISO());
  const [exportSemester, setExportSemester] = reactExports.useState(() => {
    return getActiveSemester(/* @__PURE__ */ new Date(), settings) ?? 2;
  });
  const [isGenerating, setIsGenerating] = reactExports.useState(false);
  const [isMatrixPrintOpen, setIsMatrixPrintOpen] = reactExports.useState(false);
  const [matrixGrade, setMatrixGrade] = reactExports.useState("");
  const [previewOpen, setPreviewOpen] = reactExports.useState(false);
  const [previewTitle, setPreviewTitle] = reactExports.useState("");
  const [previewHtml, setPreviewHtml] = reactExports.useState("");
  const [exportClassId, setExportClassId] = reactExports.useState(classes[0]?.id || "");
  const [activeExportTab, setActiveExportTab] = reactExports.useState("data");
  const getScheduleForExport = () => exportSemester === 2 ? schedule2 : schedule1;
  const schedule1ById = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    schedule1.forEach((s) => map.set(s.id, s));
    return map;
  }, [schedule1]);
  const schedule2ById = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    schedule2.forEach((s) => map.set(s.id, s));
    return map;
  }, [schedule2]);
  const getScheduleItemById = reactExports.useCallback(
    (id) => schedule1ById.get(id) || schedule2ById.get(id),
    [schedule1ById, schedule2ById]
  );
  const availableGrades = reactExports.useMemo(() => {
    const grades = /* @__PURE__ */ new Set();
    classes.forEach((c) => {
      const match = c.name.match(/^(\d+)/);
      if (match) grades.add(match[1]);
    });
    return Array.from(grades).sort((a, b) => parseInt(a) - parseInt(b));
  }, [classes]);
  reactExports.useEffect(() => {
    if (availableGrades.length > 0 && !matrixGrade) {
      setMatrixGrade(availableGrades[0]);
    }
  }, [availableGrades, matrixGrade]);
  const exportStyledExcel = () => {
    const currentSchedule = getScheduleForExport();
    const scheduleMap = /* @__PURE__ */ new Map();
    currentSchedule.forEach((s) => {
      const key = `${s.day}|${s.shift}|${s.classId}|${s.period}`;
      if (!scheduleMap.has(key)) scheduleMap.set(key, []);
      scheduleMap.get(key).push(s);
    });
    let content = `<table>`;
    DAYS.forEach((day) => {
      content += `<tr><td colspan="8" style="background-color:#4f46e5; color:white; font-size:16px; font-weight:bold; text-align:center;">${day}</td></tr>`;
      [Shift.First, Shift.Second].forEach((shift) => {
        const filteredClasses = classes.filter((c) => c.shift === shift);
        if (filteredClasses.length === 0) return;
        content += `<tr><td colspan="8" style="background-color:#e0e7ff; font-weight:bold;">${shift}</td></tr>`;
        content += `<tr><th class="header">Класс</th>`;
        SHIFT_PERIODS[shift].forEach((p) => content += `<th class="header">${p} урок</th>`);
        content += `</tr>`;
        filteredClasses.forEach((c) => {
          content += `<tr><td class="class-cell">${escapeHtml(c.name)}</td>`;
          SHIFT_PERIODS[shift].forEach((p) => {
            const items = scheduleMap.get(`${day}|${shift}|${c.id}|${p}`) || [];
            content += `<td style="height: 60px;">`;
            items.forEach((item) => {
              const sub = subjectsById.get(item.subjectId);
              const teach = teachersById.get(item.teacherId);
              const room = roomsById.get(item.roomId || "");
              const roomName = room ? room.name : item.roomId;
              content += `<div style="background-color: ${sanitizeColor(sub?.color) || "#fff"}; padding: 2px; margin-bottom: 2px; border: 1px solid #eee;">
                                <div class="subject">${escapeHtml(sub?.name || "")} ${escapeHtml(item.direction || "")}</div>
                                <div class="meta">${escapeHtml(teach?.name || "")} ${roomName ? `(Каб. ${escapeHtml(roomName)})` : ""}</div>
                            </div>`;
            });
            content += `</td>`;
          });
          content += `</tr>`;
        });
      });
    });
    content += `</table>`;
    const styles = `
            td, th { border: 1px solid #999; padding: 5px; vertical-align: top; }
            .class-cell { font-size: 14px; font-weight: bold; text-align: center; vertical-align: middle; }
            .subject { font-weight: bold; font-size: 11px; }
            .meta { font-size: 10px; color: #555; }
        `;
    exportService.saveAsExcel(content, `Расписание_Гимназия22_${exportSemester}пол.xls`, styles);
  };
  const exportMatrixExcel = () => {
    const currentSchedule = getScheduleForExport();
    const scheduleMap = /* @__PURE__ */ new Map();
    currentSchedule.forEach((s) => {
      const key = `${s.teacherId}|${s.subjectId}|${s.day}|${s.period}|${s.shift}`;
      scheduleMap.set(key, s);
    });
    const dayColors = {
      [DayOfWeek.Monday]: { header: "#fecaca", cell: "#fee2e2" },
      // Red
      [DayOfWeek.Tuesday]: { header: "#fed7aa", cell: "#ffedd5" },
      // Orange
      [DayOfWeek.Wednesday]: { header: "#fef08a", cell: "#fef9c3" },
      // Yellow
      [DayOfWeek.Thursday]: { header: "#bbf7d0", cell: "#dcfce7" },
      // Green
      [DayOfWeek.Friday]: { header: "#bfdbfe", cell: "#dbeafe" }
      // Blue
    };
    let content = "";
    content += `
            <table class="doc-table" style="width: 100%; border: none;">
                <tr>
                    <td colspan="10" class="doc-left">СОГЛАСОВАНО</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">УТВЕРЖДАЮ</td>
                </tr>
                <tr>
                    <td colspan="10" class="doc-left">Председатель ПК ${escapeHtml(settings?.schoolName || "УО")}</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">Директор ${escapeHtml(settings?.schoolName || "УО")}</td>
                </tr>
                <tr>
                    <td colspan="10" class="doc-left">____________________ ${escapeHtml(settings?.unionChairName || "Ю.Г.Миханова")}</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">____________________ ${escapeHtml(settings?.directorName || "Н.В.Кисель")}</td>
                </tr>
                <tr>
                    <td colspan="10" class="doc-left">"__"_ __________ ${settings?.currentYear || (/* @__PURE__ */ new Date()).getFullYear()}г.</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">"__" __________ ${settings?.currentYear || (/* @__PURE__ */ new Date()).getFullYear()}г.</td>
                </tr>
            </table>
            <br/>
        `;
    [Shift.First, Shift.Second].forEach((shift) => {
      const periods = SHIFT_PERIODS[shift];
      content += `<table>`;
      content += `<tr>
                <th rowspan="3" class="header" style="border: 2px solid #000; width: 150px; background-color: #e9d5ff;">Учебный предмет</th>
                <th rowspan="3" class="header" style="border: 2px solid #000; width: 200px; background-color: #e9d5ff;">ФИО</th>
                <th colspan="${DAYS.length * periods.length}" class="header" style="border: 2px solid #000; font-size: 14px; background-color: #f3f4f6;">День недели</th>
            </tr>`;
      content += `<tr>`;
      DAYS.forEach((day) => {
        const bg = dayColors[day]?.header || "#f3f4f6";
        content += `<th colspan="${periods.length}" class="header" style="border: 2px solid #000; background-color: ${bg};">${day}</th>`;
      });
      content += `</tr>`;
      content += `<tr>`;
      DAYS.forEach((day) => {
        const bg = dayColors[day]?.header || "#f3f4f6";
        periods.forEach(
          (_p) => content += `<th class="header" style="border-bottom: 2px solid #000; background-color: ${bg};">Урок</th>`
        );
      });
      content += `</tr>`;
      const shiftGray = "#e5e7eb";
      content += `<tr>
                <th class="header" style="border: 2px solid #000; background-color: ${shiftGray};">${shift}</th>
                <th class="header" style="border: 2px solid #000; background-color: ${shiftGray};"></th>
            `;
      DAYS.forEach((day) => {
        const bg = dayColors[day]?.header || "#f3f4f6";
        periods.forEach(
          (p) => content += `<th class="header" style="width: 40px; background-color: ${bg};">${p}</th>`
        );
      });
      content += `</tr>`;
      buildPosterSubjectGroups(subjects).forEach((group) => {
        const filteredTeachers = teachers.filter(
          (t) => t.subjectIds.some((id) => group.subjectIds.includes(id)) && t.shifts.includes(shift)
        );
        if (filteredTeachers.length === 0) return;
        filteredTeachers.forEach((teacher, tIndex) => {
          content += `<tr>`;
          if (tIndex === 0) {
            content += `<td rowspan="${filteredTeachers.length}" class="subject-cell" style="border: 2px solid #000; background-color: #e9d5ff;">${escapeHtml(group.title)}</td>`;
          }
          content += `<td class="teacher-cell" style="border-right: 2px solid #000; background-color: #e9d5ff;">${escapeHtml(teacher.name)}</td>`;
          DAYS.forEach((day) => {
            const cellBg = dayColors[day]?.cell || "#fff";
            periods.forEach((p) => {
              let item;
              let mark;
              for (const sid of group.subjectIds) {
                const found = scheduleMap.get(`${teacher.id}|${sid}|${day}|${p}|${shift}`);
                if (found) {
                  item = found;
                  mark = group.markById.get(sid);
                  break;
                }
              }
              if (item) {
                const cls = classesById.get(item.classId);
                const r = roomsById.get(item.roomId || "");
                const roomName = r ? r.name : item.roomId;
                const markHtml = mark ? `<sub>${mark}</sub>` : "";
                const room = roomName ? `<sub>${escapeHtml(roomName)}</sub>` : "";
                const dir = item.direction ? ` <span style="font-size:10px">(${escapeHtml(item.direction)})</span>` : "";
                const bgColor = cellBg;
                content += `<td style="border: 1px solid #000; font-weight: bold; background-color: ${bgColor};">${escapeHtml(cls ? cls.name : "")}${markHtml}${dir}${room}</td>`;
              } else {
                content += `<td style="border: 1px solid #000; background-color: ${cellBg};"></td>`;
              }
            });
          });
          content += `</tr>`;
        });
        content += `<tr><td colspan="${2 + DAYS.length * periods.length}" style="height: 2px; background-color: #000;"></td></tr>`;
      });
      content += `</table><br/><br/>`;
    });
    content += `
            <br/>
            <table class="doc-table" style="width: 100%; border: none;">
                <tr>
                    <td colspan="10" class="doc-left">Секретарь учебной части</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">${settings?.secretaryName || "Е.К.Шунто"}</td>
                </tr>
            </table>
        `;
    const styles = `
            table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 10pt; margin-bottom: 20px; width: 100%; }
            td, th { border: 1px solid #000; padding: 2px; vertical-align: middle; text-align: center; }
            .subject-cell { font-weight: bold; vertical-align: middle; background-color: #fff; }
            .teacher-cell { text-align: left; padding-left: 5px; }
            sub { font-size: 10px; vertical-align: sub; }
            .doc-table td { border: none !important; padding: 5px; vertical-align: top; }
            .doc-left { text-align: left; }
            .doc-right { text-align: right; }
        `;
    exportService.saveAsExcel(content, `Матрица_Расписания_${exportSemester}пол.xls`, styles);
  };
  const exportPosterMatrixExcel = () => {
    const currentSchedule = getScheduleForExport();
    const scheduleMap = /* @__PURE__ */ new Map();
    currentSchedule.forEach((s) => {
      const key = `${s.teacherId}|${s.subjectId}|${s.day}|${s.period}|${s.shift}`;
      scheduleMap.set(key, s);
    });
    const dayColors = {
      [DayOfWeek.Monday]: { header: "#fecaca", cell: "#fee2e2" },
      // Red
      [DayOfWeek.Tuesday]: { header: "#fed7aa", cell: "#ffedd5" },
      // Orange
      [DayOfWeek.Wednesday]: { header: "#fef08a", cell: "#fef9c3" },
      // Yellow
      [DayOfWeek.Thursday]: { header: "#bbf7d0", cell: "#dcfce7" },
      // Green
      [DayOfWeek.Friday]: { header: "#bfdbfe", cell: "#dbeafe" }
      // Blue
    };
    let content = "";
    content += `
            <table class="doc-table" style="width: 100%; border: none;">
                <tr>
                    <td colspan="10" class="doc-left">СОГЛАСОВАНО</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">УТВЕРЖДАЮ</td>
                </tr>
                <tr>
                    <td colspan="10" class="doc-left">Председатель ПК ${settings?.schoolName || "УО"}</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">Директор ${settings?.schoolName || "УО"}</td>
                </tr>
                <tr>
                    <td colspan="10" class="doc-left">____________________ ${settings?.unionChairName || "Ю.Г.Миханова"}</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">____________________ ${settings?.directorName || "Н.В.Кисель"}</td>
                </tr>
                <tr>
                    <td colspan="10" class="doc-left">"__"_ __________ ${settings?.currentYear || (/* @__PURE__ */ new Date()).getFullYear()}г.</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">"__" __________ ${settings?.currentYear || (/* @__PURE__ */ new Date()).getFullYear()}г.</td>
                </tr>
            </table>
            <br/>
        `;
    [Shift.First, Shift.Second].forEach((shift) => {
      const periods = SHIFT_PERIODS[shift];
      content += `<table>`;
      content += `<tr>
                <th rowspan="3" class="header" style="border: 3px solid #000; width: 350px; background-color: #e9d5ff; font-size: 24pt;">Учебный предмет</th>
                <th rowspan="3" class="header" style="border: 3px solid #000; width: 450px; background-color: #e9d5ff; font-size: 24pt;">ФИО</th>
                <th colspan="${DAYS.length * periods.length}" class="header" style="border: 3px solid #000; font-size: 24pt; background-color: #f3f4f6;">День недели</th>
            </tr>`;
      content += `<tr>`;
      DAYS.forEach((day) => {
        const bg = dayColors[day]?.header || "#f3f4f6";
        content += `<th colspan="${periods.length}" class="header" style="border: 3px solid #000; background-color: ${bg}; font-size: 20pt;">${day}</th>`;
      });
      content += `</tr>`;
      content += `<tr>`;
      DAYS.forEach((day) => {
        const bg = dayColors[day]?.header || "#f3f4f6";
        content += `<th colspan="${periods.length}" class="header" style="border-bottom: 3px solid #000; background-color: ${bg}; font-size: 16pt;">Урок</th>`;
      });
      content += `</tr>`;
      const shiftGray = "#e5e7eb";
      content += `<tr>
                <th class="header" style="border: 3px solid #000; background-color: ${shiftGray}; font-size: 24pt;">${shift}</th>
                <th class="header" style="border: 3px solid #000; background-color: ${shiftGray};"></th>
            `;
      DAYS.forEach((day) => {
        const bg = dayColors[day]?.header || "#f3f4f6";
        periods.forEach(
          (p) => content += `<th class="header" style="width: 20px; background-color: ${bg}; font-size: 16pt;">${p}</th>`
        );
      });
      content += `</tr>`;
      buildPosterSubjectGroups(subjects).forEach((group) => {
        const filteredTeachers = teachers.filter(
          (t) => t.subjectIds.some((id) => group.subjectIds.includes(id)) && t.shifts.includes(shift)
        );
        if (filteredTeachers.length === 0) return;
        filteredTeachers.forEach((teacher, tIndex) => {
          content += `<tr>`;
          if (tIndex === 0) {
            content += `<td rowspan="${filteredTeachers.length}" class="subject-cell" style="border: 3px solid #000; background-color: #e9d5ff;">${escapeHtml(group.title)}</td>`;
          }
          content += `<td class="teacher-cell" style="border-right: 3px solid #000; background-color: #e9d5ff; font-weight: bold;">${escapeHtml(teacher.name)}</td>`;
          DAYS.forEach((day) => {
            const cellBg = dayColors[day]?.cell || "#fff";
            periods.forEach((p) => {
              let item;
              let mark;
              for (const sid of group.subjectIds) {
                const found = scheduleMap.get(`${teacher.id}|${sid}|${day}|${p}|${shift}`);
                if (found) {
                  item = found;
                  mark = group.markById.get(sid);
                  break;
                }
              }
              if (item) {
                const cls = classes.find((c) => c.id === item.classId);
                const r = rooms.find((rm) => rm.id === item.roomId);
                const roomName = r ? r.name : item.roomId;
                const markHtml = mark ? `<sub>${mark}</sub>` : "";
                const room = roomName ? `<sub>${escapeHtml(roomName)}</sub>` : "";
                const dir = item.direction ? ` <span class="dir">(${escapeHtml(item.direction)})</span>` : "";
                content += `<td class="class-cell" style="border: 1px solid #000; font-weight: bold; background-color: ${cellBg}; height: 72px;">${escapeHtml(cls ? cls.name : "")}${markHtml}${dir}${room}</td>`;
              } else {
                content += `<td style="border: 1px solid #000; background-color: ${cellBg};"></td>`;
              }
            });
          });
          content += `</tr>`;
        });
        content += `<tr><td colspan="${2 + DAYS.length * periods.length}" style="height: 4px; background-color: #000;"></td></tr>`;
      });
      content += `</table><br/><br/>`;
    });
    content += `
            <br/>
            <table class="doc-table" style="width: 100%; border: none;">
                <tr>
                    <td colspan="10" class="doc-left">Секретарь учебной части</td>
                    <td colspan="17"></td>
                    <td colspan="10" class="doc-right">${settings?.secretaryName || "Е.К.Шунто"}</td>
                </tr>
            </table>
        `;
    const styles = `
            table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 18pt; margin-bottom: 40px; width: 100%; }
            td, th { border: 2px solid #000; padding: 4px; vertical-align: middle; text-align: center; }
            .subject-cell { font-weight: bold; vertical-align: middle; background-color: #fff; font-size: 22pt; }
            .teacher-cell { text-align: left; padding-left: 10px; font-size: 26pt; font-weight: bold; }
            .class-cell { font-size: 22pt; font-weight: bold; }
            .dir { font-size: 16pt; }
            sub { font-size: 16pt; vertical-align: sub; }
            .doc-table td { border: none !important; padding: 10px; vertical-align: top; font-size: 16pt; }
            .doc-left { text-align: left; }
            .doc-right { text-align: right; }
        `;
    exportService.saveAsExcel(content, `Плакат_Матрица_${exportSemester}пол.xls`, styles);
  };
  const downloadGradeMatrixExcel = () => {
    const currentSchedule = getScheduleForExport();
    const scheduleMap = /* @__PURE__ */ new Map();
    currentSchedule.forEach((s) => {
      const key = `${s.day}|${s.shift}|${s.classId}|${s.period}`;
      if (!scheduleMap.has(key)) scheduleMap.set(key, []);
      scheduleMap.get(key).push(s);
    });
    const targetClasses = classes.filter((c) => c.name.startsWith(matrixGrade)).sort((a, b) => a.name.localeCompare(b.name));
    const shifts = Array.from(new Set(targetClasses.map((c) => c.shift))).sort();
    const dayStyles = {
      [DayOfWeek.Monday]: { label: "#fecaca", cell: "#fee2e2" },
      // Red 200/100
      [DayOfWeek.Tuesday]: { label: "#fed7aa", cell: "#ffedd5" },
      // Orange 200/100
      [DayOfWeek.Wednesday]: { label: "#fef08a", cell: "#fef9c3" },
      // Yellow 200/100
      [DayOfWeek.Thursday]: { label: "#bbf7d0", cell: "#dcfce7" },
      // Green 200/100
      [DayOfWeek.Friday]: { label: "#bfdbfe", cell: "#dbeafe" }
      // Blue 200/100
    };
    const school = escapeHtml(settings?.schoolName || "УО");
    const director = escapeHtml(settings?.directorName || "Н.В.Кисель");
    const secretary = escapeHtml(settings?.secretaryName || "Е.К.Шунто");
    const year = settings?.currentYear || (/* @__PURE__ */ new Date()).getFullYear();
    const PAGE_W_PT = 700;
    const PAGE_H_PT = 770;
    const shiftTables = shifts.map((shift) => {
      const shiftClasses = targetClasses.filter((c) => c.shift === shift);
      return { shift, shiftClasses, periods: SHIFT_PERIODS[shift] };
    }).filter((s) => s.shiftClasses.length > 0);
    const maxClasses = Math.max(1, ...shiftTables.map((t) => t.shiftClasses.length));
    const maxPeriods = Math.max(1, ...shiftTables.map((t) => t.periods.length));
    const dataRows = DAYS.length * maxPeriods;
    const overheadPt = 4 * 16 + 10 + 22 + 24 + 10 + 22;
    const sepPt = DAYS.length * 3;
    const dayColPt = 42;
    const periodColPt = 32;
    const classColPt = Math.max(96, Math.floor((PAGE_W_PT - dayColPt - periodColPt) / maxClasses));
    const lessonLine = (lesson) => {
      const sub = subjects.find((s) => s.id === lesson.subjectId);
      const room = rooms.find((r) => r.id === lesson.roomId);
      const roomName = room ? room.name : lesson.roomId || "";
      return [sub?.name || "", roomName].filter(Boolean).join(" ");
    };
    let maxLineLen = 12;
    shiftTables.forEach(({ shift, shiftClasses, periods }) => {
      shiftClasses.forEach((cls) => {
        DAYS.forEach((day) => {
          periods.forEach((period) => {
            const lessons = scheduleMap.get(`${day}|${shift}|${cls.id}|${period}`) || [];
            lessons.forEach((lesson) => {
              maxLineLen = Math.max(maxLineLen, lessonLine(lesson).length);
            });
          });
        });
      });
    });
    const fontPt = Math.min(
      13,
      Math.max(8, Math.floor(classColPt / Math.max(8, maxLineLen * 0.46)))
    );
    const lineHPt = Math.max(14, fontPt + 6);
    const rowHeightPt = Math.max(lineHPt, Math.floor((PAGE_H_PT - overheadPt - sepPt) / dataRows));
    const headerFontPt = Math.max(9, fontPt);
    const colWidth = (index) => index === 0 ? dayColPt : index === 1 ? periodColPt : classColPt;
    const docCell = (index, text, align) => {
      const cls = align === "left" ? "doc-left" : align === "right" ? "doc-right" : "doc-spacer";
      const w = colWidth(index);
      const excelW = Math.max(3, Math.round(w / 5.25));
      return `<td class="${cls}" style="width:${w}pt;mso-width-source:userset;mso-width-alt:${excelW * 256}">${text}</td>`;
    };
    const headerRows = (cols) => {
      const line = (text) => {
        const tds = Array.from(
          { length: cols },
          (_, i) => docCell(i, i === cols - 1 ? text : "", i === cols - 1 ? "right" : "spacer")
        ).join("");
        return `<tr class="doc-row">${tds}</tr>`;
      };
      const spacer = `<tr class="empty-row">${Array.from({ length: cols }, (_, i) => docCell(i, "", "spacer")).join("")}</tr>`;
      return `${line("УТВЕРЖДАЮ")}${line(`Директор ${school}`)}${line(`____________________ ${director}`)}${line(`"__" __________ ${year}г.`)}${spacer}`;
    };
    const footerRows = (cols) => {
      const spacer = `<tr class="empty-row">${Array.from({ length: cols }, (_, i) => docCell(i, "", "spacer")).join("")}</tr>`;
      const tds = Array.from({ length: cols }, (_, i) => {
        if (i === 0) return docCell(i, "Секретарь учебной части", "left");
        if (i === cols - 1) return docCell(i, secretary, "right");
        return docCell(i, "", "spacer");
      }).join("");
      return `${spacer}<tr class="doc-row">${tds}</tr>`;
    };
    let content = "";
    shiftTables.forEach(({ shift, shiftClasses, periods }, tableIndex) => {
      const cols = 2 + shiftClasses.length;
      content += `<table class="grid-table" style="width:${PAGE_W_PT}pt;">`;
      content += headerRows(cols);
      content += `<tr style="height:22pt;">`;
      content += `<td class="doc-spacer" style="width:${dayColPt}pt;mso-width-alt:${Math.round(dayColPt / 5.25) * 256}"></td>`;
      content += `<td class="doc-spacer" style="width:${periodColPt}pt;mso-width-alt:${Math.round(periodColPt / 5.25) * 256}"></td>`;
      content += `<td colspan="${shiftClasses.length}" class="shift-header">${shift}</td>`;
      content += `</tr>`;
      content += `<tr style="height:24pt;">`;
      content += `<td class="doc-spacer" style="width:${dayColPt}pt;mso-width-alt:${Math.round(dayColPt / 5.25) * 256}"></td>`;
      content += `<td class="doc-spacer" style="width:${periodColPt}pt;mso-width-alt:${Math.round(periodColPt / 5.25) * 256}"></td>`;
      shiftClasses.forEach((c) => {
        content += `<td class="class-header" style="width:${classColPt}pt;mso-width-alt:${Math.round(classColPt / 5.25) * 256}">${escapeHtml(c.name)}</td>`;
      });
      content += `</tr>`;
      DAYS.forEach((day) => {
        const colors = dayStyles[day] || { label: "#e5e7eb", cell: "#f3f4f6" };
        periods.forEach((period, pIndex) => {
          const lessonsByClass = shiftClasses.map(
            (cls) => scheduleMap.get(`${day}|${shift}|${cls.id}|${period}`) || []
          );
          const linesInRow = Math.max(1, ...lessonsByClass.map((l) => l.length));
          const h = rowHeightPt * linesInRow;
          content += `<tr style="height:${h}pt;">`;
          if (pIndex === 0) {
            content += `<td rowspan="${periods.length}" class="day-cell" style="background-color: ${colors.label};">${day.toUpperCase()}</td>`;
          }
          content += `<td class="period-cell" style="background-color: ${colors.label}; height:${h}pt;">${period}</td>`;
          shiftClasses.forEach((_cls, ci) => {
            const lessons = lessonsByClass[ci];
            const wrapCls = lessons.length > 1 ? " wrap-cell" : "";
            content += `<td class="content-cell${wrapCls}" style="background-color: ${colors.cell}; height:${h}pt;">`;
            lessons.forEach((lesson, i) => {
              if (i > 0) content += `<br style="mso-data-placement:same-cell;">`;
              const line = escapeHtml(lessonLine(lesson)).replace(/ /g, "&#160;");
              content += `<span class="lesson">${line}</span>`;
            });
            content += `</td>`;
          });
          content += `</tr>`;
        });
        content += `<tr><td colspan="${2 + shiftClasses.length}" style="height: 3px; background-color: #000000; border: none;"></td></tr>`;
      });
      content += footerRows(cols);
      content += `</table>`;
      if (tableIndex < shiftTables.length - 1) {
        content += `<br style="page-break-before:always; mso-special-character:line-break; page-break-after:always;">`;
      }
    });
    const styles = `
            @page { size: A4 portrait; margin: 6mm; }
            table { width: ${PAGE_W_PT}pt !important; }
            table.grid-table { border-collapse: collapse; font-family: "Arial Narrow", Arial, sans-serif; font-size: ${fontPt}pt; table-layout: fixed; width: ${PAGE_W_PT}pt !important; }
            td, th { border: 1px solid #000; padding: 1px 3px; vertical-align: middle; text-align: center; font-size: ${fontPt}pt; line-height: 1.1; word-break: keep-all; overflow-wrap: normal; mso-char-wrap: 0; }
            .shift-header { font-size: ${fontPt}pt; font-weight: bold; background-color: #ffffff; text-align: center; vertical-align: middle; border: 2px solid #000; }
            .class-header { font-size: ${fontPt}pt; font-weight: bold; background-color: #ffffff; text-align: center; vertical-align: middle; border: 2px solid #000; }
            .day-cell { 
                font-size: ${Math.max(9, fontPt - 2)}pt;
                font-weight: bold; 
                text-transform: uppercase; 
                writing-mode: vertical-lr; 
                transform: rotate(180deg);
                text-align: center;
                vertical-align: middle;
                border: 2px solid #000;
                mso-rotate: 90;
            }
            .period-cell { font-size: ${fontPt}pt; font-weight: bold; border: 2px solid #000; text-align: center; vertical-align: middle; height: ${rowHeightPt}pt; }
            .content-cell { font-size: ${fontPt}pt; font-weight: bold; font-family: "Arial Narrow", Arial, sans-serif; border: 1px solid #000; height: ${rowHeightPt}pt; width: ${classColPt}pt; text-align: center; vertical-align: middle; mso-wrap-text: false; white-space: nowrap; padding: 1px 3px; line-height: 1.1; }
            .wrap-cell { mso-wrap-text: true; white-space: normal; }
            .lesson { font-size: ${fontPt}pt; font-weight: bold; font-family: "Arial Narrow", Arial, sans-serif; white-space: nowrap; mso-wrap-text: false; }
            .doc-row td { height: 16pt; }
            .doc-left { border: none !important; text-align: left; vertical-align: top; font-size: ${headerFontPt}pt; padding: 2px 4px; white-space: nowrap; }
            .doc-right { border: none !important; text-align: right; vertical-align: top; font-size: ${headerFontPt}pt; padding: 2px 4px; white-space: nowrap; }
            .doc-spacer { border: none !important; }
            .empty-row td { height: 10pt; border: none !important; }
        `;
    const fitHeight = Math.max(1, shiftTables.length);
    const excelPageSetup = `<!--[if gte mso 9]>
<xml>
 <x:ExcelWorkbook>
  <x:ExcelWorksheets>
   <x:ExcelWorksheet>
    <x:Name>Сетка</x:Name>
    <x:WorksheetOptions>
     <x:PageSetup>
      <x:Layout x:Orientation="Portrait"/>
      <x:Header x:Margin="0.1"/>
      <x:Footer x:Margin="0.1"/>
      <x:PageMargins x:Bottom="0.25" x:Left="0.2" x:Right="0.2" x:Top="0.25"/>
     </x:PageSetup>
     <x:FitToPage/>
     <x:Print>
      <x:ValidPrinterInfo/>
      <x:PaperSizeIndex>9</x:PaperSizeIndex>
      <x:FitWidth>1</x:FitWidth>
      <x:FitHeight>${fitHeight}</x:FitHeight>
     </x:Print>
    </x:WorksheetOptions>
   </x:ExcelWorksheet>
  </x:ExcelWorksheets>
 </x:ExcelWorkbook>
</xml>
<![endif]-->`;
    exportService.saveAsExcel(
      content,
      `Сетка_Расписания_${matrixGrade}_параллель.xls`,
      styles,
      excelPageSetup
    );
  };
  const buildMonthlySubstitutionsHtml = () => {
    const targetDate = parseDateSafe(exportDate);
    if (!targetDate) return null;
    const monthlySubs = filterSubstitutionsByMonth(substitutions, targetDate);
    if (monthlySubs.length === 0) return null;
    const groupedSubs = /* @__PURE__ */ new Map();
    monthlySubs.forEach((sub) => {
      const key = `${sub.scheduleItemId}_${sub.date}`;
      const existing = groupedSubs.get(key) || [];
      existing.push(sub);
      groupedSubs.set(key, existing);
    });
    const mainSubs = [];
    const noRecordSubs = [];
    groupedSubs.forEach((subsGroup) => {
      const firstSub = subsGroup.find((row) => !isRoomSubstitution(row)) || subsGroup[0];
      const roomSub = subsGroup.find(isRoomSubstitution);
      const scheduleItem = getScheduleItemById(firstSub.scheduleItemId);
      const cls = classes.find((c) => c.id === scheduleItem?.classId);
      const subj = subjects.find((s) => s.id === scheduleItem?.subjectId);
      const origTeacher = teachers.find((t) => t.id === firstSub.originalTeacherId);
      let reason = firstSub.lessonAbsenceReason || origTeacher?.absenceReasons?.[firstSub.date] || "";
      if (roomSub || firstSub.replacementTeacherId === firstSub.originalTeacherId && firstSub.replacementRoomId && !firstSub.replacementClassId)
        reason = roomSub?.roomChangeReason || "Смена кабинета";
      if (roomSub?.roomConflict) reason += " · конфликт кабинета";
      if (firstSub.replacementClassId && firstSub.replacementSubjectId && !firstSub.isMerger)
        reason = "Обмен уроками";
      if (!scheduleItem) {
        reason = [reason, "Урок удалён из расписания"].filter(Boolean).join(" · ");
      }
      const detail = { subs: subsGroup, scheduleItem, cls, subj, origTeacher, reason, roomSub };
      if (reason === "Без записи") {
        noRecordSubs.push(detail);
      } else {
        mainSubs.push(detail);
      }
    });
    let content = `<h3>Отчет по заменам за ${formatMonthLong(targetDate)}</h3>`;
    const renderRowsLocal = (items) => {
      return items.map((item) => {
        const { subs, scheduleItem, cls, subj, origTeacher, reason, roomSub } = item;
        const firstSub = subs.find((row) => !isRoomSubstitution(row)) || subs[0];
        const dateStr = formatDateEuropean(firstSub.date);
        const repTeacherName = formatReplacementStatuses(subs, teachers, classes, subjects);
        const originalRoomId = scheduleItem?.roomId || firstSub.originalRoomId;
        const replacementRoomIds = subs.map((s) => s.replacementRoomId).filter((id) => Boolean(id));
        const roomNameOf = (id) => {
          if (!id) return "-";
          const roomObj = rooms.find((r) => r.id === id);
          return roomObj ? roomObj.name : id;
        };
        const replacementRoomNames = replacementRoomIds.map(roomNameOf).filter((n, idx, arr) => arr.indexOf(n) === idx);
        const originalRoomName = roomNameOf(originalRoomId);
        const roomName = replacementRoomNames.length > 0 ? replacementRoomNames.join(", ") : originalRoomName;
        const roomDisplay = roomSub ? `${formatRoomArrow(roomLabel(rooms, roomSub.originalRoomId || originalRoomId), roomLabel(rooms, roomSub.replacementRoomId))}${roomSub.roomChangeScope === "day" ? " (весь день)" : roomSub.roomChangeScope === "quarantine" ? " (карантин)" : ""}` : replacementRoomNames.length > 0 ? `${originalRoomName} → ${roomName} (Замена каб.)` : roomName;
        return `
                    <tr>
                        <td>${dateStr}</td>
                        <td>${scheduleItem?.period ?? "—"}</td>
                        <td>${scheduleItem?.shift ?? "—"}</td>
                        <td>${cls?.name || "—"}</td>
                        <td>${subj?.name || "—"}</td>
                        <td>${origTeacher?.name || "Неизвестно"}</td>
                        <td>${repTeacherName}</td>
                        <td>${roomDisplay}</td>
                        <td>${reason}</td>
                    </tr>
                `;
      }).join("");
    };
    const renderTableLocal = (items, isWarning = false) => `
            <table style="margin-bottom: 20px;">
            <thead>
                <tr class="${isWarning ? "header-warning" : "header"}">
                    <th>Дата</th>
                    <th>Урок</th>
                    <th>Смена</th>
                    <th>Класс</th>
                    <th>Предмет</th>
                    <th>Кого заменяют</th>
                    <th>Кто заменяет</th>
                    <th>Кабинет</th>
                    <th>Причина / Тип</th>
                </tr>
            </thead>
            <tbody>
                ${renderRowsLocal(items)}
            </tbody>
            </table>
        `;
    if (mainSubs.length > 0) {
      content += renderTableLocal(mainSubs);
    } else {
      content += `<p>Замен с подтвержденной причиной не найдено.</p>`;
    }
    if (noRecordSubs.length > 0) {
      content += `<br/><br/>`;
      content += `<h3 style="color: #b91c1c;">Замены без записи (Не подтверждена причина)</h3>`;
      content += renderTableLocal(noRecordSubs, true);
    }
    const teacherStats = /* @__PURE__ */ new Map();
    groupedSubs.forEach((subsGroup) => {
      const countedTeacherIds = /* @__PURE__ */ new Set();
      subsGroup.forEach((sub) => {
        if (sub.replacementTeacherId === "conducted" || sub.replacementTeacherId === "cancelled" || sub.replacementTeacherId === sub.originalTeacherId || countedTeacherIds.has(sub.replacementTeacherId)) {
          return;
        }
        const teacher = teachers.find((t) => t.id === sub.replacementTeacherId);
        if (!teacher) return;
        countedTeacherIds.add(teacher.id);
        const stats = teacherStats.get(teacher.id) || {
          name: teacher.name,
          total: 0,
          withoutRecord: 0,
          merger: 0,
          other: 0,
          illness: 0
        };
        const origTeacher = teachers.find((t) => t.id === sub.originalTeacherId);
        let reason = sub.lessonAbsenceReason || origTeacher?.absenceReasons?.[sub.date] || "";
        if (sub.replacementClassId && sub.replacementSubjectId && !sub.isMerger) reason = "Обмен уроками";
        stats.total++;
        if (sub.isMerger) {
          stats.merger++;
        } else if (reason === "Болезнь") {
          stats.illness++;
        } else if (reason === "Без записи") {
          stats.withoutRecord++;
        } else {
          stats.other++;
        }
        teacherStats.set(teacher.id, stats);
      });
    });
    const statsArray = Array.from(teacherStats.values()).sort((a, b) => a.name.localeCompare(b.name));
    if (statsArray.length > 0) {
      content += `<br/><br/>`;
      content += `<h3>Сводная ведомость заменяющих учителей</h3>`;
      content += `
             <table style="border-collapse: collapse; width: 60%;">
             <thead>
                 <tr class="header">
                     <th style="border: 1px solid #999; padding: 4px;">ФИО Учителя</th>
                     <th style="text-align: center; border: 1px solid #999; padding: 4px;">Всего часов</th>
                     <th style="text-align: center; border: 1px solid #999; padding: 4px;">Болезнь</th>
                     <th style="text-align: center; border: 1px solid #999; padding: 4px;">Без записи</th>
                     <th style="text-align: center; border: 1px solid #999; padding: 4px;">Объединение</th>
                     <th style="text-align: center; border: 1px solid #999; padding: 4px;">Другие причины</th>
                 </tr>
             </thead>
             <tbody>
             `;
      statsArray.forEach((stat) => {
        content += `
                     <tr>
                         <td style="border: 1px solid #999; padding: 4px;">${stat.name}</td>
                         <td style="text-align: center; border: 1px solid #999; padding: 4px;">${stat.total}</td>
                         <td style="text-align: center; border: 1px solid #999; padding: 4px;">${stat.illness}</td>
                         <td style="text-align: center; border: 1px solid #999; padding: 4px;">${stat.withoutRecord}</td>
                         <td style="text-align: center; border: 1px solid #999; padding: 4px;">${stat.merger}</td>
                         <td style="text-align: center; border: 1px solid #999; padding: 4px;">${stat.other}</td>
                     </tr>
                 `;
      });
      content += `</tbody></table>`;
    }
    const styles = `
            body { font-family: Arial, sans-serif; font-size: 12px; }
            td, th { border: 1px solid #999; padding: 4px; vertical-align: middle; text-align: left; }
            .header-warning { background-color: #fee2e2; font-weight: bold; text-align: center; }
            .date-row { background-color: #f3f4f6; font-weight: bold; }
        `;
    return {
      html: content,
      styles,
      title: `Отчет по заменам за ${formatMonthLong(targetDate)}`
    };
  };
  const exportMonthlySubstitutionsExcel = () => {
    const result = buildMonthlySubstitutionsHtml();
    if (!result) {
      addToast({ type: "warning", title: "Внимание", message: "Нет данных о заменах за выбранный месяц." });
      return;
    }
    const { html, styles, title } = result;
    exportService.saveAsExcel(html, `${title.replace(/\s/g, "_")}.xls`, styles);
  };
  const previewMonthlySubstitutions = () => {
    const result = buildMonthlySubstitutionsHtml();
    if (!result) {
      addToast({ type: "warning", title: "Внимание", message: "Нет данных о заменах за выбранный месяц." });
      return;
    }
    const { html, title } = result;
    setPreviewTitle(title);
    setPreviewHtml(html);
    setPreviewOpen(true);
  };
  const buildRefusalsHtml = () => {
    const targetDate = parseDateSafe(exportDate);
    if (!targetDate) return null;
    const refusalsData = filterSubstitutionsByMonth(substitutions, targetDate).filter(
      (sub) => sub.refusals && sub.refusals.length > 0
    );
    if (refusalsData.length === 0) return null;
    let html = `
            <h3>Отчет об отказах за ${formatMonthLong(targetDate)}</h3>
            <table>
            <thead>
                <tr class="header">
                    <th>Дата</th>
                    <th>Урок</th>
                    <th>Смена</th>
                    <th>Класс</th>
                    <th>Предмет</th>
                    <th>Основной учитель</th>
                    <th>Кто в итоге заменил</th>
                    <th>Учителя, которые отказались</th>
                </tr>
            </thead>
            <tbody>
        `;
    refusalsData.forEach((sub) => {
      const scheduleItem = getScheduleItemById(sub.scheduleItemId);
      if (!scheduleItem) return;
      const dateStr = formatDateEuropean(sub.date);
      const cls = classes.find((c) => c.id === scheduleItem.classId);
      const subj = subjects.find((s) => s.id === scheduleItem.subjectId);
      const origTeacher = teachers.find((t) => t.id === sub.originalTeacherId);
      let repTeacherName = "";
      if (sub.replacementTeacherId === "conducted") repTeacherName = "Урок проведен";
      else if (sub.replacementTeacherId === "cancelled") repTeacherName = "Урок снят";
      else {
        const t = teachers.find((x) => x.id === sub.replacementTeacherId);
        repTeacherName = t ? t.name : "Неизвестно";
      }
      const refusedNames = (sub.refusals || []).map((id) => {
        const t = teachers.find((x) => x.id === id);
        return t ? t.name : "Неизвестно";
      }).join(", ");
      html += `
                <tr>
                    <td>${dateStr}</td>
                    <td>${scheduleItem.period}</td>
                    <td>${scheduleItem.shift}</td>
                    <td>${cls?.name || "?"}</td>
                    <td>${subj?.name || "?"}</td>
                    <td>${origTeacher?.name || "?"}</td>
                    <td>${repTeacherName}</td>
                    <td>${refusedNames}</td>
                </tr>
            `;
    });
    html += `</tbody></table>`;
    return {
      html,
      title: `Отчет об отказах за ${formatMonthLong(targetDate)}`
    };
  };
  const exportRefusalsExcel = () => {
    const result = buildRefusalsHtml();
    if (!result) {
      addToast({ type: "warning", title: "Внимание", message: "Нет данных об отказах за выбранный месяц." });
      return;
    }
    const { html, title } = result;
    exportService.saveAsExcel(html, `${title.replace(/\s/g, "_")}.xls`);
  };
  const previewRefusals = () => {
    const result = buildRefusalsHtml();
    if (!result) {
      addToast({ type: "warning", title: "Внимание", message: "Нет данных об отказах за выбранный месяц." });
      return;
    }
    const { html, title } = result;
    setPreviewTitle(title);
    setPreviewHtml(html);
    setPreviewOpen(true);
  };
  const buildClassScheduleHtml = (classId, semester) => {
    const cls = classes.find((c) => c.id === classId);
    if (!cls) return null;
    const schedule = semester === 2 ? schedule2 : schedule1;
    const classSchedule = schedule.filter((s) => s.classId === classId).sort((a, b) => {
      const dayOrder = ["Пн", "Вт", "Ср", "Чт", "Пт"];
      const dayDiff = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
      if (dayDiff !== 0) return dayDiff;
      return a.period - b.period;
    });
    let html = `<h2>Расписание класса ${cls.name}</h2>`;
    html += `<p>Смена: ${cls.shift}</p>`;
    if (classSchedule.length === 0) {
      html += `<p>Расписание не заполнено</p>`;
      return { html, title: `Расписание ${cls.name}` };
    }
    html += `<table style="border-collapse: collapse; width: 100%;">`;
    html += `<thead><tr><th>День</th><th>Урок</th><th>Предмет</th><th>Учитель</th><th>Кабинет</th><th>Группа</th></tr></thead>`;
    html += `<tbody>`;
    classSchedule.forEach((item) => {
      const subj = subjects.find((s) => s.id === item.subjectId);
      const teacher = teachers.find((t) => t.id === item.teacherId);
      const room = rooms.find((r) => r.id === item.roomId);
      html += `<tr>`;
      html += `<td>${item.day}</td>`;
      html += `<td>${item.period}</td>`;
      html += `<td>${subj?.name || "?"}</td>`;
      html += `<td>${teacher?.name || "?"}</td>`;
      html += `<td>${room?.name || "-"}</td>`;
      html += `<td>${item.direction || "-"}</td>`;
      html += `</tr>`;
    });
    html += `</tbody></table>`;
    return {
      html,
      title: `Расписание ${cls.name} (${semester} полугодие)`
    };
  };
  const exportClassSchedule = () => {
    const result = buildClassScheduleHtml(exportClassId, exportSemester);
    if (!result) {
      addToast({ type: "warning", title: "Внимание", message: "Класс не найден." });
      return;
    }
    const { html, title } = result;
    exportService.saveAsExcel(html, `${title.replace(/\s/g, "_")}.xls`);
  };
  const previewClassSchedule = () => {
    const result = buildClassScheduleHtml(exportClassId, exportSemester);
    if (!result) {
      addToast({ type: "warning", title: "Внимание", message: "Класс не найден." });
      return;
    }
    const { html, title } = result;
    setPreviewTitle(title);
    setPreviewHtml(html);
    setPreviewOpen(true);
  };
  const copyForGoogleSheets = async () => {
    const currentSchedule = getScheduleForExport();
    const scheduleMap = /* @__PURE__ */ new Map();
    currentSchedule.forEach((s) => {
      const key = `${s.day}|${s.shift}|${s.classId}|${s.period}`;
      if (!scheduleMap.has(key)) scheduleMap.set(key, []);
      scheduleMap.get(key).push(s);
    });
    let tsv = "День	Смена	Класс	Урок	Предмет	Учитель	Кабинет	Группа\n";
    DAYS.forEach((day) => {
      [Shift.First, Shift.Second].forEach((shift) => {
        const filteredClasses = classes.filter((c) => c.shift === shift);
        filteredClasses.forEach((cls) => {
          SHIFT_PERIODS[shift].forEach((period) => {
            const items = scheduleMap.get(`${day}|${shift}|${cls.id}|${period}`) || [];
            items.forEach((item) => {
              const sub = subjects.find((s) => s.id === item.subjectId);
              const teach = teachers.find((t) => t.id === item.teacherId);
              const r = rooms.find((rm) => rm.id === item.roomId);
              const roomName = r ? r.name : item.roomId || "";
              tsv += `${day}	${shift}	${cls.name}	${period}	${sub?.name || ""}	${teach?.name || ""}	${roomName}	${item.direction || ""}
`;
            });
          });
        });
      });
    });
    const success = await exportService.copyToClipboard(tsv);
    if (success) {
      addToast({
        type: "info",
        title: "Скопировано",
        message: "Данные скопированы! Откройте Google Sheets и нажмите Ctrl+V (Cmd+V)."
      });
    } else {
      addToast({ type: "danger", title: "Ошибка", message: "Не удалось скопировать данные в буфер обмена." });
    }
  };
  const handleDownloadPngShift1 = async () => {
    setIsGenerating(true);
    try {
      if (!printRef1.current) {
        addToast({ type: "warning", title: "Внимание", message: "Нет замен для 1-й смены." });
        return;
      }
      await exportService.captureAndDownloadPng(printRef1.current, `Замены_${exportDate}_1смена.png`);
      addToast({ type: "success", title: "Готово", message: "Изображение 1-й смены сформировано" });
    } catch (e) {
      logger.error(e);
      addToast({
        type: "danger",
        title: "Ошибка",
        message: "Не удалось создать изображение. Попробуйте ещё раз или используйте Excel."
      });
    } finally {
      setIsGenerating(false);
    }
  };
  const handleDownloadPngShift2 = async () => {
    setIsGenerating(true);
    try {
      if (!printRef2.current) {
        addToast({ type: "warning", title: "Внимание", message: "Нет замен для 2-й смены." });
        return;
      }
      await exportService.captureAndDownloadPng(printRef2.current, `Замены_${exportDate}_2смена.png`);
      addToast({ type: "success", title: "Готово", message: "Изображение 2-й смены сформировано" });
    } catch (e) {
      logger.error(e);
      addToast({
        type: "danger",
        title: "Ошибка",
        message: "Не удалось создать изображение. Попробуйте ещё раз или используйте Excel."
      });
    } finally {
      setIsGenerating(false);
    }
  };
  const subsForDate = reactExports.useMemo(() => substitutions.filter((s) => s.date === exportDate), [substitutions, exportDate]);
  const dayComment = reactExports.useMemo(() => {
    const fromSettings = settings.substitutionDayComments?.[exportDate];
    if (fromSettings) return fromSettings;
    const fromSubs = subsForDate.find((s) => s.dayComment)?.dayComment;
    return fromSubs || "";
  }, [settings.substitutionDayComments, exportDate, subsForDate]);
  const subsForShift1 = reactExports.useMemo(
    () => shiftHasExportableSubs(subsForDate, Shift.First, getScheduleItemById),
    [subsForDate, getScheduleItemById]
  );
  const subsForShift2 = reactExports.useMemo(
    () => shiftHasExportableSubs(subsForDate, Shift.Second, getScheduleItemById),
    [subsForDate, getScheduleItemById]
  );
  const subjectsById = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    subjects.forEach((s) => map.set(s.id, s));
    return map;
  }, [subjects]);
  const teachersById = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    teachers.forEach((t) => map.set(t.id, t));
    return map;
  }, [teachers]);
  const classesById = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    classes.forEach((c) => map.set(c.id, c));
    return map;
  }, [classes]);
  const roomsById = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    rooms.forEach((r) => map.set(r.id, r));
    return map;
  }, [rooms]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-5xl mx-auto space-y-8 pb-20", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "bg-white dark:bg-dark-800 p-3 sm:p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => setActiveExportTab("data"),
          className: [
            "px-4 py-2 rounded-xl font-black text-sm transition border",
            activeExportTab === "data" ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200 dark:shadow-none" : "bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600"
          ].join(" "),
          children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", size: 18 }),
            " Экспорт замен"
          ] })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => setActiveExportTab("sanitary"),
          className: [
            "px-4 py-2 rounded-xl font-black text-sm transition border",
            activeExportTab === "sanitary" ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200 dark:shadow-none" : "bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600"
          ].join(" "),
          children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Shield", size: 18 }),
            " Санстанция"
          ] })
        }
      )
    ] }) }),
    activeExportTab === "data" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row justify-between items-center gap-6 mb-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Image", className: "text-indigo-600 dark:text-indigo-400" }),
              " Экспорт замен (PNG)"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-500 dark:text-slate-400 text-center", children: 'Общее расписание можно экспортировать через меню "Расписание" → "Печать" на самой странице расписания.' })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-4 items-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              DateInput,
              {
                value: exportDate,
                onChange: setExportDate,
                className: "border border-slate-200 dark:border-slate-600 p-2 rounded-lg font-bold outline-none focus:border-indigo-500 bg-transparent dark:text-white"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: handleDownloadPngShift1,
                disabled: isGenerating || !subsForShift1,
                className: "btn-primary btn-ripple flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none",
                children: isGenerating ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Loader", size: 20, className: "animate-spin" }),
                  " Создание..."
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Download", size: 20 }),
                  " 1-я смена"
                ] })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: handleDownloadPngShift2,
                disabled: isGenerating || !subsForShift2,
                className: "btn-primary btn-ripple flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none",
                children: isGenerating ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Loader", size: 20, className: "animate-spin" }),
                  " Создание..."
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Download", size: 20 }),
                  " 2-я смена"
                ] })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto overflow-y-auto bg-slate-100 dark:bg-slate-900 p-3 sm:p-8 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-start max-w-full", children: subsForDate.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white p-4 sm:p-8 min-w-[320px] sm:min-w-[800px] max-w-[1000px] shadow-xl text-slate-900 w-full sm:w-auto", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SubstitutionReportHeader, { exportDate, dayComment }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-12 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-400 font-medium italic", children: "Замен на этот день нет" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(SubstitutionReportFooter, {})
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col lg:flex-row gap-8", children: [
          subsForShift1 && /* @__PURE__ */ jsxRuntimeExports.jsx(
            SubstitutionExportSheet,
            {
              ref: printRef1,
              exportDate,
              dayComment,
              shift: Shift.First,
              substitutions: subsForDate,
              getScheduleItemById,
              classesById,
              subjectsById,
              teachersById,
              roomsById
            }
          ),
          subsForShift2 && /* @__PURE__ */ jsxRuntimeExports.jsx(
            SubstitutionExportSheet,
            {
              ref: printRef2,
              exportDate,
              dayComment,
              shift: Shift.Second,
              substitutions: subsForDate,
              getScheduleItemById,
              classesById,
              subjectsById,
              teachersById,
              roomsById
            }
          )
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-xl font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Printer", className: "text-blue-600 dark:text-blue-400" }),
          " Печать сетки"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-4 items-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl p-1.5 pl-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-slate-500 dark:text-slate-400", children: "Параллель:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "select",
              {
                value: matrixGrade,
                onChange: (e) => setMatrixGrade(e.target.value),
                className: "bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer",
                children: availableGrades.map((g) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: g, children: [
                  g,
                  "-е классы"
                ] }, g))
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: () => setIsMatrixPrintOpen(true),
              className: "px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 dark:shadow-none flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Printer", size: 20 }),
                " Открыть версию для печати"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: downloadGradeMatrixExcel,
              className: "px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 dark:shadow-none flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", size: 20 }),
                " Скачать Excel"
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-xl font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", className: "text-emerald-600 dark:text-emerald-400" }),
          " Экспорт данных"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-4 items-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl p-1.5 pl-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-slate-500 dark:text-slate-400", children: "Полугодие:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: exportSemester,
                onChange: (e) => setExportSemester(Number(e.target.value)),
                className: "bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 1, children: "1-е (Сен-Дек)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 2, children: "2-е (Янв-Май)" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: exportStyledExcel,
              className: "px-6 py-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900 rounded-xl font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", size: 20 }),
                " Скачать Excel (XLS)"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: exportMatrixExcel,
              className: "px-6 py-3 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900 rounded-xl font-bold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Table", size: 20 }),
                " Скачать Матрицу (XLS)"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: exportPosterMatrixExcel,
              className: "px-6 py-3 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-purple-900 rounded-xl font-bold hover:bg-purple-100 dark:hover:bg-purple-900/50 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Table", size: 20 }),
                " Скачать Плакат (XLS)"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: copyForGoogleSheets,
              className: "px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition shadow-lg shadow-green-200 dark:shadow-none flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Clipboard", size: 20 }),
                " Копировать для Google Sheets"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: exportMonthlySubstitutionsExcel,
              className: "px-6 py-3 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-purple-900 rounded-xl font-bold hover:bg-purple-100 dark:hover:bg-purple-900/50 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "List", size: 20 }),
                " Отчет по заменам (XLS)"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: previewMonthlySubstitutions,
              className: "px-6 py-3 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-600 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Eye", size: 20 }),
                " Предпросмотр замен"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: exportRefusalsExcel,
              className: "px-6 py-3 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900 rounded-xl font-bold hover:bg-red-100 dark:hover:bg-red-900/50 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "UserX", size: 20 }),
                " Отчет об отказах (XLS)"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: previewRefusals,
              className: "px-6 py-3 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-600 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Eye", size: 20 }),
                " Предпросмотр отказов"
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-xl font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "GraduationCap", className: "text-indigo-600 dark:text-indigo-400" }),
          " Расписание класса"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-4 items-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl p-1.5 pl-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-slate-500 dark:text-slate-400", children: "Класс:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "select",
              {
                value: exportClassId,
                onChange: (e) => setExportClassId(e.target.value),
                className: "bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer",
                children: classes.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c.id, children: c.name }, c.id))
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: exportClassSchedule,
              className: "px-6 py-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900 rounded-xl font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", size: 20 }),
                " Скачать Excel"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: previewClassSchedule,
              className: "px-6 py-3 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-600 transition flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Eye", size: 20 }),
                " Предпросмотр"
              ]
            }
          )
        ] })
      ] })
    ] }),
    activeExportTab === "sanitary" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      SanitaryScheduleTab,
      {
        semester: exportSemester,
        onSemesterChange: setExportSemester,
        schedule1,
        schedule2,
        classes,
        subjects,
        rooms,
        teachers
      }
    ),
    isMatrixPrintOpen && reactDomExports.createPortal(
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "fixed inset-0 z-[100] bg-white flex flex-col", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 border-b flex justify-between items-center bg-slate-50 no-print", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-bold text-lg text-slate-800", children: [
            "Печать сетки (",
            matrixGrade,
            "-е классы)"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                onClick: () => window.print(),
                className: "btn-primary btn-ripple flex items-center gap-2",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Printer", size: 16 }),
                  " Печать"
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setIsMatrixPrintOpen(false),
                className: "px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-bold hover:bg-slate-300",
                children: "Закрыть"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-auto p-8 custom-scrollbar bg-white", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          MatrixPrintContent,
          {
            classes,
            matrixGrade,
            currentSchedule: getScheduleForExport(),
            subjects,
            rooms
          }
        ) })
      ] }),
      document.body
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PrintPreviewModal,
      {
        isOpen: previewOpen,
        onClose: () => setPreviewOpen(false),
        title: previewTitle,
        htmlContent: previewHtml
      }
    )
  ] });
};

export { ExportPage };
