export const getDailyStudyPoints = (minutes) => {
  if (typeof minutes !== "number" || !Number.isFinite(minutes) || minutes < 0) {
    return 0;
  }

  return Math.min(7, Math.floor(minutes / 60) + 1);
};

export const calculateUserPoints = (entries) => {
  if (!Array.isArray(entries)) return 0;

  const minutesByDate = new Map();
  entries.forEach((entry) => {
    const date =
      typeof entry?.entryDate === "string" ? entry.entryDate.slice(0, 10) : "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;

    const minutes = Number(entry.studyMinutes);
    if (!Number.isFinite(minutes) || minutes < 0) return;

    minutesByDate.set(date, (minutesByDate.get(date) ?? 0) + minutes);
  });

  const dailyPoints = [...minutesByDate.values()].reduce(
    (total, minutes) => total + getDailyStudyPoints(minutes),
    0,
  );
  return entries.length + dailyPoints;
};
