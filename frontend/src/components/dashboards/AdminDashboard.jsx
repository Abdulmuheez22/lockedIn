import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router";
import {
  Activity,
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  FileText,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Library,
  LoaderCircle,
  LogOut,
  Mail,
  Menu,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  X,
  Building2,
  Phone,
} from "lucide-react";
import {
  dpfRegistration,
  fetchMaterials,
  fetchUserData,
} from "../../services/api.services.js";
import api from "../../lib/axios.js";
import DocumentUpload from "./DocumentUpload.jsx";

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

const formatDuration = (minutes = 0) => {
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const remainder = total % 60;
  if (hours && remainder) return `${hours}h ${remainder}m`;
  if (hours) return `${hours}h`;
  return `${remainder}m`;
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

function DpfSubmissionForm({ onSubmit, submitting, error, form, setForm }) {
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
    <form onSubmit={onSubmit} className="space-y-5">
      <p className="rounded-xl border border-[#eaeaea] bg-[#fafafa]/70 p-3 text-xs leading-5 text-[#404040]">
        This uses the same DPF fields and existing submission endpoint as the
        member dashboard. It submits for the signed-in account.
      </p>
      <section>
        <p className={labelClass}>Study time</p>
        <p className="mt-1 text-[11px] text-[#737373]">
          Total focused minutes logged today
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            [30, "30min"],
            [45, "45min"],
            [60, "1hr"],
            [120, "2hr"],
            [180, "3hr"],
            [240, "4hr"],
            [300, "5hr"],
            [360, "6hr"],
            [420, "7hr"],
            [480, "8hr"],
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
      </section>

      <section className="space-y-3">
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
            className="shrink-0 rounded-xl border border-[#e5e5e5] px-3 text-xs font-semibold text-[#404040] hover:border-[#0a0a0a] hover:text-[#0a0a0a]"
          >
            Add topic
          </button>
        </div>
      </section>

      {[
        ["studyMethods", "Study methods", STUDY_METHODS],
        ["studyTechniques", "Study techniques", STUDY_TECHNIQUES],
      ].map(([key, title, options]) => (
        <fieldset key={key}>
          <legend className={`${labelClass} mb-2`}>{title}</legend>
          <div className="flex flex-wrap gap-2">
            {options.map((option) => {
              const active = form[key].includes(option);
              return (
                <button
                  type="button"
                  key={option}
                  onClick={() => toggleOption(key, option)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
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

      <div className="grid gap-4 sm:grid-cols-2">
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

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          What went well?
          <textarea
            required
            maxLength={5000}
            value={form.whatWentWell}
            onChange={(event) => update("whatWentWell", event.target.value)}
            className={`${selectClass} min-h-24 resize-y`}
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
            className={`${selectClass} min-h-24 resize-y`}
            placeholder="Note one area to improve"
          />
        </label>
      </div>

      <label className={`${labelClass} block`}>
        Plan for tomorrow <span className="font-normal text-[#a3a3a3]">(optional)</span>
        <textarea
          maxLength={5000}
          value={form.nextDayPlan}
          onChange={(event) => update("nextDayPlan", event.target.value)}
          className={`${selectClass} min-h-20 resize-y`}
          placeholder="What will you focus on next?"
        />
      </label>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting || !form.studyMethods.length || !form.studyTechniques.length}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {submitting ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : (
          <CheckCircle2 className="h-4 w-4" />
        )}
        Review and submit DPF
      </button>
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
  const [dpfModalOpen, setDpfModalOpen] = useState(false);
  const [confirmDpf, setConfirmDpf] = useState(false);
  const [dpfForm, setDpfForm] = useState(EMPTY_DPF_FORM);
  const [dpfError, setDpfError] = useState("");
  const [dpfSubmitting, setDpfSubmitting] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const refreshData = () => {
    setLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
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

  const filteredMaterials = materials.filter((material) =>
    material.originalName?.toLowerCase().includes(search.toLowerCase()),
  );
  const initials =
    (user?.fullname || "Admin")
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "AD";

  const handleDpfReview = (event) => {
    event.preventDefault();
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
  };

  const submitDpf = async () => {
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
      refreshData();
    } catch (error) {
      setConfirmDpf(false);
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
      await api.post("/auth/signOut");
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
                  setActiveTab(id);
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
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="rounded-lg p-2 text-[#a3a3a3] transition hover:bg-white hover:text-rose-600 disabled:opacity-50"
              aria-label="Sign out"
              title="Sign out"
            >
              {signingOut ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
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
              onClick={() => setActiveTab("notifications")}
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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eaeaea] bg-[#fafafa] px-4 py-3 text-xs text-[#262626]">
            <span className="inline-flex items-center gap-2 font-medium">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              All-member DPF analytics are not available in the current API.
            </span>
            <span className="font-semibold">No platform-wide member or audit API</span>
          </div>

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
                        onClick={() => setActiveTab("library")}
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
                      <span>Member-wide analytics require admin data access</span>
                    </div>
                  </section>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard
                      label="Member DPF analytics"
                      value="Unavailable"
                      detail="No admin-wide DPF endpoint is available yet"
                      icon={FileText}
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
                          description="Overview metrics will be shown here once the admin API can return DPF records for all members."
                        />
                        <div className="rounded-2xl border border-[#eaeaea] bg-[#fafafa] p-5">
                          <div className="flex items-start gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#404040] shadow-sm">
                              <Activity className="h-5 w-5" />
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[#0a0a0a]">
                                Member-wide data is not connected
                              </p>
                              <p className="mt-1 text-xs leading-5 text-[#737373]">
                                The current analytics route returns only the
                                signed-in user&apos;s DPFs. This admin view
                                intentionally does not use or mislabel that
                                personal data as a platform total.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("dpf")}
                        className="mt-5 inline-flex items-center gap-2 self-start text-xs font-semibold text-[#0a0a0a] hover:text-[#525252]"
                      >
                        Open DPF workspace <ChevronRight className="h-3.5 w-3.5" />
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
                        onClick={() => setActiveTab("library")}
                        className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#0a0a0a] hover:text-[#525252]"
                      >
                        Browse library <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </Panel>
                  </div>
                </div>
              )}

              {activeTab === "dpf" && (
                <div className="space-y-6">
                  <SectionHeading
                    eyebrow="Daily Performance Form"
                    title="DPF workspace"
                    description="Use the same DPF fields as the member dashboard. Platform-wide reporting is not available from the current API."
                    action={
                      <button
                        type="button"
                        onClick={() => {
                          setDpfError("");
                          setDpfModalOpen(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#262626]"
                      >
                        <Plus className="h-4 w-4" />
                        Submit DPF for this account
                      </button>
                    }
                  />
                  <Panel>
                    <div className="flex items-start gap-4 rounded-2xl border border-[#eaeaea] bg-[#fafafa] p-5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#404040] shadow-sm">
                        <Activity className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#0a0a0a]">
                          All-member analytics are not connected
                        </h3>
                        <p className="mt-1 max-w-3xl text-xs leading-5 text-[#737373]">
                          The existing <code>/dpf/analytics</code> endpoint
                          returns only the signed-in account&apos;s records.
                          Because this is the admin dashboard, those records
                          aren&apos;t presented as member-wide analytics. A
                          secure admin endpoint is needed before totals,
                          trends, and comparisons for all members can be shown.
                        </p>
                      </div>
                    </div>
                  </Panel>
                </div>
              )}

              {activeTab === "library" && (
                <div className="space-y-6">
                  <SectionHeading
                    eyebrow="Learning resources"
                    title="Shared library"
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
                          Deletion is unavailable until a backend delete route is added.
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
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(material)}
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
                    eyebrow="Learning content"
                    title="Tutorial management"
                    description="Create and organize tutorials for members when tutorial management is connected."
                    action={
                      <button
                        type="button"
                        disabled
                        title="Tutorial creation is unavailable until a backend endpoint is added"
                        className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white opacity-50"
                      >
                        <Plus className="h-4 w-4" />
                        Create tutorial
                      </button>
                    }
                  />
                  <Panel>
                    <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#eaeaea] bg-[#fafafa] p-4">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#525252]" />
                      <div>
                        <p className="text-xs font-semibold text-[#0a0a0a]">
                          Tutorial management needs backend support
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#404040]">
                          The current app has no tutorial list or create API.
                          Creating tutorials is disabled so the UI won&apos;t
                          imply that content was saved when it wasn&apos;t.
                        </p>
                      </div>
                    </div>
                    <EmptyState
                      icon={GraduationCap}
                      title="No tutorial data is available"
                      description="Connect tutorial endpoints to manage lesson titles, descriptions, links, and publishing status here."
                    />
                  </Panel>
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
                  onClick={() => setConfirmDpf(false)}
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
          ) : (
            <DpfSubmissionForm
              onSubmit={handleDpfReview}
              submitting={dpfSubmitting}
              error={dpfError}
              form={dpfForm}
              setForm={setDpfForm}
            />
          )}
        </ConfirmDialog>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete library resource?"
          onClose={() => setDeleteTarget(null)}
          footer={
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-semibold text-[#404040] hover:bg-[#fafafa]"
            >
              Close
            </button>
          }
        >
          <div className="rounded-xl border border-[#eaeaea] bg-[#fafafa] p-4">
            <p className="text-sm font-semibold text-[#0a0a0a]">
              Permanent deletion isn&apos;t available yet.
            </p>
            <p className="mt-2 text-xs leading-5 text-[#262626]">
              <span className="font-semibold">{deleteTarget.originalName}</span>{" "}
              has not been changed. A backend delete endpoint is required to
              safely remove the file and its stored record.
            </p>
          </div>
        </ConfirmDialog>
      )}
    </div>
  );
}
