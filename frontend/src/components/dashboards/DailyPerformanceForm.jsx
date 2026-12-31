import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BatteryLow,
  BellRing,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Frown,
  HelpCircle,
  LoaderCircle,
  Meh,
  PenLine,
  PlayCircle,
  Plus,
  RotateCcw,
  Smile,
  Smartphone,
  Target,
  UserRound,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { getDpfProgress } from "../../utils/dpfFormUtils.js";

const STUDY_METHODS = [
  { value: "Reading", icon: BookOpen },
  { value: "Note Taking", icon: PenLine },
  { value: "Revision", icon: RotateCcw },
  { value: "Practice", icon: PlayCircle },
  { value: "Watching Videos", icon: PlayCircle },
  { value: "Group Study", icon: Users },
  { value: "Teaching Others", icon: Users },
];
const STUDY_TECHNIQUES = [
  { value: "Pomodoro" },
  { value: "Active Recall" },
  { value: "Spaced Repetition" },
  { value: "Feynman Technique" },
  { value: "Mind Mapping" },
  { value: "SQ3R Method" },
  { value: "Cornell Note-Taking System" },
  { value: "Self-Explanation" },
];
const FOCUS_LEVELS = [
  { value: "Very focused", icon: Target },
  { value: "Somewhat focused", icon: Eye },
  { value: "Distracted", icon: BellRing },
];
const EMOTIONAL_STATES = [
  { value: "Motivated", icon: Smile },
  { value: "Neutral", icon: Meh },
  { value: "Frustrated", icon: Frown },
  { value: "Anxious", icon: Meh },
  { value: "Excited", icon: Smile },
  { value: "Bored", icon: Meh },
];
const UNDERSTANDING_LEVELS = [
  { value: "Very clear", icon: CheckCircle2 },
  { value: "Somewhat clear", icon: HelpCircle },
  { value: "Confused", icon: Frown },
  { value: "Lost", icon: Frown },
];
const CHALLENGES = [
  { value: "Time Management", icon: Clock },
  { value: "Distractions", icon: Smartphone },
  { value: "Lack of Motivation", icon: BatteryLow },
  { value: "Difficulty Understanding Material", icon: HelpCircle },
  { value: "Procrastination", icon: Clock },
  { value: "Burnout", icon: BatteryLow },
  { value: "Nothing", label: "None", icon: CheckCircle2 },
  { value: "unavailability of material", label: "Unavailability of material", icon: HelpCircle },
];

const DURATION_PRESETS = [
  [45, "Under 1 hour"],
  [120, "2 hours"],
  [180, "3 hours"],
  [240, "4 hours"],
  [300, "5 hours"],
  [360, "6 hours"],
  [420, "Over 6 hours"],
];
const selectClass =
  "mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-white px-3 py-2.5 text-sm text-[#262626] outline-none transition focus:border-[#0a0a0a] focus:ring-4 focus:ring-[#0a0a0a]/10";
const labelClass = "text-xs font-semibold text-[#404040]";

const DPF_STEPS = [
  {
    label: "Study",
    title: "Your study session",
    description: "Start with the time you spent and what you studied.",
    fields: ["studyMinutes", "coursesStudied"],
  },
  {
    label: "Approach",
    title: "How you studied",
    description: "Choose the methods and techniques you used today.",
    fields: ["studyMethods", "studyTechniques"],
  },
  {
    label: "Check-in",
    title: "How it felt",
    description: "A quick check-in helps you understand your study session.",
    fields: ["focusLevel", "emotionalState", "understanding", "challengeFaced"],
  },
  {
    label: "Reflect",
    title: "Reflect and reset",
    description: "Capture a win and choose one thing to improve.",
    fields: ["whatWentWell", "whatToImprove"],
  },
];

const isDpfFieldComplete = (field, form) => {
  const value = form[field];
  if (field === "studyMinutes") {
    return (
      Number.isInteger(Number(value)) &&
      Number(value) >= 1 &&
      Number(value) <= 1440
    );
  }
  if (Array.isArray(value)) return value.length > 0;
  return Boolean(value?.trim());
};

const getStepProgress = (step, form) => {
  const completed = step.fields.filter((field) =>
    isDpfFieldComplete(field, form),
  ).length;
  return { completed, total: step.fields.length };
};

