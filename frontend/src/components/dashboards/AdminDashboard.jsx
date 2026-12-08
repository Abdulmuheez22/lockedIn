import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router";
import {
  Activity,
  AlertCircle,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Library,
  LoaderCircle,
  LogOut,
  Mail,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  Users,
  X,
  Building2,
  Phone,
} from "lucide-react";
import {
  createTutorial,
  deleteMaterial,
  dpfRegistration,
  fetchTodayDpfStatus,
  fetchTutorials,
  fetchMaterials,
  fetchUserData,
  removeTutorial,
  signOut,
  updateTutorial,
} from "../../services/api.services.js";
import DocumentUpload from "./DocumentUpload.jsx";
import AdminAnalyticsDashboard from "./AdminAnalyticsDashboard.jsx";
import MemberAnalyticsDashboard from "./MemberAnalyticsDashboard.jsx";

const STUDY_METHODS = [
  "Reading",
  "Note Taking",
  "Revision",
  "Practice",
  "Watching Videos",
  "Group Study",
  "Teaching Others",
];
const STUDY_TECHNIQUES = [
  "Pomodoro",
  "Active Recall",
  "Spaced Repetition",
  "Feynman Technique",
  "Mind Mapping",
  "SQ3R Method",
  "Cornell Note-Taking System",
  "Self-Explanation",
];
const FOCUS_LEVELS = ["Very focused", "Somewhat focused", "Distracted"];
const EMOTIONAL_STATES = [
  "Motivated",
  "Neutral",
  "Frustrated",
  "Anxious",
  "Excited",
  "Bored",
];
const UNDERSTANDING_LEVELS = [
  "Very clear",
  "Somewhat clear",
  "Confused",
  "Lost",
];
const CHALLENGES = [
  "Time Management",
  "Distractions",
  "Lack of Motivation",
  "Difficulty Understanding Material",
  "Procrastination",
  "Burnout",
  "Nothing",
  "unavailability of material",
];

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "dpf", label: "DPF", icon: Activity },
  { id: "personal-analytics", label: "Personal analytics", icon: BarChart3 },
  { id: "general-analytics", label: "General analytics", icon: Users },
  { id: "library", label: "Library", icon: Library },
  { id: "upload", label: "Upload resources", icon: Upload },
  { id: "tutorials", label: "Tutorials", icon: GraduationCap },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "Profile", icon: UserRound },
];

