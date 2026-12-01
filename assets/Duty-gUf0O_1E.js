import { u as useStaticData, a as useScheduleData, b as useToast, r as reactExports, S as Shift, U as DayOfWeek, j as jsxRuntimeExports, I as Icon, x as DAYS, M as Modal, a9 as SearchableSelect, g as generateId, _ as __vitePreload, a1 as escapeHtml, n as exportService } from './index-CMwL1Dcx.js';

const DutyPage = () => {
  const { teachers, dutyZones, rooms, saveStaticData } = useStaticData();
  const { dutySchedule, saveScheduleData, schedule1, schedule2 } = useScheduleData();
  const { addToast } = useToast();
  const manualOffsets = {
    approvalBlock: 0,
    // Блок "УТВЕРЖДАЮ"
    mainTitle: 0,
    // Заголовки (График дежурства...)
    tableHeaders: -40,
    // Текст в шапке (Этажи, Зоны)
    footerBlock: 0,
    // Весь подвал (Секретарь...)
    signatureLine: -4
    // Только линия подписи
  };
  const [semester, setSemester] = reactExports.useState(() => {
    const month = (/* @__PURE__ */ new Date()).getMonth();
    return month >= 0 && month <= 4 ? 2 : 1;
  });
  const [selectedShift, setSelectedShift] = reactExports.useState(Shift.First);
  const activeSchedule = semester === 1 ? schedule1 : schedule2;
  const printRef = reactExports.useRef(null);
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [isZoneModalOpen, setIsZoneModalOpen] = reactExports.useState(false);
  const [selectedCell, setSelectedCell] = reactExports.useState(null);
  const [editingZone, setEditingZone] = reactExports.useState({});
  const [zoneStringInput, setZoneStringInput] = reactExports.useState("");
  const [selectedTeacherId, setSelectedTeacherId] = reactExports.useState(null);
  const getTeacher = (zoneId, day, shift) => {
    const record = dutySchedule.find((d) => d.zoneId === zoneId && d.day === day && d.shift === shift);
    if (!record) return null;
    return teachers.find((t) => t.id === record.teacherId);
  };
  const getConflict = (zoneId, day, shift, teacherId) => {
    if (!teacherId) return false;
    const conflict = dutySchedule.find(
      (d) => d.teacherId === teacherId && d.day === day && d.shift === shift && d.zoneId !== zoneId
    );
    return !!conflict;
  };
  const handleCellClick = (zoneId, day) => {
    setSelectedCell({ zoneId, day });
    const current = getTeacher(zoneId, day, selectedShift);
    setSelectedTeacherId(current?.id || null);
    setIsModalOpen(true);
  };
  const handleTeacherSelect = async () => {
    if (!selectedCell) return;
    let newSchedule = [...dutySchedule];
    newSchedule = newSchedule.filter(
      (d) => !(d.zoneId === selectedCell.zoneId && d.day === selectedCell.day && d.shift === selectedShift)
    );
    if (selectedTeacherId) {
      newSchedule.push({
        id: generateId(),
        zoneId: selectedCell.zoneId,
        day: selectedCell.day,
        shift: selectedShift,
        teacherId: selectedTeacherId
      });
    }
    try {
      await saveScheduleData({ dutySchedule: newSchedule });
      setIsModalOpen(false);
      setSelectedTeacherId(null);
    } catch {
      addToast({ type: "danger", title: "Ошибка сохранения", message: "Не удалось сохранить дежурство" });
    }
  };
  const handleRemoveDuty = async () => {
    if (!selectedCell) return;
    let newSchedule = [...dutySchedule];
    newSchedule = newSchedule.filter(
      (d) => !(d.zoneId === selectedCell.zoneId && d.day === selectedCell.day && d.shift === selectedShift)
    );
    try {
      await saveScheduleData({ dutySchedule: newSchedule });
      setIsModalOpen(false);
      setSelectedTeacherId(null);
    } catch {
      addToast({ type: "danger", title: "Ошибка удаления", message: "Не удалось удалить дежурство" });
    }
  };
  const isRoomInZone = (roomName, zone) => {
    if (!roomName || !zone.includedRooms) return false;
    const num = roomName.replace(/\D/g, "");
    if (num && zone.includedRooms.includes(num)) return true;
    return zone.includedRooms.includes(roomName);
  };
  const autoGenerate = async () => {
    if (!window.confirm("Это перезапишет текущий график дежурств. Продолжить?")) return;
    const newSchedule = [];
    const shifts = [Shift.First, Shift.Second];
    const usedTeachersPerDay = {};
    DAYS.forEach((d) => usedTeachersPerDay[d] = /* @__PURE__ */ new Set());
    for (const day of DAYS) {
      for (const shift of shifts) {
        const candidates = teachers.filter((t) => {
          const lessonsCount = activeSchedule.filter(
            (s) => s.teacherId === t.id && s.day === day && s.shift === shift
          ).length;
          return lessonsCount >= 1;
        });
        for (const zone of dutyZones) {
          const scoredCandidates = candidates.map((t) => {
            let score = 0;
            if (usedTeachersPerDay[day].has(t.id)) score -= 2e3;
            const lessonsInZone = activeSchedule.filter(
              (s) => s.teacherId === t.id && s.day === day && s.shift === shift && s.roomId && isRoomInZone(rooms.find((r) => r.id === s.roomId)?.name || s.roomId, zone)
            ).length;
            if (lessonsInZone === 0) return { teacher: t, score: -9999 };
            score += lessonsInZone * 10;
            const totalLessons = activeSchedule.filter(
              (s) => s.teacherId === t.id && s.day === day && s.shift === shift
            ).length;
            if (totalLessons >= 4) score += 5;
            return { teacher: t, score };
          });
          scoredCandidates.sort((a, b) => b.score - a.score);
          const best = scoredCandidates[0];
          if (best && best.score > -500) {
            newSchedule.push({
              id: generateId(),
              zoneId: zone.id,
              day,
              shift,
              teacherId: best.teacher.id
            });
            usedTeachersPerDay[day].add(best.teacher.id);
          }
        }
      }
    }
    await saveScheduleData({ dutySchedule: newSchedule });
  };
  const clearSchedule = async () => {
    if (window.confirm("Очистить график дежурств (для всех смен)?")) {
      await saveScheduleData({ dutySchedule: [] });
    }
  };
  const exportToPng = async () => {
    if (!printRef.current) return;
    const { default: html2canvas } = await __vitePreload(async () => { const { default: html2canvas } = await import('./html2canvas.esm-C_tcw68Z.js');return { default: html2canvas }},true              ?[]:void 0);
    const canvas = await html2canvas(printRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false
    });
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `Duty_Schedule_${semester}_sem.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const dayStyles = {
    [DayOfWeek.Monday]: { label: "#fecaca", cell: "#fee2e2" },
    // Red
    [DayOfWeek.Tuesday]: { label: "#fed7aa", cell: "#ffedd5" },
    // Orange
    [DayOfWeek.Wednesday]: { label: "#fef08a", cell: "#fef9c3" },
    // Yellow
    [DayOfWeek.Thursday]: { label: "#bbf7d0", cell: "#dcfce7" },
    // Green
    [DayOfWeek.Friday]: { label: "#bfdbfe", cell: "#dbeafe" }
    // Blue
  };
  const exportPosterExcel = () => {
    const totalColspan = 6;
    let content = "";
    content += `
            <table>
                <tr>
                    <td colspan="${Math.max(1, totalColspan - 3)}" style="border:none"></td>
                    <td colspan="3" class="approval-block">
                        <b>УТВЕРЖДАЮ</b><br>
                        Директор государственного<br>
                        учреждения образования<br>
                        «Гимназия № 22 г. Минска»<br><br>
                        __________ Н.В.Кисель<br>
                        "__" ______ ${(/* @__PURE__ */ new Date()).getFullYear()}г.
                    </td>
                </tr>
                <tr class="empty-row"><td colspan="${totalColspan}" style="border:none"></td></tr>
            </table>
        `;
    content += `
            <table>
                <tr><td colspan="${totalColspan}" class="title-main">ГРАФИК ДЕЖУРСТВА</td></tr>
                <tr><td colspan="${totalColspan}" class="title-sub">на ${semester}-е полугодие ${(/* @__PURE__ */ new Date()).getFullYear()}/${(/* @__PURE__ */ new Date()).getFullYear() + 1} учебного года</td></tr>
                <tr class="empty-row"><td colspan="${totalColspan}" style="border:none"></td></tr>
            </table>
        `;
    [Shift.First, Shift.Second].forEach((shift) => {
      content += `<table>`;
      content += `<tr><th colspan="${totalColspan}" class="shift-header">${escapeHtml(shift)}</th></tr>`;
      content += `<tr>`;
      content += `<th class="day-header" style="background-color: #f3f4f6;">Пост дежурства</th>`;
      DAYS.forEach((day) => {
        const styles2 = dayStyles[day] || { label: "#ffffff"};
        content += `<th class="day-header" style="background-color: ${styles2.label};">${escapeHtml(day)}</th>`;
      });
      content += `</tr>`;
      zonesByFloor.forEach((group) => {
        content += `<tr><td colspan="${totalColspan}" class="floor-header">${escapeHtml(group.floor)}</td></tr>`;
        group.zones.forEach((zone) => {
          content += `<tr>`;
          content += `<td class="zone-cell">${escapeHtml(zone.name)}</td>`;
          DAYS.forEach((day) => {
            const styles2 = dayStyles[day] || { cell: "#ffffff" };
            const teacher = getTeacher(zone.id, day, shift);
            content += `<td class="content-cell" style="background-color: ${styles2.cell};">${teacher ? escapeHtml(teacher.name) : ""}</td>`;
          });
          content += `</tr>`;
        });
      });
      content += `</table><br/><br/>`;
    });
    content += `
            <table>
                <tr>
                    <td colspan="3" class="footer-block">Секретарь учебной части</td>
                    <td colspan="1" style="border-bottom: 1px solid #000; border-top:none; border-left:none; border-right:none;"></td>
                    <td colspan="2" class="footer-block" style="text-align: right;">Е.К.Шунто</td>
                </tr>
            </table>
        `;
    const styles = `
            table { border-collapse: collapse; font-family: Arial, sans-serif; width: 100%; text-align: center; }
            td, th { border: 2px solid #000000; padding: 6px; vertical-align: middle; text-align: center; }
            .shift-header { font-size: 16pt; font-weight: bold; background-color: #312e81; color: white; border: 2px solid #000; text-transform: uppercase; }
            .floor-header { font-size: 12pt; font-weight: bold; background-color: #e5e7eb; border: 2px solid #000; text-align: left; padding-left: 10px; }
            .zone-cell { font-size: 11pt; font-weight: bold; background-color: #fff; text-align: left; width: 250px; mso-number-format: "\\@"; }
            .day-header { font-weight: bold; font-size: 12pt; border: 2px solid #000; }
            .content-cell { font-size: 10pt; font-weight: bold; height: 35px; border: 1px solid #000; }
        `;
    exportService.saveAsExcel(content, `Плакат_Дежурство_${semester}_полугодие_Вертикально.xls`, styles);
  };
  const exportToExcel = () => {
    const zonesCount = allZonesSorted.length;
    const totalColspan = zonesCount + 1;
    let content = "";
    content += `
            <table>
                <tr>
                    <td colspan="${Math.max(1, totalColspan - 4)}" style="border:none"></td>
                    <td colspan="4" class="approval-block">
                        <b>УТВЕРЖДАЮ</b><br>
                        Директор государственного<br>
                        учреждения образования<br>
                        «Гимназия № 22 г. Минска»<br><br>
                        ____________________ Н.В.Кисель<br>
                        "____" __________ ${(/* @__PURE__ */ new Date()).getFullYear()}г.
                    </td>
                </tr>
                <tr class="empty-row"><td colspan="${totalColspan}" style="border:none"></td></tr>
            </table>
        `;
    content += `
            <table>
                <tr><td colspan="${totalColspan}" class="title-main">ГРАФИК ДЕЖУРСТВА</td></tr>
                <tr><td colspan="${totalColspan}" class="title-sub">учителей по государственному учреждению образования «Гимназия № 22 г. Минска»</td></tr>
                <tr><td colspan="${totalColspan}" class="title-sub">на ${semester}-е полугодие ${(/* @__PURE__ */ new Date()).getFullYear()}/${(/* @__PURE__ */ new Date()).getFullYear() + 1} учебного года</td></tr>
                <tr class="empty-row"><td colspan="${totalColspan}" style="border:none"></td></tr>
            </table>
        `;
    [Shift.First, Shift.Second].forEach((shift) => {
      content += `<table>`;
      content += `<tr><th colspan="${totalColspan}" class="shift-header">${escapeHtml(shift)}</th></tr>`;
      content += `<tr>`;
      content += `<th rowspan="2" class="floor-header" style="width: 100px;">День недели</th>`;
      zonesByFloor.forEach((group) => {
        content += `<th colspan="${group.zones.length}" class="floor-header">${escapeHtml(group.floor)}</th>`;
      });
      content += `</tr>`;
      content += `<tr>`;
      allZonesSorted.forEach((zone) => {
        content += `<th class="zone-header">${escapeHtml(zone.name)}</th>`;
      });
      content += `</tr>`;
      DAYS.forEach((day) => {
        const styles2 = dayStyles[day] || { label: "#ffffff", cell: "#ffffff" };
        content += `<tr>`;
        content += `<td class="day-label" style="background-color: ${styles2.label};">${escapeHtml(day)}</td>`;
        allZonesSorted.forEach((zone) => {
          const teacher = getTeacher(zone.id, day, shift);
          content += `<td class="content-cell" style="background-color: ${styles2.cell};">${teacher ? escapeHtml(teacher.name) : ""}</td>`;
        });
        content += `</tr>`;
      });
      content += `<tr><td colspan="${totalColspan}" style="height: 4px; background-color: #000; border:none;"></td></tr>`;
      content += `</table><br>`;
    });
    const titleCols = Math.floor(totalColspan * 0.4);
    const nameCols = Math.floor(totalColspan * 0.3);
    const lineCols = totalColspan - titleCols - nameCols;
    content += `
            <table>
                 <tr class="empty-row"><td colspan="${totalColspan}" style="border:none"></td></tr>
                <tr>
                    <td colspan="${titleCols}" class="footer-block">Секретарь учебной части гимназии №22 г.Минска</td>
                    <td colspan="${lineCols}" style="border-bottom: 1px solid #000; border-top:none; border-left:none; border-right:none;"></td>
                    <td colspan="${nameCols}" class="footer-block" style="text-align: right;">Е.К.Шунто</td>
                </tr>
            </table>
        `;
    const styles = `
            table { border-collapse: collapse; font-family: Arial, sans-serif; width: 100%; text-align: center; }
            td, th { border: 2px solid #000000; padding: 5px; vertical-align: middle; text-align: center; }
            .shift-header { font-size: 16pt; font-weight: bold; background-color: #e5e7eb; border: 3px solid #000; text-transform: uppercase; }
            .floor-header { font-size: 12pt; font-weight: bold; background-color: #d1d5db; border: 2px solid #000; text-transform: uppercase; }
            .zone-header { font-size: 10pt; font-weight: bold; background-color: #f3f4f6; border: 2px solid #000; mso-number-format: "\\@"; }
            .day-label { font-weight: bold; font-size: 12pt; border: 2px solid #000; }
            .content-cell { font-size: 11pt; font-weight: bold; height: 40px; border: 1px solid #000; }
            .approval-block { text-align: left; border: none !important; font-family: "Times New Roman", serif; font-size: 12pt; }
            .footer-block { border: none !important; font-weight: bold; text-align: left; padding-top: 20px; font-size: 12pt; font-family: "Times New Roman", serif; }
            .empty-row { border: none !important; height: 20px; }
            .title-main { font-size: 20pt; font-weight: bold; border: none; text-align: center; }
            .title-sub { font-size: 14pt; border: none; text-align: center; }
        `;
    exportService.saveAsExcel(content, `График_дежурств_${semester}_полугодие.xls`, styles);
  };
  const handleZoneSave = async () => {
    if (!editingZone.name) return;
    const roomsArray = zoneStringInput.split(",").map((s) => s.trim()).filter(Boolean);
    const zoneToSave = { ...editingZone, includedRooms: roomsArray };
    let newZones = [...dutyZones];
    if (editingZone.id) {
      newZones = newZones.map((z) => z.id === editingZone.id ? { ...z, ...zoneToSave } : z);
    } else {
      newZones.push({ ...zoneToSave, id: generateId() });
    }
    await saveStaticData({ dutyZones: newZones });
    setIsZoneModalOpen(false);
  };
  const deleteZone = async (id) => {
    if (!window.confirm("Удалить зону?")) return;
    const newZones = dutyZones.filter((z) => z.id !== id);
    await saveStaticData({ dutyZones: newZones });
  };
  const openZoneModal = (zone) => {
    if (zone) {
      setEditingZone(zone);
      setZoneStringInput(zone.includedRooms?.join(", ") || "");
    } else {
      setEditingZone({});
      setZoneStringInput("");
    }
    setIsZoneModalOpen(true);
  };
  const getRecommendations = () => {
    if (!selectedCell) return { recommended: [], others: [], allTeachers: [] };
    const day = selectedCell.day;
    const zone = dutyZones.find((z) => z.id === selectedCell.zoneId);
    const candidates = teachers.map((t) => {
      const lessonsCount = activeSchedule.filter(
        (s) => s.teacherId === t.id && s.day === day && s.shift === selectedShift
      ).length;
      const isBusy = dutySchedule.some(
        (d) => d.day === day && d.teacherId === t.id && d.zoneId !== selectedCell.zoneId && d.shift === selectedShift
      );
      const lessonsInZone = zone && zone.includedRooms ? activeSchedule.filter(
        (s) => s.teacherId === t.id && s.day === day && s.shift === selectedShift && s.roomId && isRoomInZone(rooms.find((r) => r.id === s.roomId)?.name || s.roomId, zone)
      ).length : 0;
      return { t, lessonsCount, isBusy, lessonsInZone };
    });
    const recommended2 = candidates.filter((c) => c.lessonsInZone > 0 && !c.isBusy).sort((a, b) => b.lessonsInZone - a.lessonsInZone).map((c) => ({ value: c.t.id, label: `${c.t.name} (${c.lessonsInZone} ур. в зоне)` }));
    const others2 = candidates.filter((c) => (c.lessonsInZone === 0 || c.isBusy) && c.lessonsCount > 0).map((c) => ({
      value: c.t.id,
      label: c.t.name + (c.isBusy ? " (Занят)" : "") + (c.lessonsInZone === 0 ? " (Нет уроков в зоне)" : "")
    }));
    const allTeachers2 = candidates.filter((c) => c.lessonsCount === 0).map((c) => ({ value: c.t.id, label: `${c.t.name} (Нет уроков)` }));
    return { recommended: recommended2, others: others2, allTeachers: allTeachers2 };
  };
  const { recommended, others, allTeachers } = getRecommendations();
  const zonesByFloor = reactExports.useMemo(() => {
    const grouped = {};
    dutyZones.forEach((z) => {
      const floor = z.floor || "Без этажа";
      if (!grouped[floor]) grouped[floor] = [];
      grouped[floor].push(z);
    });
    const sortedFloors = Object.keys(grouped).sort();
    return sortedFloors.map((floor) => ({
      floor,
      zones: grouped[floor].sort((a, b) => (a.order || 0) - (b.order || 0))
    }));
  }, [dutyZones]);
  const allZonesSorted = reactExports.useMemo(() => {
    return zonesByFloor.flatMap((g) => g.zones);
  }, [zonesByFloor]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-7xl mx-auto w-full pb-20", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-dark-800 p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 mb-6 no-print", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 sm:mb-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-page-head", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Shield", className: "text-indigo-600 dark:text-indigo-400" }),
            "График дежурств"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-slate-500 dark:text-slate-400 text-sm mt-1", children: [
            semester,
            "-е полугодие"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "app-mobile-only text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1", children: [
          semester,
          "-е полугодие · ",
          selectedShift === Shift.First ? "1 смена" : "2 смена"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2 sm:gap-3 w-full md:w-auto", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setSelectedShift(Shift.First),
                className: `px-3 sm:px-4 py-2 rounded-lg text-sm font-bold transition-all ${selectedShift === Shift.First ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400"}`,
                children: "1 смена"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setSelectedShift(Shift.Second),
                className: `px-3 sm:px-4 py-2 rounded-lg text-sm font-bold transition-all ${selectedShift === Shift.Second ? "bg-white dark:bg-slate-600 shadow text-indigo-600 dark:text-white" : "text-slate-500 dark:text-slate-400"}`,
                children: "2 смена"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl p-1.5 pl-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-slate-500 dark:text-slate-400", children: "Полугодие:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: semester,
                onChange: (e) => setSemester(Number(e.target.value)),
                className: "bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 1, children: "1-е" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 2, children: "2-е" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: autoGenerate,
              className: "px-3 sm:px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 dark:shadow-none text-sm flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Zap", size: 16 }),
                " Авто"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: clearSchedule,
              className: "px-3 py-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900 rounded-xl font-bold hover:bg-red-100 dark:hover:bg-red-900/50 transition text-sm",
              title: "Очистить",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Trash2", size: 16 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: exportToPng,
              className: "px-3 py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900 rounded-xl font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition text-sm flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Image", size: 16 }),
                " PNG"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: exportPosterExcel,
              className: "px-3 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900 rounded-xl font-bold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition text-sm flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Table", size: 16 }),
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "Плакат" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              onClick: exportToExcel,
              className: "px-3 py-2 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border border-green-100 dark:border-green-900 rounded-xl font-bold hover:bg-green-100 dark:hover:bg-green-900/50 transition text-sm flex items-center gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "FileSpreadsheet", size: 16 }),
                " Excel"
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4 flex gap-2 overflow-x-auto custom-scrollbar pb-2 w-full max-w-full min-w-0 mobile-h-scroll", children: [
        dutyZones.map((z) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex items-center gap-2 bg-slate-50 dark:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 shrink-0 max-w-[14rem]",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-bold text-slate-700 dark:text-slate-300 truncate", children: [
                z.name,
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-slate-400 text-xs font-medium", children: [
                  "(",
                  z.floor || "?",
                  ")"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => openZoneModal(z),
                  className: "text-slate-400 hover:text-indigo-600 shrink-0 p-1",
                  "aria-label": "Редактировать зону",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit2", size: 14 })
                }
              )
            ]
          },
          z.id
        )),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            onClick: () => openZoneModal(),
            className: "px-3 py-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-500 text-slate-400 hover:text-indigo-600 hover:border-indigo-600 text-sm font-bold flex items-center gap-1 transition-colors shrink-0",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Plus", size: 14 }),
              " Зона"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "duty-mobile-cards space-y-3 mb-2", children: dutyZones.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-mobile-empty rounded-xl border border-dashed border-slate-200 dark:border-slate-600", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Shield", size: 28, className: "text-indigo-400" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-slate-700 dark:text-slate-200", children: "Нет зон дежурства" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", children: "Добавьте зону кнопкой «+ Зона»" })
      ] }) : dutyZones.map((zone) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50/80 dark:bg-slate-800/50 p-3",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2 mb-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-slate-800 dark:text-slate-100 truncate", children: zone.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-indigo-500 font-medium", children: zone.floor || "Этаж не указан" }),
                zone.includedRooms?.length ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-slate-400 mt-0.5 truncate", children: zone.includedRooms.join(", ") }) : null
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => openZoneModal(zone),
                  className: "p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-700 shrink-0",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Edit2", size: 16 })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 gap-1.5 sm:grid-cols-5", children: DAYS.map((day) => {
              const teacher = getTeacher(zone.id, day, selectedShift);
              const hasConflict = teacher ? getConflict(zone.id, day, selectedShift, teacher.id) : false;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => handleCellClick(zone.id, day),
                  className: `rounded-lg p-2 sm:p-1.5 text-left sm:text-center border transition min-h-[2.75rem] min-w-0 flex sm:flex-col items-center sm:items-stretch gap-2 sm:gap-0 ${teacher ? hasConflict ? "bg-red-50 border-red-200 text-red-700 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300" : "bg-indigo-50 border-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:border-indigo-800 dark:text-indigo-200" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-600 text-slate-400"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] font-semibold opacity-70 shrink-0 w-8 sm:w-auto sm:mb-0.5", children: day }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[12px] sm:text-[10px] font-semibold leading-snug min-w-0 truncate sm:line-clamp-2 sm:whitespace-normal", children: teacher ? teacher.name : "—" })
                  ]
                },
                `${zone.id}-${day}`
              );
            }) })
          ]
        },
        zone.id
      )) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "duty-desktop-table overflow-x-auto custom-scrollbar border border-slate-200 dark:border-slate-700 rounded-xl -mx-1 px-0 max-w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse min-w-[560px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "sticky top-0 z-10", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-slate-50 dark:bg-slate-700/50", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3 text-left text-sm font-bold text-slate-500 dark:text-slate-400 w-64 border-b border-r border-slate-200 dark:border-slate-700", children: "Зона / День" }),
          DAYS.map((day) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "th",
            {
              className: "p-3 text-center text-sm font-bold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 min-w-[120px]",
              children: day
            },
            day
          ))
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: dutyZones.map((zone) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "tr",
          {
            className: "border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "p-3 border-r border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-slate-200", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: zone.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-indigo-500 font-medium", children: zone.floor }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-normal text-slate-400 mt-1", children: zone.includedRooms?.join(", ") })
              ] }),
              DAYS.map((day) => {
                const teacher = getTeacher(zone.id, day, selectedShift);
                const hasConflict = teacher ? getConflict(zone.id, day, selectedShift, teacher.id) : false;
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "td",
                  {
                    onClick: () => handleCellClick(zone.id, day),
                    className: `p-2 text-center border-l border-slate-100 dark:border-slate-700 cursor-pointer ${teacher ? hasConflict ? "bg-red-100 dark:bg-red-900/30" : "bg-indigo-50/50 dark:bg-indigo-900/10" : ""} hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors relative group`,
                    children: teacher ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        className: `font-bold text-sm ${hasConflict ? "text-red-600 dark:text-red-400" : "text-indigo-700 dark:text-indigo-400"}`,
                        children: [
                          teacher.name,
                          hasConflict && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[9px] uppercase", children: "Конфликт" })
                        ]
                      }
                    ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-slate-300 dark:text-slate-600 text-lg opacity-0 group-hover:opacity-100", children: "+" })
                  },
                  `${zone.id}-${day}`
                );
              })
            ]
          },
          zone.id
        )) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 bg-slate-100 dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 duty-print-preview hidden lg:block", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-xs mb-4 flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Image", size: 16 }),
        " Предпросмотр документа"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-auto custom-scrollbar", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          ref: printRef,
          id: "print-content-root",
          className: "bg-white p-12 min-w-[1200px] text-black font-serif shadow-lg",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "flex justify-end items-start mb-8 text-sm leading-snug",
                style: { marginTop: manualOffsets.approvalBlock },
                children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-[350px]", contentEditable: true, suppressContentEditableWarning: true, children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold mb-1", children: "УТВЕРЖДАЮ" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "Директор государственного" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "учреждения образования" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "«Гимназия № 22 г. Минска»" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 flex items-end", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        className: "border-b border-black flex-grow h-4",
                        style: { marginBottom: manualOffsets.signatureLine }
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "ml-2 whitespace-nowrap", children: "Н.В.Кисель" })
                  ] })
                ] })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "text-center mb-6",
                contentEditable: true,
                suppressContentEditableWarning: true,
                style: { marginTop: manualOffsets.mainTitle },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl font-bold uppercase", children: "ГРАФИК ДЕЖУРСТВА" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg", children: "учителей по государственному учреждению образования «Гимназия № 22 г. Минска»" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-lg font-bold mt-1", children: [
                    "на ",
                    semester,
                    "-е полугодие ",
                    (/* @__PURE__ */ new Date()).getFullYear(),
                    "/",
                    (/* @__PURE__ */ new Date()).getFullYear() + 1,
                    " ",
                    "учебного года"
                  ] })
                ]
              }
            ),
            [Shift.First, Shift.Second].map((shift) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-8", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "text-center font-bold text-lg mb-2 underline",
                  contentEditable: true,
                  suppressContentEditableWarning: true,
                  children: shift
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse border border-black text-sm text-center", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("thead", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "th",
                      {
                        rowSpan: 2,
                        className: "border border-black p-1 bg-gray-100 w-32 font-bold align-middle",
                        contentEditable: true,
                        suppressContentEditableWarning: true,
                        style: { paddingTop: manualOffsets.tableHeaders },
                        children: "День недели"
                      }
                    ),
                    zonesByFloor.map((group) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "th",
                      {
                        colSpan: group.zones.length,
                        className: "border border-black p-1 bg-gray-200 font-bold uppercase text-xs align-middle",
                        contentEditable: true,
                        suppressContentEditableWarning: true,
                        style: { paddingTop: manualOffsets.tableHeaders },
                        children: group.floor
                      },
                      group.floor
                    ))
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: allZonesSorted.map((zone) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "th",
                    {
                      className: "border border-black p-1 bg-gray-100 font-bold align-middle",
                      contentEditable: true,
                      suppressContentEditableWarning: true,
                      style: { paddingTop: manualOffsets.tableHeaders },
                      children: zone.name
                    },
                    zone.id
                  )) })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: DAYS.map((day) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "th",
                    {
                      className: "border border-black p-2 font-bold bg-gray-50 text-left align-middle",
                      contentEditable: true,
                      suppressContentEditableWarning: true,
                      children: day
                    }
                  ),
                  allZonesSorted.map((zone) => {
                    const teacher = getTeacher(zone.id, day, shift);
                    return /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "td",
                      {
                        className: "border border-black p-1 h-12 align-middle text-center",
                        contentEditable: true,
                        suppressContentEditableWarning: true,
                        children: teacher ? teacher.name : "-"
                      },
                      zone.id
                    );
                  })
                ] }, day)) })
              ] })
            ] }, shift)),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "mt-8 flex items-end justify-between text-sm font-bold",
                contentEditable: true,
                suppressContentEditableWarning: true,
                style: { marginTop: manualOffsets.footerBlock },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "Секретарь учебной части гимназии №22 г.Минска" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: "border-b border-black flex-grow mx-4 mb-1",
                      style: { marginBottom: manualOffsets.signatureLine }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "Е.К.Шунто" })
                ]
              }
            )
          ]
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        isOpen: isModalOpen,
        onClose: () => setIsModalOpen(false),
        title: "Назначить дежурного",
        maxWidth: "max-w-2xl",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 min-h-[550px] flex flex-col", children: [
          selectedCell && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-slate-50 dark:bg-slate-700/50 p-4 rounded-2xl mb-2 text-base border border-slate-100 dark:border-slate-600 shadow-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-800 dark:text-white text-lg", children: dutyZones.find((z) => z.id === selectedCell.zoneId)?.name }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mt-1 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded", children: selectedCell.day }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-400", children: "|" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-500 dark:text-slate-400 font-medium", children: selectedShift })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 tracking-wider", children: "Учитель" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-slate-400 mb-2", children: "Можно назначать учителей даже без уроков в этот день" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              SearchableSelect,
              {
                options: [
                  { label: "Рекомендуемые (Есть уроки в зоне)", options: recommended },
                  { label: "Остальные (Есть уроки в этот день)", options: others },
                  { label: "Все учителя (Включая без уроков)", options: allTeachers }
                ],
                value: selectedTeacherId,
                onChange: (val) => setSelectedTeacherId(String(val)),
                placeholder: "Выберите учителя для назначения",
                groupBy: true
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-3 pt-4 mt-auto", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: handleRemoveDuty,
                className: "px-5 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl font-bold text-sm transition-colors",
                children: "Снять дежурство"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: handleTeacherSelect,
                className: "px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 dark:shadow-none",
                children: "Сохранить"
              }
            )
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        isOpen: isZoneModalOpen,
        onClose: () => setIsZoneModalOpen(false),
        title: editingZone.id ? "Редактировать зону" : "Добавить зону",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Название зоны" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                placeholder: "Название (напр. Левое крыло)",
                value: editingZone.name || "",
                onChange: (e) => setEditingZone({ ...editingZone, name: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Этаж" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                placeholder: "Напр. 2 этаж",
                value: editingZone.floor || "",
                onChange: (e) => setEditingZone({ ...editingZone, floor: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1", children: "Кабинеты (для автозаполнения)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "w-full border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-indigo-500",
                placeholder: "28, 29, 30...",
                value: zoneStringInput,
                onChange: (e) => setZoneStringInput(e.target.value)
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-slate-400 mt-1", children: "Введите номера кабинетов через запятую" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-2 pt-4", children: [
            editingZone.id && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => {
                  deleteZone(editingZone.id);
                  setIsZoneModalOpen(false);
                },
                className: "px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg font-bold text-sm",
                children: "Удалить"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: handleZoneSave,
                className: "px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition",
                children: "Сохранить"
              }
            )
          ] })
        ] })
      }
    )
  ] });
};

export { DutyPage };
