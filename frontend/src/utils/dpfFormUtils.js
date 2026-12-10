export const EMPTY_DPF_FORM = {
  studyMinutes: "",
  coursesStudied: [],
  studyMethods: [],
  studyTechniques: [],
  focusLevel: "",
  emotionalState: "",
  understanding: "",
  challengeFaced: "",
  whatWentWell: "",
  whatToImprove: "",
  nextDayPlan: "",
};

export const getDpfProgress = (form) => {
  const requiredValues = [
    Number.isInteger(Number(form.studyMinutes)) &&
      Number(form.studyMinutes) >= 1 &&
      Number(form.studyMinutes) <= 1440,
    form.coursesStudied.length > 0,
    form.studyMethods.length > 0,
    form.studyTechniques.length > 0,
    Boolean(form.focusLevel),
    Boolean(form.emotionalState),
    Boolean(form.understanding),
    Boolean(form.challengeFaced),
    Boolean(form.whatWentWell.trim()),
    Boolean(form.whatToImprove.trim()),
  ];
  const completed = requiredValues.filter(Boolean).length;
  return {
    completed,
    total: requiredValues.length,
    percentage: Math.round((completed / requiredValues.length) * 100),
  };
};