const EMPTY_DPF_FORM = {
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
const EMPTY_TUTORIAL_FORM = {
  title: "",
  description: "",
  url: "",
  date: "",
  time: "",
};
const formatDuration = (minutes = 0) => {
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const remainder = total % 60;
  if (hours && remainder) return `${hours}h ${remainder}m`;
  if (hours) return `${hours}h`;
  return `${remainder}m`;
};

const getDpfProgress = (form) => {
  const requiredValues = [
    Number(form.studyMinutes) >= 1 && Number(form.studyMinutes) <= 1440,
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

const formatDate = (value) => {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${String(value).slice(0, 10)}T00:00:00Z`));
};

function MetricCard({ label, value, detail, icon: Icon, tone = "dark" }) {
  return (
    <article className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#737373]">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#0a0a0a]">
            {value}
          </p>
        </div>
        <span
          className={`grid h-11 w-11 place-items-center rounded-xl ${
            tone === "green"
              ? "bg-[#f5f5f5] text-[#0a0a0a]"
              : tone === "blue"
                ? "bg-[#f5f5f5] text-[#0a0a0a]"
                : "bg-[#f0f0f0] text-[#262626]"
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#737373]">{detail}</p>
    </article>
  );
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0a0a0a]">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#0a0a0a]">
          {title}
        </h2>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-[#737373]">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="rounded-xl border border-dashed border-[#e5e5e5] bg-[#fafafa]/70 px-5 py-10 text-center">
      <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-white text-[#737373] shadow-sm">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-[#0a0a0a]">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[#737373]">
        {description}
      </p>
    </div>
  );
}

function ConfirmDialog({ title, children, onClose, footer }) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[70] grid place-items-center bg-black/45 p-4 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <motion.section
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-dialog-title"
          className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
        >
          <div className="flex items-start justify-between gap-4">
            <h2
              id="admin-dialog-title"
              className="text-lg font-semibold text-[#0a0a0a]"
            >
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#a3a3a3] hover:bg-[#f0f0f0] hover:text-[#404040]"
              aria-label="Close dialog"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4">{children}</div>
          {footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}
        </motion.section>
      </motion.div>
    </AnimatePresence>
  );
}

function DpfSubmissionForm({
  onSubmit,
  submitting,
  error,
  form,
  setForm,
}) {
  const [topicInput, setTopicInput] = useState("");
  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));
  const addTopic = () => {
    const topic = topicInput.trim();
    if (topic && !form.coursesStudied.includes(topic)) {
      update("coursesStudied", [...form.coursesStudied, topic]);
    }
    setTopicInput("");
  };

  const toggleOption = (key, option) => {
    setForm((current) => ({
      ...current,
      [key]: current[key].includes(option)
        ? current[key].filter((value) => value !== option)
        : [...current[key], option],
    }));
  };

  const selectClass =
    "mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-white px-3 py-2.5 text-sm text-[#262626] outline-none transition focus:border-[#0a0a0a] focus:ring-4 focus:ring-[#0a0a0a]/10";
  const labelClass = "text-xs font-semibold text-[#404040]";

  return (
    <form onSubmit={onSubmit} className="space-y-4 sm:space-y-5">
      <section className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6">
        <p className="text-sm font-bold text-[#0a0a0a]">Study time</p>
        <p className="mt-1 text-xs text-[#737373]">
          Total focused minutes logged today
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            [45, "Under 1 hour"],
            [120, "2 hours"],
            [180, "3 hours"],
            [240, "4 hours"],
            [300, "5 hours"],
            [360, "6 hours"],
            [420, "Over 6 hours"],
          ].map(([minutes, label]) => {
            const selected = Number(form.studyMinutes) === minutes;
            return (
              <button
                type="button"
                key={minutes}
                onClick={() => update("studyMinutes", String(minutes))}
                aria-pressed={selected}
                className={`rounded-xl border-[1.5px] px-3.5 py-2 text-xs font-semibold transition ${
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
        {/* <label className={`${labelClass} mt-4 block max-w-xs`}>
          Or enter exact minutes
          <input
            type="number"
            min="1"
            max="1440"
            value={form.studyMinutes}
            onChange={(event) => update("studyMinutes", event.target.value)}
            className={selectClass}
            placeholder="e.g. 75"
          />
        </label> */}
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
              className="rounded-full border border-[#e5e5e5] bg-[#fafafa] px-3 py-1.5 text-xs font-semibold text-[#404040] hover:border-[#0a0a0a]"
              aria-label={`Remove ${topic}`}
            >
              {topic} <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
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
          />
          <button
            type="button"
            onClick={addTopic}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0a0a0a] px-2 text-xs font-semibold text-white transition hover:bg-[#262626] h-10 m-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            Add topic
          </button>
        </div>
      </section>

      {[
        ["studyMethods", "Study methods", STUDY_METHODS],
        ["studyTechniques", "Study techniques", STUDY_TECHNIQUES],
      ].map(([key, title, options]) => (
        <fieldset
          key={key}
          className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6"
        >
          <legend className="px-1 text-sm font-bold text-[#0a0a0a]">
            {title}
          </legend>
          <div className="flex flex-wrap gap-2">
            {options.map((option) => {
              const active = form[key].includes(option);
              return (
                <button
                  type="button"
                  key={option}
                  onClick={() => toggleOption(key, option)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                      : "border-[#e5e5e5] bg-white text-[#525252] hover:border-[#a3a3a3]"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <section className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6">
        <h3 className="text-sm font-bold text-[#0a0a0a]">How did it feel?</h3>
        <p className="mt-1 text-xs text-[#737373]">
          Check in on your mindset and what challenged you.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            ["focusLevel", "Focus level", FOCUS_LEVELS],
            ["emotionalState", "Emotional state", EMOTIONAL_STATES],
            ["understanding", "Understanding", UNDERSTANDING_LEVELS],
            ["challengeFaced", "Main challenge", CHALLENGES],
          ].map(([key, title, options]) => (
            <label key={key} className={labelClass}>
              {title}
              <select
                required
                value={form[key]}
                onChange={(event) => update(key, event.target.value)}
                className={selectClass}
              >
                <option value="">Select one</option>
                {options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h3 className="text-sm font-bold text-[#0a0a0a]">Reflect and reset</h3>
          <p className="mt-1 text-xs text-[#737373]">
            Notice your wins, then choose one thing to carry forward.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            What went well?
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
            What will you improve?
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

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="rounded-2xl bg-[#0a0a0a] p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold">Ready to close out today?</p>
            <p className="mt-1 text-xs text-white/65">
              Take a final look at your reflection before saving it.
            </p>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0a0a0a] transition hover:bg-[#f0f0f0] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Review and submit DPF
          </button>
        </div>
      </div>
    </form>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingMaterial, setDeletingMaterial] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [dpfModalOpen, setDpfModalOpen] = useState(false);
  const [confirmDpf, setConfirmDpf] = useState(false);
  const [dpfForm, setDpfForm] = useState(EMPTY_DPF_FORM);
  const [dpfError, setDpfError] = useState("");
  const [dpfSubmitting, setDpfSubmitting] = useState(false);
  const [dpfStatus, setDpfStatus] = useState(null);
  const [dpfStatusLoading, setDpfStatusLoading] = useState(true);
  const [dpfStatusError, setDpfStatusError] = useState("");
  const [dpfStatusReloadKey, setDpfStatusReloadKey] = useState(0);
  const [tutorials, setTutorials] = useState([]);
  const [tutorialLoading, setTutorialLoading] = useState(true);
  const [tutorialLoadError, setTutorialLoadError] = useState("");
  const [tutorialReloadKey, setTutorialReloadKey] = useState(0);
  const [tutorialEditorOpen, setTutorialEditorOpen] = useState(false);
  const [editingTutorial, setEditingTutorial] = useState(null);
  const [tutorialForm, setTutorialForm] = useState(EMPTY_TUTORIAL_FORM);
  const [tutorialFormError, setTutorialFormError] = useState("");
  const [tutorialToDelete, setTutorialToDelete] = useState(null);
  const [tutorialSaving, setTutorialSaving] = useState(false);
  const [tutorialDeleting, setTutorialDeleting] = useState(false);
  const [tutorialDeleteError, setTutorialDeleteError] = useState("");
  const [signOutError, setSignOutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const refreshData = () => {
    setLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  };
  const refreshDpfStatus = () => {
    setDpfStatusError("");
    setDpfStatusLoading(true);
    setDpfStatusReloadKey((key) => key + 1);
  };
  const handleTabChange = (tab) => {
    if (tab === "dpf") refreshDpfStatus();
    setActiveTab(tab);
  };

  useEffect(() => {
    let active = true;

    Promise.allSettled([fetchUserData(), fetchMaterials()])
      .then(([userResult, materialsResult]) => {
        if (!active) return;
        const failures = [];
        if (userResult.status === "fulfilled") {
          setUser(userResult.value?.userData ?? null);
        } else {
          failures.push("profile");
        }
        if (materialsResult.status === "fulfilled") {
          setMaterials(
            Array.isArray(materialsResult.value) ? materialsResult.value : [],
          );
        } else {
          failures.push("library");
        }
        if (failures.length) {
          setLoadError(`Could not load ${failures.join(", ")}.`);
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            error?.response?.data?.message ||
              error?.message ||
              "Unable to load dashboard data.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let active = true;

    fetchTodayDpfStatus()
      .then((status) => {
        if (typeof status?.logged !== "boolean") {
          throw new Error("The DPF status response was invalid.");
        }
        if (active) setDpfStatus(status);
      })
      .catch((error) => {
        if (active) {
          setDpfStatusError(
            error?.response?.data?.message ||
              error?.message ||
              "Unable to check today's DPF status.",
          );
        }
      })
      .finally(() => {
        if (active) setDpfStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dpfStatusReloadKey]);

  useEffect(() => {
    let active = true;

    fetchTutorials()
      .then((result) => {
        if (!Array.isArray(result)) {
          throw new Error("The tutorials response was not a list.");
        }
        if (active) setTutorials(result);
      })
      .catch((error) => {
        if (active) {
          setTutorialLoadError(
            error?.response?.data?.message ||
              error?.message ||
              "Unable to load tutorials.",
          );
        }
      })
      .finally(() => {
        if (active) setTutorialLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tutorialReloadKey]);

  const filteredMaterials = materials.filter((material) =>
    material.originalName?.toLowerCase().includes(search.toLowerCase()),
  );
  const openTutorialEditor = (tutorial = null) => {
    setEditingTutorial(tutorial);
    setTutorialForm(
      tutorial
        ? {
            title: tutorial.title,
            description: tutorial.description,
            url: tutorial.url,
            date: tutorial.date ?? "",
            time: tutorial.time ?? "",
          }
        : EMPTY_TUTORIAL_FORM,
    );
    setTutorialFormError("");
    setTutorialEditorOpen(true);
  };
  const saveTutorial = async (event) => {
    event.preventDefault();
    if (!tutorialForm.title.trim()) {
      setTutorialFormError("Enter a title for this tutorial.");
      return;
    }

    setTutorialFormError("");
    const tutorialData = {
      title: tutorialForm.title.trim(),
      description: tutorialForm.description.trim(),
      url: tutorialForm.url.trim(),
      date: tutorialForm.date,
      time: tutorialForm.time,
    };

    setTutorialSaving(true);
    try {
      const savedTutorial = editingTutorial
        ? await updateTutorial(editingTutorial.id, tutorialData)
        : await createTutorial(tutorialData);
      setTutorials((current) => {
        const updatedTutorials = editingTutorial
          ? current.map((tutorial) =>
              tutorial.id === editingTutorial.id ? savedTutorial : tutorial,
            )
          : [...current, savedTutorial];
        return updatedTutorials.sort((first, second) =>
          `${first.date}T${first.time}`.localeCompare(
            `${second.date}T${second.time}`,
          ),
        );
      });
      setTutorialEditorOpen(false);
    } catch (error) {
      setTutorialFormError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to save tutorial. Please try again.",
      );
    } finally {
      setTutorialSaving(false);
    }
  };
  const deleteTutorial = async () => {
    if (!tutorialToDelete) return;

    setTutorialDeleting(true);
    setTutorialDeleteError("");
    try {
      await removeTutorial(tutorialToDelete.id);
      setTutorials((current) =>
        current.filter((tutorial) => tutorial.id !== tutorialToDelete.id),
      );
      setTutorialToDelete(null);
    } catch (error) {
      setTutorialDeleteError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to delete tutorial. Please try again.",
      );
    } finally {
      setTutorialDeleting(false);
    }
  };
  const handleDeleteMaterial = async () => {
    if (!deleteTarget) return;

    setDeletingMaterial(true);
    setDeleteError("");
    try {
      await deleteMaterial(deleteTarget.id);
      setMaterials((current) =>
        current.filter((material) => material.id !== deleteTarget.id),
      );
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to delete material. Please try again.",
      );
    } finally {
      setDeletingMaterial(false);
    }
  };
  const initials =
    (user?.fullname || "Admin")
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "AD";
  const dpfProgress = getDpfProgress(dpfForm);

  const handleDpfReview = (event) => {
    event.preventDefault();
    if (dpfStatusLoading || dpfStatusError || dpfStatus?.logged) return;
    if (
      Number(dpfForm.studyMinutes) < 1 ||
      Number(dpfForm.studyMinutes) > 1440 ||
      dpfForm.coursesStudied.length === 0 ||
      !dpfForm.studyMethods.length ||
      !dpfForm.studyTechniques.length
    ) {
      setDpfError(
        "Choose study time and add at least one course, method, and technique.",
      );
      return;
    }

    setDpfError("");
    setConfirmDpf(true);
    setDpfModalOpen(true);
  };

  const submitDpf = async () => {
    if (dpfSubmitting || dpfStatusLoading || dpfStatusError || dpfStatus?.logged) {
      return;
    }

    setDpfSubmitting(true);
    setDpfError("");
    try {
      await dpfRegistration({
        studyMinutes: Number(dpfForm.studyMinutes),
        coursesStudied: dpfForm.coursesStudied,
        studyMethods: dpfForm.studyMethods,
        studyTechniques: dpfForm.studyTechniques,
        focusLevel: dpfForm.focusLevel,
        emotionalState: dpfForm.emotionalState,
        understanding: dpfForm.understanding,
        challengeFaced: dpfForm.challengeFaced,
        whatWentWell: dpfForm.whatWentWell.trim(),
        whatToImprove: dpfForm.whatToImprove.trim(),
        nextDayPlan: dpfForm.nextDayPlan.trim() || null,
      });
      setConfirmDpf(false);
      setDpfModalOpen(false);
      setDpfForm(EMPTY_DPF_FORM);
      refreshDpfStatus();
      refreshData();
    } catch (error) {
      setConfirmDpf(false);
      setDpfModalOpen(false);
      if (error?.response?.status === 409) refreshDpfStatus();
      setDpfError(
        error?.response?.data?.message ||
          error?.message ||
          "DPF submission failed. Please try again.",
      );
    } finally {
      setDpfSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError("");
    try {
      await signOut();
      setSignOutConfirmOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      setSignOutError(
        error?.response?.data?.message || "Unable to sign out. Please retry.",
      );
      setSigningOut(false);
    }
  };

  const title =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? "Overview";

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0a0a0a] md:flex">
      {mobileMenuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/35 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-[#e5e5e5] bg-white transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[84px] items-center gap-3 border-b border-[#f0f0f0] px-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#0a0a0a] text-white shadow-lg shadow-black/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-[#0a0a0a]">
              Locked In Circle
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#0a0a0a]">
              Admin workspace
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Admin sections">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a3a3a3]">
            Workspace
          </p>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                type="button"
                key={id}
                onClick={() => {
                  handleTabChange(id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                  active
                    ? "bg-[#fafafa] text-[#262626]"
                    : "text-[#737373] hover:bg-[#fafafa] hover:text-[#0a0a0a]"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight className="h-4 w-4" />}
              </button>
            );
          })}
        </nav>

        <div className="m-3 rounded-2xl border border-[#f0f0f0] bg-[#fafafa] p-3.5">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0a0a0a] text-xs font-bold text-white">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#0a0a0a]">
                {user?.fullname || (loading ? "Loading profile..." : "Admin")}
              </p>
              <p className="truncate text-[10px] text-[#737373]">
                {user?.email || "Signed-in account"}
              </p>
            </div>
          </div>
          <div className="mt-2">
            <button
              type="button"
              onClick={() => {
                setSignOutError("");
                setSignOutConfirmOpen(true);
              }}
              disabled={signingOut}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#e5e5e5] bg-white px-3 py-2 text-xs font-semibold text-[#525252] transition hover:border-rose-200 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Sign out"
              title="Sign out"
            >
              {signingOut ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
          {signOutError && (
            <p role="alert" className="mt-2 text-[10px] text-rose-600">
              {signOutError}
            </p>
          )}
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[#eaeaea] bg-white/90 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-[#737373] hover:bg-[#f0f0f0] md:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#a3a3a3]">
                Admin console
              </p>
              <h1 className="text-base font-semibold text-[#0a0a0a]">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {activeTab === "library" && (
              <label className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a3a3a3]" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search library"
                  className="w-52 rounded-xl border border-[#e5e5e5] bg-[#fafafa] py-2 pl-9 pr-3 text-xs outline-none transition focus:border-[#0a0a0a] focus:bg-white"
                />
              </label>
            )}
            <button
              type="button"
              onClick={() => handleTabChange("notifications")}
              className="relative rounded-xl border border-[#e5e5e5] p-2.5 text-[#737373] transition hover:bg-[#fafafa] hover:text-[#0a0a0a]"
              aria-label="Open notifications"
            >
              <Bell className="h-4 w-4" />
              {materials.length > 0 && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#0a0a0a] ring-2 ring-white" />
              )}
            </button>
            <button
              type="button"
              onClick={refreshData}
              className="rounded-xl border border-[#e5e5e5] p-2.5 text-[#737373] transition hover:bg-[#fafafa] hover:text-[#0a0a0a]"
              aria-label="Refresh dashboard data"
              title="Refresh data"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
          {loadError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={refreshData}
                className="font-semibold underline underline-offset-2"
              >
                Retry
              </button>
            </div>
          )}

          {loading && !user && !materials.length ? (
            <div
              role="status"
              className="grid min-h-72 place-items-center rounded-2xl border border-[#e5e5e5] bg-white"
            >
              <div className="text-center">
                <LoaderCircle className="mx-auto h-6 w-6 animate-spin text-[#0a0a0a]" />
                <p className="mt-3 text-sm text-[#737373]">
                  Loading available workspace data...
                </p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <div className="space-y-6">
                  <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0a0a0a] via-[#171717] to-[#343434] px-6 py-7 text-white shadow-xl shadow-black/10 sm:px-9 sm:py-9">
                    <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10" />
                    <div className="absolute -right-2 -top-14 h-52 w-52 rounded-full border border-white/10" />
                    <div className="relative flex flex-wrap items-end justify-between gap-6">
                      <div className="max-w-2xl">
                        <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
                          <Sparkles className="h-3.5 w-3.5" />
                          Admin dashboard
                        </p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                          Good to see you, {user?.fullname?.split(/\s+/)[0] || "Admin"}.
                        </h2>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
                          Review shared learning resources and monitor platform
                          data as admin-wide analytics become available.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTabChange("library")}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
                      >
                        Open shared library
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="relative mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-5 text-xs text-white/65">
                      <span>
                        {user?.role || "Admin"} account
                      </span>
                      <span>
                        {materials.length} {materials.length === 1 ? "resource" : "resources"} in shared library
                      </span>
                      <span>Personal and general DPF analytics available</span>
                    </div>
                  </section>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard
                      label="Member DPF analytics"
                      value="Available"
                      detail="Personal and all-member DPF reporting"
                      icon={BarChart3}
                    />
                    <MetricCard
                      label="Shared resources"
                      value={loading ? "—" : materials.length}
                      detail="Documents available in the shared library"
                      icon={FolderOpen}
                      tone="green"
                    />
                    <MetricCard
                      label="Account profile"
                      value={user ? "Loaded" : "Unavailable"}
                      detail="Signed-in admin account details"
                      icon={UserRound}
                      tone="blue"
                    />
                    <MetricCard
                      label="Audit logs"
                      value="Unavailable"
                      detail="No audit-log endpoint is available yet"
                      icon={ShieldCheck}
                    />
                  </div>

                  <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
                    <Panel className="flex min-h-64 flex-col justify-between">
                      <div>
                        <SectionHeading
                          eyebrow="Platform reporting"
                          title="All-member DPF analytics"
                          description="Review submitted DPF records across the platform."
                        />
                        <div className="rounded-2xl border border-[#eaeaea] bg-[#fafafa] p-5">
                          <div className="flex items-start gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#404040] shadow-sm">
                              <Activity className="h-5 w-5" />
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[#0a0a0a]">
                                General member reporting is available
                              </p>
                              <p className="mt-1 text-xs leading-5 text-[#737373]">
                                Open general analytics to review all-member
                                study time, methods, focus, understanding, and
                                recent submissions.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTabChange("general-analytics")}
                        className="mt-5 inline-flex items-center gap-2 self-start text-xs font-semibold text-[#0a0a0a] hover:text-[#525252]"
                      >
                        Open general analytics <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </Panel>

                    <Panel>
                      <SectionHeading
                        eyebrow="Shared resources"
                        title="Library at a glance"
                        description="Recent resources currently available to members."
                      />
                      {materials.length ? (
                        <div className="space-y-2">
                          {materials.slice(0, 4).map((material) => (
                            <div
                              key={material.id}
                              className="flex min-w-0 items-center gap-3 rounded-xl border border-[#f0f0f0] bg-[#fafafa] p-3"
                            >
                              <FileText className="h-4 w-4 shrink-0 text-[#404040]" />
                              <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[#0a0a0a]">
                                {material.originalName}
                              </span>
                              <span className="shrink-0 text-[10px] text-[#737373]">
                                {formatDate(material.createdAt)}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <EmptyState
                          icon={Library}
                          title="The library is empty"
                          description="Upload learning materials to make them available in the shared library."
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleTabChange("library")}
                        className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#0a0a0a] hover:text-[#525252]"
                      >
                        Browse library <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </Panel>
                  </div>
                </div>
              )}

              {activeTab === "dpf" && (
                <div className="mx-auto max-w-5xl space-y-6">
                  {dpfStatusLoading ? (
                    <Panel>
                      <div role="status" className="py-8 text-center">
                        <LoaderCircle className="mx-auto h-6 w-6 animate-spin text-[#0a0a0a]" />
                        <p className="mt-3 text-sm text-[#737373]">
                          Checking today&apos;s DPF status...
                        </p>
                      </div>
                    </Panel>
                  ) : dpfStatusError ? (
                    <Panel>
                      <div className="mx-auto max-w-xl py-4 text-center">
                        <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
                        <h2 className="mt-3 text-lg font-semibold text-[#0a0a0a]">
                          Unable to check DPF status
                        </h2>
                        <p role="alert" className="mt-2 text-sm text-red-700">
                          {dpfStatusError}
                        </p>
                        <div className="mt-5 flex flex-wrap justify-center gap-3">
                          <button
                            type="button"
                            onClick={refreshDpfStatus}
                            className="rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#262626]"
                          >
                            Check again
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTabChange("overview")}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-semibold text-[#404040] hover:bg-[#fafafa]"
                          >
                            <LayoutDashboard className="h-4 w-4" />
                            Go to Overview
                          </button>
                        </div>
                      </div>
                    </Panel>
                  ) : dpfStatus?.logged ? (
                    <Panel>
                      <div className="mx-auto max-w-xl py-4 text-center">
                        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-700">
                          <CheckCircle2 className="h-7 w-7" />
                        </span>
                        <h2 className="mt-4 text-xl font-bold tracking-tight text-[#0a0a0a]">
                          Today&apos;s DPF is complete
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-[#737373]">
                          Your daily check-in has been recorded. You can submit
                          another one tomorrow.
                        </p>
                        {Number.isInteger(dpfStatus.streak) && (
                          <p className="mt-3 text-xs font-semibold text-[#404040]">
                            Current streak: {dpfStatus.streak}{" "}
                            {dpfStatus.streak === 1 ? "day" : "days"}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => handleTabChange("overview")}
                          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#262626]"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Go to Overview
                        </button>
                      </div>
                    </Panel>
                  ) : (
                    <>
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
                        <p className="text-xs font-medium text-white/55">
                          {new Intl.DateTimeFormat("en", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          }).format(new Date())}
                        </p>
                        <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                          Make today count.
                        </h2>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
                          Capture your focus, celebrate the wins, and set a
                          clear intention for what comes next.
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
                          <p className="mt-1 truncate text-sm font-bold">
                            {user?.fullname || "Your account"}
                          </p>
                          <p className="mt-1 text-[10px] text-white/55">
                            One entry per day
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="relative mt-7 border-t border-white/15 pt-5">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold">
                            Daily check-in progress
                          </p>
                          <p className="mt-1 text-[11px] text-white/55">
                            {dpfProgress.completed} of {dpfProgress.total} required
                            items complete
                          </p>
                        </div>
                        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold">
                          {dpfProgress.percentage}%
                        </span>
                      </div>
                      <div
                        className="h-2 overflow-hidden rounded-full bg-white/15"
                        role="progressbar"
                        aria-label="DPF completion"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={dpfProgress.percentage}
                      >
                        <div
                          className="h-full rounded-full bg-white transition-all duration-300"
                          style={{ width: `${dpfProgress.percentage}%` }}
                        />
                      </div>
                    </div>
                  </section>

                  <DpfSubmissionForm
                    onSubmit={handleDpfReview}
                    submitting={dpfSubmitting}
                    error={dpfError}
                    form={dpfForm}
                    setForm={setDpfForm}
                  />
                    </>
                  )}
                </div>
              )}

              {activeTab === "personal-analytics" && (
                <MemberAnalyticsDashboard userData={user} />
              )}

              {activeTab === "general-analytics" && (
                <AdminAnalyticsDashboard view="general" />
              )}

              {activeTab === "library" && (
                <div className="space-y-6">
                  <SectionHeading
                    eyebrow=""
                    title="Manage library"
                    description="Browse and open resources that have already been added to the shared library."
                    action={
                      <span className="rounded-full bg-[#fafafa] px-3 py-1.5 text-xs font-semibold text-[#404040] ring-1 ring-[#eaeaea]">
                        {materials.length} {materials.length === 1 ? "resource" : "resources"}
                      </span>
                    }
                  />
                  <Panel>
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-[#0a0a0a]">Library resources</h3>
                        <p className="mt-1 text-xs text-[#737373]">
                          Open or remove a resource from the shared library.
                        </p>
                      </div>
                      <label className="relative w-full sm:hidden">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a3a3a3]" />
                        <input
                          value={search}
                          onChange={(event) => setSearch(event.target.value)}
                          placeholder="Search resources"
                          className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#0a0a0a]"
                        />
                      </label>
                    </div>
                    {filteredMaterials.length ? (
                      <div className="space-y-2">
                        {filteredMaterials.map((material) => (
                          <article
                            key={material.id}
                            className="flex flex-wrap items-center gap-3 rounded-xl border border-[#f0f0f0] bg-white p-3.5 transition hover:bg-[#fafafa]"
                          >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#eaeaea] bg-[#fafafa] text-[#404040]">
                              <FileText className="h-5 w-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <a
                                href={material.url}
                                target="_blank"
                                rel="noreferrer"
                                className="block truncate text-xs font-bold text-[#0a0a0a] hover:underline"
                              >
                                {material.originalName}
                              </a>
                              <p className="mt-1 text-[10px] text-[#737373]">
                                {material.size
                                  ? `${(material.size / (1024 * 1024)).toFixed(1)} MB`
                                  : "Size unavailable"}{" "}
                                · {formatDate(material.createdAt)}
                              </p>
                            </div>
                            <a
                              href={material.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e5e5] px-2.5 py-2 text-[10px] font-semibold text-[#262626] transition hover:bg-[#f5f5f5]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Open
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError("");
                                setDeleteTarget(material);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-2.5 py-2 text-[10px] font-semibold text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={Library}
                        title={search ? "No matching resources" : "The library is empty"}
                        description={
                          search
                            ? "Try another search term."
                            : "Uploaded learning resources will appear here."
                        }
                      />
                    )}
                  </Panel>
                </div>
              )}

              {activeTab === "upload" && (
                <div className="space-y-6">
                  <SectionHeading
                    eyebrow="Resource management"
                    title="Upload resources"
                    description="Add a document to the shared library. Uploaded resources appear separately in the Library section."
                  />
                  <Panel>
                    <div className="mx-auto max-w-xl">
                      <DocumentUpload />
                    </div>
                  </Panel>
                </div>
              )}

              {activeTab === "tutorials" && (
                <div className="space-y-6">
                  <SectionHeading
                    eyebrow=""
                    title="Tutorial management"
                    description="Create, schedule, edit, and remove tutorials for members."
                    action={
                      <button
                        type="button"
                        onClick={() => openTutorialEditor()}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#262626]"
                      >
                        <Plus className="h-4 w-4" />
                        Create tutorial
                      </button>
                    }
                  />
                  {tutorialLoadError && (
                    <div
                      role="alert"
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                    >
                      <span>{tutorialLoadError}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setTutorialLoadError("");
                          setTutorialLoading(true);
                          setTutorialReloadKey((key) => key + 1);
                        }}
                        className="rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold hover:bg-red-100"
                      >
                        Retry
                      </button>
                    </div>
                  )}
                  {tutorialLoading ? (
                    <Panel>
                      <EmptyState
                        icon={LoaderCircle}
                        title="Loading tutorials"
                        description="Fetching scheduled tutorials."
                      />
                    </Panel>
                  ) : tutorialLoadError ? null : tutorials.length === 0 ? (
                    <Panel>
                      <EmptyState
                        icon={GraduationCap}
                        title="No tutorials yet"
                        description="Create a tutorial to add a title, description, and optional learning link."
                      />
                    </Panel>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {tutorials.map((tutorial) => (
                        <article
                          key={tutorial.id}
                          className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <h3 className="break-words text-sm font-semibold text-[#0a0a0a]">
                                {tutorial.title}
                              </h3>
                              <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-[#737373]">
                                {tutorial.description || "No description provided."}
                              </p>
                              {(tutorial.date || tutorial.time) && (
                                <p className="mt-2 text-xs font-medium text-[#525252]">
                                  {tutorial.date && formatDate(tutorial.date)}
                                  {tutorial.date && tutorial.time && " · "}
                                  {tutorial.time}
                                </p>
                              )}
                              {tutorial.url && (
                                <a
                                  href={tutorial.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-3 inline-block break-all text-xs font-semibold text-[#404040] underline underline-offset-2 hover:text-[#0a0a0a]"
                                >
                                  Open tutorial
                                </a>
                              )}
                            </div>
                            <div className="flex shrink-0 gap-1">
                              <button
                                type="button"
                                onClick={() => openTutorialEditor(tutorial)}
                                aria-label={`Edit ${tutorial.title}`}
                                className="rounded-lg p-2 text-[#737373] transition hover:bg-[#f5f5f5] hover:text-[#0a0a0a]"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setTutorialToDelete(tutorial)}
                                aria-label={`Delete ${tutorial.title}`}
                                className="rounded-lg p-2 text-[#737373] transition hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="space-y-6">
                  <SectionHeading
                    eyebrow="Workspace activity"
                    title="Notifications"
                    description="Read-only library activity. Notification delivery is not connected yet."
                    action={
                      <button
                        type="button"
                        disabled
                        title="Notification creation is unavailable until a backend endpoint is added"
                        className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white opacity-50"
                      >
                        <Plus className="h-4 w-4" />
                        New notification
                      </button>
                    }
                  />
                  <Panel>
                    <div className="mb-5 rounded-xl border border-[#eaeaea] bg-[#fafafa] p-4">
                      <p className="text-xs font-semibold text-[#0a0a0a]">
                        Notifications are read-only
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#404040]">
                        The backend does not currently provide notification
                        storage or delivery. New notification creation is
                        disabled until that API exists.
                      </p>
                    </div>
                    <div className="space-y-3">
                      {[
                        materials.length
                          ? {
                              icon: Library,
                              title: "Shared library has resources",
                              detail: `${materials.length} ${
                                materials.length === 1 ? "document is" : "documents are"
                              } available in the library.`,
                            }
                          : null,
                        !materials.length
                          ? {
                              icon: AlertCircle,
                              title: "No activity data yet",
                              detail:
                                "There are no shared library resources available to summarize.",
                            }
                          : null,
                      ]
                        .filter(Boolean)
                        .map(({ icon: Icon, title: noticeTitle, detail }) => (
                          <article
                            key={noticeTitle}
                            className="flex items-start gap-3 rounded-xl border border-[#f0f0f0] p-4"
                          >
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#fafafa] text-[#262626]">
                              <Icon className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="text-xs font-semibold text-[#0a0a0a]">
                                {noticeTitle}
                              </p>
                              <p className="mt-1 text-xs leading-5 text-[#737373]">
                                {detail}
                              </p>
                            </div>
                          </article>
                        ))}
                    </div>
                  </Panel>
                </div>
              )}

              {activeTab === "profile" && (
                <section className="mx-auto w-full max-w-5xl space-y-6">
                  <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0a0a0a] via-[#171717] to-[#343434] p-6 text-white shadow-xl shadow-black/10 sm:p-9">
                    <div
                      aria-hidden="true"
                      className="absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -right-2 -top-14 h-52 w-52 rounded-full border border-white/10"
                    />
                    <div className="relative">
                      <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
                        <UserRound className="h-4 w-4" />
                        Admin profile
                      </p>
                      <h2 className="mt-1 break-words text-xl font-extrabold tracking-tight sm:text-3xl">
                        {user?.fullname || "Admin"}
                      </h2>
                      <p className="mt-1.5 text-sm text-white/70">
                        {(user?.role || "Admin")
                          .charAt(0)
                          .toUpperCase() +
                          (user?.role || "Admin").slice(1)}{" "}
                        · Locked In Circle
                      </p>
                    </div>
                    <p className="relative mt-7 max-w-xl text-sm leading-6 text-white/65">
                      Your personal and academic details, all together in one place.
                    </p>
                  </div>

                  <section className="rounded-[2rem] border border-[#eaeaea] bg-white p-5 shadow-xs sm:p-8">
                    <div className="mb-6">
                      <h3 className="mt-1 text-lg font-bold tracking-tight text-[#0a0a0a]">
                        Personal & academic details
                      </h3>
                      <p className="mt-1 text-sm text-[#737373]">
                        Information currently associated with your account.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        {
                          label: "Full name",
                          value: user?.fullname,
                          icon: UserRound,
                        },
                        {
                          label: "Email address",
                          value: user?.email,
                          icon: Mail,
                        },
                        {
                          label: "Department",
                          value: user?.department,
                          icon: Building2,
                        },
                        {
                          label: "Academic level",
                          value: user?.level,
                          icon: GraduationCap,
                        },
                        {
                          label: "Phone number",
                          value: user?.phoneNumber,
                          icon: Phone,
                        },
                        {
                          label: "Role",
                          value: user?.role || "Admin",
                          icon: ShieldCheck,
                        },
                      ].map(({ label, value, icon: Icon }) => (
                        <div
                          key={label}
                          className="group flex min-h-20 min-w-0 items-center gap-4 rounded-2xl border border-[#f0f0f0] bg-[#fafafa] p-4 transition-colors hover:border-[#d4d4d4] hover:bg-white"
                        >
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#404040] shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3">
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#737373]">
                              {label}
                            </p>
                            <p className="mt-1 break-words text-sm font-semibold text-[#0a0a0a]">
                              {value || "Not provided"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-5 rounded-xl border border-[#f0f0f0] bg-[#fafafa] p-3 text-[11px] leading-5 text-[#737373]">
                      Profile editing is not available in the current API. This
                      view is read-only.
                    </p>
                  </section>
                </section>
              )}
            </>
          )}
        </div>
      </main>

      {tutorialEditorOpen && (
        <ConfirmDialog
          title={editingTutorial ? "Edit tutorial" : "Create tutorial"}
          onClose={() => {
            if (!tutorialSaving) setTutorialEditorOpen(false);
          }}
          footer={
            <>
              <button
                type="button"
                onClick={() => setTutorialEditorOpen(false)}
                disabled={tutorialSaving}
                className="rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-semibold text-[#404040] hover:bg-[#fafafa]"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="tutorial-editor-form"
                disabled={tutorialSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {tutorialSaving && (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                )}
                {tutorialSaving
                  ? "Saving..."
                  : editingTutorial
                    ? "Save changes"
                    : "Create tutorial"}
              </button>
            </>
          }
        >
          <form
            id="tutorial-editor-form"
            className="space-y-4"
            onSubmit={saveTutorial}
          >
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#404040]">
                Title
              </span>
              <input
                autoFocus
                required
                value={tutorialForm.title}
                onChange={(event) =>
                  setTutorialForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="e.g. Getting started with study planning"
                className="w-full rounded-xl border border-[#e5e5e5] px-3 py-2.5 text-sm outline-none transition focus:border-[#a3a3a3]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#404040]">
                Description
              </span>
              <textarea
                rows={4}
                value={tutorialForm.description}
                onChange={(event) =>
                  setTutorialForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="What will learners cover?"
                className="w-full resize-y rounded-xl border border-[#e5e5e5] px-3 py-2.5 text-sm outline-none transition focus:border-[#a3a3a3]"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#404040]">
                  Date
                </span>
                <input
                  type="date"
                  required={!editingTutorial || Boolean(editingTutorial.date)}
                  value={tutorialForm.date}
                  onChange={(event) =>
                    setTutorialForm((current) => ({
                      ...current,
                      date: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#e5e5e5] px-3 py-2.5 text-sm outline-none transition focus:border-[#a3a3a3]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#404040]">
                  Time
                </span>
                <input
                  type="time"
                  required={!editingTutorial || Boolean(editingTutorial.time)}
                  value={tutorialForm.time}
                  onChange={(event) =>
                    setTutorialForm((current) => ({
                      ...current,
                      time: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#e5e5e5] px-3 py-2.5 text-sm outline-none transition focus:border-[#a3a3a3]"
                />
              </label>
            </div>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#404040]">
                Tutorial link <span className="font-normal text-[#737373]">(optional)</span>
              </span>
              <input
                type="url"
                value={tutorialForm.url}
                onChange={(event) =>
                  setTutorialForm((current) => ({
                    ...current,
                    url: event.target.value,
                  }))
                }
                placeholder="https://example.com/tutorial"
                className="w-full rounded-xl border border-[#e5e5e5] px-3 py-2.5 text-sm outline-none transition focus:border-[#a3a3a3]"
              />
            </label>
            {tutorialFormError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {tutorialFormError}
              </p>
            )}
          </form>
        </ConfirmDialog>
      )}

      {tutorialToDelete && (
        <ConfirmDialog
          title="Delete tutorial?"
          onClose={() => {
            if (!tutorialDeleting) {
              setTutorialDeleteError("");
              setTutorialToDelete(null);
            }
          }}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  setTutorialDeleteError("");
                  setTutorialToDelete(null);
                }}
                disabled={tutorialDeleting}
                className="rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-semibold text-[#404040] hover:bg-[#fafafa]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={deleteTutorial}
                disabled={tutorialDeleting}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {tutorialDeleting && (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                )}
                {tutorialDeleting ? "Deleting..." : "Delete tutorial"}
              </button>
            </>
          }
        >
          <p className="text-sm leading-6 text-[#525252]">
            Remove <strong className="text-[#0a0a0a]">{tutorialToDelete.title}</strong> from this browser?
          </p>
          <p className="mt-2 text-xs text-[#737373]">
            This permanently removes the tutorial from the database.
          </p>
          {tutorialDeleteError && (
            <p role="alert" className="mt-3 text-xs font-medium text-red-700">
              {tutorialDeleteError}
            </p>
          )}
        </ConfirmDialog>
      )}

      {signOutConfirmOpen && (
        <ConfirmDialog
          title="Confirm sign out"
          onClose={() => {
            if (!signingOut) {
              setSignOutError("");
              setSignOutConfirmOpen(false);
            }
          }}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  setSignOutError("");
                  setSignOutConfirmOpen(false);
                }}
                disabled={signingOut}
                className="rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-semibold text-[#404040] hover:bg-[#fafafa] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {signingOut && (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                )}
                {signingOut ? "Signing out..." : "Sign out"}
              </button>
            </>
          }
        >
          <p className="text-sm leading-6 text-[#525252]">
            Are you sure you want to sign out of your account?
          </p>
          {signOutError && (
            <p role="alert" className="mt-3 text-xs font-medium text-red-700">
              {signOutError}
            </p>
          )}
        </ConfirmDialog>
      )}

      {dpfModalOpen && (
        <ConfirmDialog
          title={confirmDpf ? "Confirm DPF submission" : "Daily Performance Form"}
          onClose={() => {
            if (!dpfSubmitting) {
              setConfirmDpf(false);
              setDpfModalOpen(false);
            }
          }}
          footer={
            confirmDpf ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDpf(false);
                    setDpfModalOpen(false);
                  }}
                  disabled={dpfSubmitting}
                  className="rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-semibold text-[#404040] hover:bg-[#fafafa] disabled:opacity-50"
                >
                  Go back
                </button>
                <button
                  type="button"
                  onClick={submitDpf}
                  disabled={dpfSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-50"
                >
                  {dpfSubmitting && (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Confirm and submit
                </button>
              </>
            ) : null
          }
        >
          {confirmDpf ? (
            <div>
              <p className="text-sm leading-6 text-[#525252]">
                Submit this DPF for{" "}
                <strong className="text-[#0a0a0a]">
                  {formatDuration(Number(dpfForm.studyMinutes))}
                </strong>{" "}
                of study time? You can only submit one entry per day for this
                account.
              </p>
              {dpfError && (
                <p role="alert" className="mt-3 text-xs text-rose-700">
                  {dpfError}
                </p>
              )}
            </div>
          ) : null}
        </ConfirmDialog>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete library resource?"
          onClose={() => {
            if (!deletingMaterial) {
              setDeleteError("");
              setDeleteTarget(null);
            }
          }}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  setDeleteError("");
                  setDeleteTarget(null);
                }}
                disabled={deletingMaterial}
                className="rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-semibold text-[#404040] hover:bg-[#fafafa] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteMaterial}
                disabled={deletingMaterial}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deletingMaterial && (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                )}
                Delete material
              </button>
            </>
          }
        >
          <div className="rounded-xl border border-[#eaeaea] bg-[#fafafa] p-4">
            <p className="text-sm font-semibold text-[#0a0a0a]">
              This action permanently removes the resource.
            </p>
            <p className="mt-2 text-xs leading-5 text-[#262626]">
              Delete{" "}
              <span className="font-semibold">{deleteTarget.originalName}</span>{" "}
              from the shared library and its file storage?
            </p>
            {deleteError && (
              <p role="alert" className="mt-3 text-xs font-medium text-red-700">
                {deleteError}
              </p>
            )}
          </div>
        </ConfirmDialog>
      )}
    </div>
  );
}