function ChoiceChips({ label, helper, options, value, onChange, multi = false }) {
  const isSelected = (option) =>
    multi ? value.includes(option.value) : value === option.value;
  const select = (option) => {
    if (!multi) {
      onChange(option.value);
      return;
    }

    onChange(
      isSelected(option)
        ? value.filter((item) => item !== option.value)
        : [...value, option.value],
    );
  };

  return (
    <fieldset className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6">
      <legend className="px-1 text-sm font-bold text-[#0a0a0a]">
        {label} <span className="text-[#dc2626]">*</span>
      </legend>
      {helper && <p className="mb-4 text-xs text-[#737373]">{helper}</p>}
      <div
        role={multi ? "group" : "radiogroup"}
        aria-label={label}
        aria-required="true"
        className="flex flex-wrap gap-2"
      >
        {options.map((option) => {
          const selected = isSelected(option);
          const Icon = option.icon;
          return (
            <motion.button
              key={option.value}
              type="button"
              role={multi ? "checkbox" : "radio"}
              aria-checked={selected}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => select(option)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                selected
                  ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                  : "border-[#e5e5e5] bg-white text-[#525252] hover:border-[#0a0a0a] hover:text-[#0a0a0a]"
              }`}
            >
              {Icon && <Icon className="h-4 w-4 shrink-0" />}
              {option.label || option.value}
              {selected && <Check className="h-3.5 w-3.5" />}
            </motion.button>
          );
        })}
      </div>
    </fieldset>
  );
}

function OptionCards({ label, options, value, onChange, gridClass }) {
  return (
    <fieldset className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6">
      <legend className="px-1 text-sm font-bold text-[#0a0a0a]">
        {label} <span className="text-[#dc2626]">*</span>
      </legend>
      <div
        role="radiogroup"
        aria-label={label}
        aria-required="true"
        className={`mt-2 grid gap-3 ${gridClass}`}
      >
        {options.map((option) => {
          const Icon = option.icon;
          const selected = value === option.value;
          return (
            <motion.button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onChange(option.value)}
              className={`relative flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-colors ${
                selected
                  ? "border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-md shadow-black/10"
                  : "border-[#e5e5e5] bg-[#fafafa] text-[#404040] hover:border-[#737373] hover:bg-white"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${selected ? "text-white" : "text-[#525252]"}`}
              />
              <span className="text-xs font-bold">{option.value}</span>
              {selected && (
                <span className="absolute right-2 top-2">
                  <Check className="h-3.5 w-3.5" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </fieldset>
  );
}

function DpfSubmissionForm({
  onSubmit,
  submitting,
  error,
  form,
  setForm,
  onChange,
  submitLabel,
}) {
  const [topicInput, setTopicInput] = useState("");
  const [activeStep, setActiveStep] = useState(0);
  const [stepError, setStepError] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const shouldReduceMotion = useReducedMotion();
  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    onChange?.(key, value);
    setStepError("");
  };
  const addTopic = () => {
    const topic = topicInput.trim();
    if (topic && !form.coursesStudied.includes(topic)) {
      update("coursesStudied", [...form.coursesStudied, topic]);
    }
    setTopicInput("");
  };
  const progress = getDpfProgress(form);
  const step = DPF_STEPS[activeStep];
  const stepProgress = getStepProgress(step, form);
  const isStepComplete = stepProgress.completed === stepProgress.total;

  const playStepSound = () => {
    if (!soundEnabled || typeof window.AudioContext !== "function") return;
    const audioContext = new window.AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, now);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.onended = () => {
      void audioContext.close();
    };
    oscillator.start(now);
    oscillator.stop(now + 0.12);
  };

  const continueToNextStep = () => {
    if (!isStepComplete) {
      setStepError("Complete the required items in this step to continue.");
      return;
    }
    setStepError("");
    setActiveStep((current) => Math.min(current + 1, DPF_STEPS.length - 1));
    playStepSound();
  };

  const handleFormSubmit = (event) => {
    if (activeStep !== DPF_STEPS.length - 1 || progress.percentage < 100) {
      event.preventDefault();
      if (progress.percentage < 100) {
        const firstIncompleteStep = DPF_STEPS.findIndex(
          (item) => getStepProgress(item, form).completed < item.fields.length,
        );
        if (firstIncompleteStep >= 0) setActiveStep(firstIncompleteStep);
      }
      return;
    }
    onSubmit(event);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-4 sm:space-y-5">
      <section className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#0a0a0a]">
              Step {activeStep + 1} of {DPF_STEPS.length}
            </p>
            <p className="mt-1 text-xs text-[#737373]">
              {stepProgress.completed} of {stepProgress.total} required items
              complete
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled((enabled) => !enabled)}
            aria-label={soundEnabled ? "Mute step sound" : "Enable step sound"}
            aria-pressed={soundEnabled}
            title={soundEnabled ? "Mute step sound" : "Enable step sound"}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-[#e5e5e5] px-3 text-xs font-semibold text-[#525252] transition hover:border-[#0a0a0a] hover:text-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              Sound {soundEnabled ? "on" : "off"}
            </span>
          </button>
        </div>
        <ol
          aria-label="DPF steps"
          className="mt-5 grid grid-cols-4 gap-2"
        >
          {DPF_STEPS.map((item, index) => {
            const isCurrent = index === activeStep;
            const isComplete = getStepProgress(item, form).completed === item.fields.length;
            return (
              <li
                key={item.label}
                aria-current={isCurrent ? "step" : undefined}
                className="min-w-0"
              >
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    isComplete || isCurrent ? "bg-[#0a0a0a]" : "bg-[#e5e5e5]"
                  }`}
                />
                <p
                  className={`mt-2 truncate text-[10px] font-semibold sm:text-xs ${
                    isCurrent ? "text-[#0a0a0a]" : "text-[#737373]"
                  }`}
                >
                  {index + 1}. {item.label}
                </p>
              </li>
            );
          })}
        </ol>
        <div
          role="progressbar"
          aria-label="Overall DPF completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percentage}
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#f0f0f0]"
        >
          <div
            className="h-full rounded-full bg-[#0a0a0a] transition-[width] duration-300"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </section>

      <motion.section
        key={activeStep}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
        aria-labelledby="dpf-step-title"
        className="space-y-4"
      >
        <div>
          <h3
            id="dpf-step-title"
            className="text-lg font-bold tracking-tight text-[#0a0a0a]"
          >
            {step.title}
          </h3>
          <p className="mt-1 text-sm text-[#737373]">{step.description}</p>
        </div>

        {activeStep === 0 && (
          <>
            <section className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6">
              <p className="text-sm font-bold text-[#0a0a0a]">Study time *</p>
              <p className="mt-1 text-xs text-[#737373]">
                Total focused minutes logged today
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {DURATION_PRESETS.map(([minutes, label]) => {
                  const selected = Number(form.studyMinutes) === minutes;
                  return (
                    <button
                      type="button"
                      key={minutes}
                      onClick={() => update("studyMinutes", String(minutes))}
                      aria-pressed={selected}
                      className={`min-h-11 rounded-xl border-[1.5px] px-3.5 py-2 text-xs font-semibold transition ${
                        selected
                          ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                          : "border-[#e5e5e5] bg-[#fafafa] text-[#737373] hover:border-[#0a0a0a] hover:text-[#0a0a0a]"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6">
              <div>
                <p className={labelClass}>Courses / topics studied *</p>
                <p className="mt-1 text-[11px] text-[#737373]">
                  Press Enter or Add topic to create a tag
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.coursesStudied.map((topic) => (
                  <button
                    type="button"
                    key={topic}
                    onClick={() =>
                      update(
                        "coursesStudied",
                        form.coursesStudied.filter((item) => item !== topic),
                      )
                    }
                    className="min-h-11 rounded-full border border-[#e5e5e5] bg-[#fafafa] px-3 py-1.5 text-xs font-semibold text-[#404040] hover:border-[#0a0a0a]"
                    aria-label={`Remove ${topic}`}
                  >
                    {topic} <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={topicInput}
                  onChange={(event) => setTopicInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addTopic();
                    }
                  }}
                  className={selectClass}
                  placeholder="Type a course or topic"
                  aria-label="Course or topic"
                />
                <button
                  type="button"
                  onClick={addTopic}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0a0a0a] px-3 text-xs font-semibold text-white transition hover:bg-[#262626]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add topic
                </button>
              </div>
            </section>
          </>
        )}

        {activeStep === 1 && (
          <>
            <ChoiceChips
              label="Study methods"
              helper="Select all methods used today"
              options={STUDY_METHODS}
              value={form.studyMethods}
              onChange={(value) => update("studyMethods", value)}
              multi
            />
            <ChoiceChips
              label="Study techniques"
              helper="Select all techniques used today"
              options={STUDY_TECHNIQUES}
              value={form.studyTechniques}
              onChange={(value) => update("studyTechniques", value)}
              multi
            />
          </>
        )}

        {activeStep === 2 && (
          <>
            <OptionCards
              label="Focus level"
              options={FOCUS_LEVELS}
              value={form.focusLevel}
              onChange={(value) => update("focusLevel", value)}
              gridClass="grid-cols-1 sm:grid-cols-3"
            />
            <OptionCards
              label="Emotional state"
              options={EMOTIONAL_STATES}
              value={form.emotionalState}
              onChange={(value) => update("emotionalState", value)}
              gridClass="grid-cols-2 sm:grid-cols-3"
            />
            <OptionCards
              label="Understanding"
              options={UNDERSTANDING_LEVELS}
              value={form.understanding}
              onChange={(value) => update("understanding", value)}
              gridClass="grid-cols-2 sm:grid-cols-4"
            />
            <ChoiceChips
              label="Biggest challenge faced"
              options={CHALLENGES}
              value={form.challengeFaced}
              onChange={(value) => update("challengeFaced", value)}
            />
          </>
        )}

        {activeStep === 3 && (
          <section className="space-y-4 rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                What went well? *
                <textarea
                  required
                  maxLength={5000}
                  value={form.whatWentWell}
                  onChange={(event) => update("whatWentWell", event.target.value)}
                  className={`${selectClass} min-h-28 resize-y`}
                  placeholder="Reflect on a positive part of your study session"
                />
              </label>
              <label className={labelClass}>
                What will you improve? *
                <textarea
                  required
                  maxLength={5000}
                  value={form.whatToImprove}
                  onChange={(event) => update("whatToImprove", event.target.value)}
                  className={`${selectClass} min-h-28 resize-y`}
                  placeholder="Note one area to improve"
                />
              </label>
            </div>
            <label className={`${labelClass} block`}>
              Plan for tomorrow{" "}
              <span className="font-normal text-[#a3a3a3]">(optional)</span>
              <textarea
                maxLength={5000}
                value={form.nextDayPlan}
                onChange={(event) => update("nextDayPlan", event.target.value)}
                className={`${selectClass} min-h-24 resize-y`}
                placeholder="What will you focus on next?"
              />
            </label>
          </section>
        )}

        {stepError && (
          <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            {stepError}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </motion.section>

      <div className="rounded-2xl bg-[#0a0a0a] p-5 text-white shadow-lg sm:p-6">
        <div className="mb-4">
          <div className="flex items-center justify-between gap-3 text-xs">
            <p className="font-bold">Daily check-in progress</p>
            <span className="font-bold">{progress.percentage}%</span>
          </div>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20"
            role="progressbar"
            aria-label="DPF completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percentage}
          >
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-white/65">
            {activeStep === DPF_STEPS.length - 1
              ? "Your check-in is ready when all required items are complete."
              : "Your answers are saved as you go."}
          </p>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            {activeStep > 0 && (
              <button
                type="button"
                onClick={() => {
                  setStepError("");
                  setActiveStep((current) => Math.max(current - 1, 0));
                }}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            )}
            {activeStep < DPF_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={continueToNextStep}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0a0a0a] transition hover:bg-[#f0f0f0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting || progress.percentage < 100}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0a0a0a] transition hover:bg-[#f0f0f0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {submitting ? "Submitting..." : submitLabel}
              </button>
            )}
          </div>
        </div>
        {progress.percentage < 100 && activeStep === DPF_STEPS.length - 1 && (
          <p className="mt-3 text-center text-xs font-medium text-white/65">
            {progress.completed} of {progress.total} required items complete.
          </p>
        )}
      </div>
    </form>
  );
}

export default function DailyPerformanceForm({
  form,
  setForm,
  onSubmit,
  onChange,
  submitting = false,
  error = "",
  userName = "Your account",
  streak = 0,
  submitLabel = "Submit DPF",
}) {
  const progress = getDpfProgress(form);
  const today = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-[#0a0a0a] px-6 py-7 text-white shadow-xl sm:px-8 sm:py-9">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -right-8 -top-16 h-48 w-48 rounded-full border border-white/10"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/80">
              <Activity className="h-3.5 w-3.5" />
              Daily performance form
            </div>
            <p className="text-xs font-medium text-white/55">{today}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Make today count.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
              Capture your focus, celebrate the wins, and set a clear intention
              for what comes next.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 sm:min-w-56">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#0a0a0a]">
              <UserRound className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-white/55">
                Check-in for
              </p>
              <p className="mt-1 truncate text-sm font-bold">{userName}</p>
              <p className="mt-1 text-[10px] text-white/55">
                One entry per day · {streak} {streak === 1 ? "day" : "days"}{" "}
                streak
              </p>
            </div>
          </div>
        </div>
        <div className="relative mt-7 border-t border-white/15 pt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold">Daily check-in progress</p>
              <p className="mt-1 text-[11px] text-white/55">
                {progress.completed} of {progress.total} required items complete
              </p>
            </div>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold">
              {progress.percentage}%
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-white/15"
            role="progressbar"
            aria-label="DPF completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percentage}
          >
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        </div>
      </section>

      <DpfSubmissionForm
        onSubmit={onSubmit}
        submitting={submitting}
        error={error}
        form={form}
        setForm={setForm}
        onChange={onChange}
        submitLabel={submitLabel}
      />
    </div>
  );
}
