import { a3 as parseDateSafe, a4 as isRoomSubstitution } from './index-Dv9b53Hd.js';

const getSubstitutionLessonKey = (sub) => `${sub.date}|${sub.scheduleItemId}`;
const countUniqueSubstitutionLessons = (substitutions, predicate) => {
  const lessons = /* @__PURE__ */ new Set();
  substitutions.forEach((sub) => {
    if (predicate(sub)) lessons.add(getSubstitutionLessonKey(sub));
  });
  return lessons.size;
};
const filterSubstitutionsByMonth = (substitutions, targetDate) => {
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  return substitutions.filter((sub) => {
    const date = parseDateSafe(sub.date);
    return date?.getFullYear() === year && date.getMonth() === month;
  }).sort((a, b) => (parseDateSafe(a.date)?.getTime() ?? 0) - (parseDateSafe(b.date)?.getTime() ?? 0));
};
const formatReplacementStatuses = (substitutions, teachers, classes, subjects) => {
  const teacherSubs = substitutions.filter((sub) => !isRoomSubstitution(sub));
  const rows = teacherSubs.length > 0 ? teacherSubs : substitutions;
  const labels = rows.map((sub) => {
    if (sub.replacementTeacherId === "conducted") return "Урок проведен";
    if (sub.replacementTeacherId === "cancelled") return "Урок снят";
    const teacher = teachers.find((item) => item.id === sub.replacementTeacherId);
    let label = teacher?.name || "Неизвестно";
    if (sub.isMerger) {
      let suffix = " (Объединение)";
      if (sub.replacementClassId) {
        const mergedClass = classes.find((item) => item.id === sub.replacementClassId);
        if (mergedClass) suffix = ` (Объединение с ${mergedClass.name})`;
      }
      label += suffix;
    } else if (sub.replacementClassId && sub.replacementSubjectId) {
      const swappedClass = classes.find((item) => item.id === sub.replacementClassId);
      const swappedSubject = subjects.find((item) => item.id === sub.replacementSubjectId);
      label += ` (Урок ${swappedClass?.name || "?"} ${swappedSubject?.name || "?"})`;
    }
    return label;
  });
  return [...new Set(labels)].join("; ");
};

export { formatReplacementStatuses as a, countUniqueSubstitutionLessons as c, filterSubstitutionsByMonth as f };
