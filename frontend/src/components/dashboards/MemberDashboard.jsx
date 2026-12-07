import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router";
import {
  dpfRegistration,
  fetchTutorials,
  fetchTodayDpfStatus,
  fetchUserData,
  signOut,
} from "../../services/api.services.js";
import DocumentUpload from "./DocumentUpload.jsx";
import FetchMaterial from "./fetchMaterial.jsx";
import MemberAnalyticsDashboard from "./MemberAnalyticsDashboard.jsx";
import PulseLoader from "../PulseLoader.jsx";
import {
  Flame,
  BookOpen,
  PenLine,
  RotateCcw,
  PlayCircle,
  Users,
  Target,
  Eye,
  BellRing,
  Smile,
  Meh,
  Frown,
  CheckCircle2,
  Smartphone,
  BatteryLow,
  HelpCircle,
  Clock,
  X,
  Plus,
  Check,
  Sparkles,
  ArrowRight,
  Building2,
  GraduationCap,
  Mail,
  Phone,
  UserRound,
  FolderOpen,
  MoreHorizontal,
  LoaderCircle,
  LogOut,
} from "lucide-react";

const REQUIRED_KEYS = [
  "studyMinutes",
  "topics",
  "methods",
  "techniques",
  "focus",
  "emotion",
  "understanding",
  "challenge",
  "wentWell",
  "whatToImprove",
];

/* ──────────────────────────────────────────────────────────────
   HELPERS
   ────────────────────────────────────────────────────────────── */
const todayFormatted = () =>
  new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

const formatTutorialDate = (value) => {
  if (!value) return "";
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "M";

const isFieldValid = (key, form) => {
  switch (key) {
    case "studyMinutes":
      return form.studyMinutes !== "" && Number(form.studyMinutes) > 0;
    case "topics":
      return form.topics.length > 0;
    case "methods":
      return form.methods.length > 0;
    case "techniques":
      return form.techniques.length > 0;
    case "focus":
    case "emotion":
    case "understanding":
    case "challenge":
      return form[key] !== null;
    case "wentWell":
    case "whatToImprove":
      return form[key].trim().length > 0;
    default:
      return true;
  }
};

/* ──────────────────────────────────────────────────────────────
   PROGRESS RING
   ────────────────────────────────────────────────────────────── */
function ProgressRing({ progress }) {
  const radius = 18;
  const stroke = 3.5;
  const normalizedRadius = radius - stroke * 0.5;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-11 h-11">
      <svg height="44" width="44" className="-rotate-90">
        <circle
          stroke="currentColor"
          className="text-[#e5e5e5]"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx="22"
          cy="22"
        />
        <motion.circle
          stroke="currentColor"
          className="text-[#0a0a0a]"
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          r={normalizedRadius}
          cx="22"
          cy="22"
          style={{ strokeDasharray: circumference }}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-[#0a0a0a]">
        {Math.round(progress)}%
      </span>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   STREAK HEADER
   ────────────────────────────────────────────────────────────── */
function StreakHeader({ name, streak, progress }) {
  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF]/90 backdrop-blur-xl border-b border-[#eaeaea]">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#737373] uppercase tracking-wider">
            {todayFormatted()}
          </p>
          <h1 className="text-xl font-extrabold text-[#0a0a0a] tracking-tight truncate mt-0.5">
            Daily Performance Form · Hey, {name}
          </h1>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fafafa] border border-[#e5e5e5]">
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Flame className="w-4 h-4 text-amber-500" fill="currentColor" />
            </motion.div>
            <span className="text-sm font-bold text-[#0a0a0a]">
              {streak === null
                ? "—"
                : `${streak} ${streak === 1 ? "Day" : "Days"}`}
            </span>
          </div>
          <ProgressRing progress={progress} />
        </div>
      </div>
    </header>
  );
}

/* ──────────────────────────────────────────────────────────────
   CHIP SELECT (single or multi)
   ────────────────────────────────────────────────────────────── */
function ChipSelect({
  label,
  helper,
  options,
  value,
  onChange,
  multi = false,
  required = false,
}) {
  const isSelected = (id) =>
    multi ? Array.isArray(value) && value.includes(id) : value === id;

  const toggle = (id) => {
    if (multi) {
      const next = isSelected(id)
        ? value.filter((v) => v !== id)
        : [...value, id];
      onChange(next);
    } else {
      onChange(id);
    }
  };

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-bold text-[#0a0a0a] tracking-tight">
          {label}
          {required && <span className="text-[#dc2626] ml-1">*</span>}
        </h2>
        {helper && <p className="mt-0.5 text-xs text-[#737373]">{helper}</p>}
      </div>

      <div
        role={multi ? "group" : "radiogroup"}
        aria-label={label}
        className="flex flex-wrap gap-2.5"
      >
        {options.map((opt) => {
          const selected = isSelected(opt.id);
          const Icon = opt.icon;
          return (
            <motion.button
              key={opt.id}
              type="button"
              role={multi ? "checkbox" : "radio"}
              aria-checked={selected}
              whileTap={{ scale: 0.96 }}
              onClick={() => toggle(opt.id)}
              className={`
                inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                border-[1.5px] transition-all duration-200 focus:outline-none
                ${
                  selected
                    ? "bg-[#0a0a0a] text-white border-[#0a0a0a] shadow-sm shadow-[#0a0a0a]/20"
                    : "bg-white text-[#737373] border-[#e5e5e5] hover:border-[#0a0a0a] hover:text-[#0a0a0a]"
                }
              `}
            >
              {Icon && (
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    selected ? "text-white" : "text-[#737373]"
                  }`}
                />
              )}
              {opt.label}
              {selected && <Check className="w-3.5 h-3.5 ml-0.5 opacity-90" />}
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   OPTION CARDS (large selectable cards)
   ────────────────────────────────────────────────────────────── */
function OptionCards({ label, helper, options, value, onChange, colorMap }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-bold text-[#0a0a0a] tracking-tight">
          {label}
          <span className="text-[#dc2626] ml-1">*</span>
        </h2>
        {helper && <p className="mt-0.5 text-xs text-[#737373]">{helper}</p>}
      </div>

      <div
        role="radiogroup"
        aria-label={label}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        {options.map((opt) => {
          const selected = value === opt.id;
          const Icon = opt.icon;
          const accent = colorMap?.[opt.id] || {
            selected: "bg-[#0a0a0a] border-[#0a0a0a] text-white",
            icon: "text-white",
          };

          return (
            <motion.button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onChange(opt.id)}
              className={`
                relative flex flex-col items-center gap-2.5 p-5 rounded-2xl border-[1.5px] text-center
                transition-all duration-200 focus:outline-none
                ${
                  selected
                    ? `${accent.selected} shadow-md`
                    : "bg-white border-[#e5e5e5] text-[#737373] hover:border-[#0a0a0a] hover:text-[#0a0a0a]"
                }
              `}
            >
              <Icon
                className={`w-6 h-6 ${
                  selected ? accent.icon : "text-[#737373]"
                }`}
              />
              <span
                className={`text-sm font-bold leading-tight ${selected ? "text-white" : "text-[#0a0a0a]"}`}
              >
                {opt.label}
              </span>
              {selected && (
                <div className="absolute top-3 right-3">
                  <Check className="w-4 h-4 text-white opacity-90" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   TAG INPUT
   ────────────────────────────────────────────────────────────── */
function TagInput({ label, helper, tags, onChange }) {
  const [input, setInput] = useState("");

  const addTag = () => {
    const trimmed = input.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInput("");
  };

  const removeTag = (tag) => {
    onChange(tags.filter((t) => t !== tag));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-bold text-[#0a0a0a] tracking-tight">
          {label}
          <span className="text-[#dc2626] ml-1">*</span>
        </h2>
        {helper && <p className="mt-0.5 text-xs text-[#737373]">{helper}</p>}
      </div>

      <div className="flex flex-wrap gap-2 min-h-[2.5rem]">
        <AnimatePresence mode="popLayout">
          {tags.map((tag) => (
            <motion.span
              key={tag}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="inline-flex items-center gap-1.5 pl-3.5 pr-2 py-1.5 rounded-xl bg-[#fafafa] text-[#0a0a0a] text-sm font-medium border-[1.5px] border-[#e5e5e5]"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Remove ${tag}`}
                className="p-0.5 rounded-md hover:bg-[#e5e5e5] transition text-[#737373] hover:text-[#0a0a0a]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <div className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a topic and press Enter"
          className="w-full rounded-xl border-[1.5px] border-[#e5e5e5] bg-white pl-4 pr-11 py-3 text-sm text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[#0a0a0a] focus:ring-4 focus:ring-[#0a0a0a]/5 transition"
        />
        <button
          type="button"
          onClick={addTag}
          disabled={!input.trim()}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#0a0a0a] disabled:opacity-40 disabled:bg-[#737373] transition"
          aria-label="Add topic"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   SUCCESS VIEW
   ────────────────────────────────────────────────────────────── */
function SuccessView({ streak, onReset }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-12 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
        className="w-20 h-20 rounded-2xl bg-[#0a0a0a] text-white flex items-center justify-center mb-6 shadow-xl shadow-[#0a0a0a]/20"
      >
        <CheckCircle2 className="w-10 h-10 text-white" />
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="text-2xl sm:text-3xl font-extrabold text-[#0a0a0a] tracking-tight"
      >
        DPF Submitted Successfully
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="mt-2 text-[#737373] text-sm sm:text-base max-w-sm"
      >
        Your Daily Performance Form for today has been recorded. Please return
        tomorrow to complete your next entry.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.55 }}
        className="mt-8 flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fafafa] border border-[#e5e5e5]"
      >
        <Flame className="w-5 h-5 text-amber-500" fill="currentColor" />
        <span className="text-sm font-bold text-[#0a0a0a]">
          {streak} {streak === 1 ? "Day" : "Days"} Streak Active
        </span>
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        type="button"
        onClick={onReset}
        className="mt-10 inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#0a0a0a] text-white shadow-lg shadow-[#0a0a0a]/20 hover:bg-[#1f1f1f] transition"
      >
        Go to dashboard
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}

function AlreadyLoggedTodayView() {
  return (
    <div
      role="status"
      className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-12 text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5">
        <CheckCircle2 className="w-9 h-9" />
      </div>
      <h2 className="text-xl sm:text-2xl font-bold text-[#0a0a0a] tracking-tight">
        Today&apos;s DPF Has Been Submitted
      </h2>
      <p className="mt-2 text-[#737373] text-sm sm:text-base max-w-md">
        Your Daily Performance Form for today has already been submitted.
        Please return tomorrow to complete your next entry.
      </p>
    </div>
  );
}

function MemberProfileSection({ userData, initials }) {
  const upperRole = userData?.role?.charAt(0).toUpperCase() + userData?.role?.slice(1) || "Member";
  const details = [
    {
      label: "Full name",
      value: userData?.fullname,
      icon: <UserRound className="h-5 w-5" />,
    },
    {
      label: "Email address",
      value: userData?.email,
      icon: <Mail className="h-5 w-5" />,
    },
    {
      label: "Department",
      value: userData?.department,
      icon: <Building2 className="h-5 w-5" />,
    },
    {
      label: "Academic level",
      value: userData?.level,
      icon: <GraduationCap className="h-5 w-5" />,
    },
    {
      label: "Phone number",
      value: userData?.phoneNumber,
      icon: <Phone className="h-5 w-5" />,
    },
    {
      label: "Role",
      value: userData?.role || "Member",
      icon: <Users className="h-5 w-5" />,
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-5xl space-y-6"
    >
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0a0a0a] via-[#171717] to-[#343434] p-6 text-white shadow-xl shadow-black/10 sm:p-9">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -right-2 -top-14 h-52 w-52 rounded-full border border-white/10"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          {/* <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl border border-white/15 bg-white/10 text-2xl font-bold tracking-wide shadow-inner">
             {initials} 
          </div> */}
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
              <UserRound className="h-4 w-4" />
              Member profile
            </p>
            <h2 className="mt-1 break-words text-xl font-extrabold tracking-tight sm:text-3xl">
              {userData?.fullname || "Member"}
            </h2>
            <p className="mt-1.5 text-sm text-white/70">
              {userData?.role?.charAt(0).toUpperCase() + userData?.role?.slice(1) || "Member"} · Locked In Circle
            </p>
          </div>
        </div>
        <p className="relative mt-7 max-w-xl text-sm leading-6 text-white/65">
          Your personal and academic details, all together in one place.
        </p>
      </div>

      <section className="rounded-[2rem] border border-[#eaeaea] bg-white p-5 shadow-xs sm:p-8">
        <div className="mb-6">
          {/* <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#737373]">
            Account information
          </p> */}
          <h3 className="mt-1 text-lg font-bold tracking-tight text-[#0a0a0a]">
            Personal & academic details
          </h3>
          <p className="mt-1 text-sm text-[#737373]">
            Information currently associated with your member account.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="group flex min-h-20 min-w-0 items-center gap-4 rounded-2xl border border-[#f0f0f0] bg-[#fafafa] p-4 transition-colors hover:border-[#d4d4d4] hover:bg-white"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#404040] shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3">
                {detail.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#737373]">
                  {detail.label}
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-[#0a0a0a]">
                  {detail.value || "Not provided"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </motion.section>
  );
}

/* ---------- Inline SVG Icons ---------- */
const DashboardIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </svg>
);

const DpfIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

const AnalyticsIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 3v18h18" />
    <path d="m19 9-5 5-4-4-3 3" />
  </svg>
);

const MembersIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const BellIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

const UploadIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const TrendingUpIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export default function MemberDashboard() {
  const navigate = useNavigate();
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("overview");
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [userDataError, setUserDataError] = useState("");
  const [tutorials, setTutorials] = useState([]);
  const [tutorialLoading, setTutorialLoading] = useState(true);
  const [tutorialError, setTutorialError] = useState("");
  const [tutorialReloadKey, setTutorialReloadKey] = useState(0);
  const isSidebarExpanded = sidebarHovered;

  useEffect(() => {
    let isMounted = true;

    const loadUserData = async () => {
      try {
        const response = await fetchUserData();
        if (!response?.userData) {
          throw new Error("User details were not returned by the server.");
        }
        if (isMounted) setUserData(response.userData);
      } catch (error) {
        if (isMounted) {
          setUserDataError(
            error?.response?.data?.message ||
              error?.message ||
              "Unable to load your profile.",
          );
        }
      } finally {
        if (isMounted) setIsLoadingUser(false);
      }
    };

    loadUserData();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetchTutorials()
      .then((result) => {
        if (!Array.isArray(result)) {
          throw new Error("The tutorials response was not a list.");
        }
        if (isMounted) setTutorials(result);
      })
      .catch((error) => {
        if (isMounted) {
          setTutorialError(
            error?.response?.data?.message ||
              error?.message ||
              "Unable to load tutorials.",
          );
        }
      })
      .finally(() => {
        if (isMounted) setTutorialLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [tutorialReloadKey]);

  const displayName =
    userData?.fullname || (isLoadingUser ? "Loading profile..." : "Member");
  const initials = getInitials(userData?.fullname);

  // DPF Form Local State
  const [dpfTask, setDpfTask] = useState("");
  const [dpfScore, setDpfScore] = useState("10");
  const [dpfNotes, setDpfNotes] = useState("");
  const [dpfSubmitted, setDpfSubmitted] = useState(false);

  const navItems = [
    { id: "overview", label: "Overview", icon: <DashboardIcon /> },
    { id: "dpf", label: "DPF", fullName: "Daily Performance Form", icon: <DpfIcon />, },
    { id: "materials", label: "Library", icon: <FolderOpen /> },
    { id: "analytics", label: "Analytics", icon: <AnalyticsIcon /> },
    { id: "upload materials", label: "Upload to Library", icon: <UploadIcon /> },
    { id: "tutorial", label: "Tutorial", icon: <BookOpen /> },
    { id: "notifications", label: "Notifications", icon: <BellIcon /> },
    { id: "profile", label: "Profile", icon: <UserRound /> },
  ];

  const primaryNavItems = navItems.filter((item) =>
    ["overview", "dpf", "materials", "analytics"].includes(item.id),
  );
  const moreNavItems = navItems.filter(
    (item) => !["overview", "dpf", "materials", "analytics"].includes(item.id),
  );
  const handleNavSelection = (id) => {
    if (id === "dpf" && activeNav !== "dpf") {
      setIsCheckingDpfStatus(true);
      setSubmissionError("");
    }
    setActiveNav(id);
    setMobileMoreOpen(false);
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSignOutError("");
    try {
      await signOut();
      setSignOutConfirmOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      setSignOutError(
        error?.response?.data?.message || "Unable to sign out. Please retry.",
      );
      setIsSigningOut(false);
    }
  };

  const requestSignOutConfirmation = () => {
    setSignOutError("");
    setSignOutConfirmOpen(true);
  };

  const handleDpfSubmit = (e) => {
    e.preventDefault();
    if (!dpfTask.trim()) return;
    setDpfSubmitted(true);
    setTimeout(() => {
      setDpfSubmitted(false);
      setDpfTask("");
      setDpfNotes("");
    }, 3000);
  };

  const [form, setForm] = useState({
    studyMinutes: "",
    topics: [],
    methods: [],
    techniques: [],
    focus: null,
    emotion: null,
    understanding: null,
    challenge: null,
    tomorrowPlan: "",
    wentWell: "",
    whatToImprove: "",
  });

  const [streak, setStreak] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState({});
  const [missingField, setMissingField] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [alreadyLoggedToday, setAlreadyLoggedToday] = useState(false);
  const [isCheckingDpfStatus, setIsCheckingDpfStatus] = useState(true);
  const [dpfStatusError, setDpfStatusError] = useState("");

  useEffect(() => {
    if (activeNav !== "dpf" && activeNav !== "overview") return;

    let isMounted = true;

    const checkDpfStatus = async () => {
      setIsCheckingDpfStatus(true);
      setDpfStatusError("");

      try {
        const status = await fetchTodayDpfStatus();
        if (isMounted) {
          setAlreadyLoggedToday(Boolean(status?.logged));
          setStreak(Number.isInteger(status?.streak) ? status.streak : 0);
        }
      } catch (error) {
        if (isMounted) {
          setDpfStatusError(
            error?.response?.data?.message ||
              "Unable to check today's DPF submission status.",
          );
        }
      } finally {
        if (isMounted) setIsCheckingDpfStatus(false);
      }
    };

    checkDpfStatus();
    return () => {
      isMounted = false;
    };
  }, [activeNav]);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setTouched((prev) => ({ ...prev, [key]: true }));
    setMissingField((current) => (current === key ? null : current));
    setSubmissionError("");
  };

  const progress = useMemo(() => {
    const validCount = REQUIRED_KEYS.filter((k) =>
      isFieldValid(k, form),
    ).length;
    return (validCount / REQUIRED_KEYS.length) * 100;
  }, [form]);

  const isValid = progress === 100;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || alreadyLoggedToday || submitted) return;

    if (!isValid) {
      const firstMissing = REQUIRED_KEYS.find(
        (key) => !isFieldValid(key, form),
      );
      setMissingField(firstMissing);
      if (firstMissing) {
        window.requestAnimationFrame(() => {
          const field = document.getElementById(`dpf-${firstMissing}`);
          field?.scrollIntoView({ behavior: "smooth", block: "center" });
          field?.querySelector("input, textarea, button")?.focus();
        });
      }
      return;
    }

    const payload = {
      entryDate: new Date().toISOString().slice(0, 10),
      studyMinutes: Number(form.studyMinutes),
      coursesStudied: form.topics,
      studyMethods: form.methods,
      studyTechniques: form.techniques,
      focusLevel: form.focus,
      emotionalState: form.emotion,
      understanding: form.understanding,
      challengeFaced: form.challenge,
      whatWentWell: form.wentWell.trim(),
      whatToImprove: form.whatToImprove.trim(),
      nextDayPlan: form.tomorrowPlan.trim() || null,
    };

    setIsSubmitting(true);
    setSubmissionError("");

    try {
      await dpfRegistration(payload);
      setStreak((currentStreak) => (currentStreak ?? 0) + 1);
      setAlreadyLoggedToday(true);
      setSubmitted(true);
    } catch (error) {
      console.error("DPF submission failed:", error);
      if (error?.response?.status === 409) {
        setAlreadyLoggedToday(true);
        setSubmissionError("");
        return;
      }
      const message = error?.response?.data?.message;
      setSubmissionError(
        typeof message === "string"
          ? message
          : "Could not submit the form. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({
      studyMinutes: "",
      topics: [],
      methods: [],
      techniques: [],
      focus: null,
      emotion: null,
      understanding: null,
      challenge: null,
      tomorrowPlan: "",
      wentWell: "",
      whatToImprove: "",
    });
    setTouched({});
    setMissingField(null);
    setSubmissionError("");
    setSubmitted(false);
    setActiveNav("overview");
    setMobileMoreOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const minuteChips = [
    { minutes: 30, label: "30min" },
    { minutes: 45, label: "45min" },
    { minutes: 60, label: "1hr" },
    { minutes: 120, label: "2hr" },
    { minutes: 180, label: "3hr" },
    { minutes: 240, label: "4hr" },
    { minutes: 300, label: "5hr" },
    { minutes: 360, label: "6hr" },
    { minutes: 420, label: "7hr" },
    { minutes: 480, label: "8hr" },
  ];

  const methodOptions = [
    { id: "Reading", label: "Reading", icon: BookOpen },
    { id: "Note Taking", label: "Note Taking", icon: PenLine },
    { id: "Revision", label: "Revision", icon: RotateCcw },
    { id: "Practice", label: "Practice", icon: PlayCircle },
    { id: "Watching Videos", label: "Watching Videos", icon: PlayCircle },
    { id: "Group Study", label: "Group Study", icon: Users },
    { id: "Teaching Others", label: "Teaching Others", icon: Users },
  ];

  const techniqueOptions = [
    { id: "Pomodoro", label: "Pomodoro" },
    { id: "Active Recall", label: "Active Recall" },
    { id: "Spaced Repetition", label: "Spaced Repetition" },
    { id: "Feynman Technique", label: "Feynman Technique" },
    { id: "Mind Mapping", label: "Mind Mapping" },
    { id: "SQ3R Method", label: "SQ3R Method" },
    { id: "Cornell Note-Taking System", label: "Cornell Note-Taking System" },
    { id: "Self-Explanation", label: "Self-Explanation" },
  ];

  const focusOptions = [
    { id: "Very focused", label: "Very focused", icon: Target },
    { id: "Somewhat focused", label: "Somewhat focused", icon: Eye },
    { id: "Distracted", label: "Distracted", icon: BellRing },
  ];

  const emotionOptions = [
    { id: "Motivated", label: "Motivated", icon: Smile },
    { id: "Neutral", label: "Neutral", icon: Meh },
    { id: "Frustrated", label: "Frustrated", icon: Frown },
    { id: "Anxious", label: "Anxious", icon: Meh },
    { id: "Excited", label: "Excited", icon: Smile },
    { id: "Bored", label: "Bored", icon: Meh },
  ];

  const emotionColors = {
    Motivated: {
      selected: "bg-[#0a0a0a] border-[#0a0a0a] text-white",
      icon: "text-white",
    },
    Neutral: {
      selected: "bg-[#0a0a0a] border-[#0a0a0a] text-white",
      icon: "text-white",
    },
    Frustrated: {
      selected: "bg-[#0a0a0a] border-[#0a0a0a] text-white",
      icon: "text-white",
    },
    Anxious: {
      selected: "bg-[#0a0a0a] border-[#0a0a0a] text-white",
      icon: "text-white",
    },
    Excited: {
      selected: "bg-[#0a0a0a] border-[#0a0a0a] text-white",
      icon: "text-white",
    },
    Bored: {
      selected: "bg-[#0a0a0a] border-[#0a0a0a] text-white",
      icon: "text-white",
    },
  };

  const understandingOptions = [
    { id: "Very clear", label: "Very clear", icon: CheckCircle2 },
    { id: "Somewhat clear", label: "Somewhat clear", icon: HelpCircle },
    { id: "Confused", label: "Confused", icon: Frown },
    { id: "Lost", label: "Lost", icon: Frown },
  ];

  const challengeOptions = [
    { id: "Time Management", label: "Time Management", icon: Clock },
    { id: "Distractions", label: "Distractions", icon: Smartphone },
    { id: "Lack of Motivation", label: "Lack of Motivation", icon: BatteryLow },
    {
      id: "Difficulty Understanding Material",
      label: "Difficulty Understanding Material",
      icon: HelpCircle,
    },
    { id: "Procrastination", label: "Procrastination", icon: Clock },
    { id: "Burnout", label: "Burnout", icon: BatteryLow },
    { id: "Nothing", label: "None", icon: CheckCircle2 },
    {
      id: "unavailability of material",
      label: "Unavailability of material",
      icon: HelpCircle,
    },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
  };

  if (isLoadingUser) {
    return (
      <PulseLoader
        message="Loading your dashboard..."
        subtext="Fetching your profile details"
        showSteps={false}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#FFFFFF] text-[#050315] flex flex-col md:flex-row font-sans antialiased selection:bg-[#0a0a0a] selection:text-white">
      {/* ---------- Mobile Header ---------- */}
      <header className="md:hidden flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#eaeaea] sticky top-0 z-30">
        <div className="min-w-0">
          <div>
            <p className="text-[#0a0a0a] font-bold text-sm tracking-tight">
              Locked In Circle
            </p>
            <p className="text-[10px] text-[#737373] font-semibold uppercase tracking-wider">
              Members Portal
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleNavSelection("profile")}
          aria-label="Open profile"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0a0a0a] text-xs font-bold text-white shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a]"
        >
          {initials}
        </button>
      </header>

      {/* ---------- Sidebar Drawer / Navigation ---------- */}
      <aside
        onMouseEnter={() => setSidebarHovered(true)}
        onMouseLeave={() => setSidebarHovered(false)}
        className={`hidden md:sticky md:top-0 md:flex md:h-screen shrink-0 ${
          isSidebarExpanded ? "w-[260px]" : "w-[76px]"
        } bg-white border-r border-[#eaeaea] flex-col justify-between transition-[width] duration-300 ease-in-out`}
      >
        <div>
          {/* Brand Logo Header */}
          <div
            className={`flex items-center ${
              isSidebarExpanded
                ? "justify-between p-6"
                : "justify-center px-2 py-6 md:px-0"
            }`}
          >
            <div className={isSidebarExpanded ? "min-w-0" : "hidden"}>
              <h2 className="text-[#0a0a0a] font-extrabold text-lg tracking-tight">
                Locked In Circle
              </h2>
              <p className="text-[#737373] text-[10px] font-semibold uppercase tracking-[0.2em] mt-0.5">
                Members Portal
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav
            className={`space-y-1.5 ${
              isSidebarExpanded ? "p-4" : "px-2 py-4"
            }`}
          >
            {navItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavSelection(item.id)}
                  aria-label={item.label}
                  title={!isSidebarExpanded ? item.label : undefined}
                  className={`w-full flex items-center ${
                    isSidebarExpanded
                      ? "justify-between px-3.5"
                      : "justify-center px-0"
                  } py-3 rounded-xl text-[14px] font-semibold transition-all duration-150 relative group ${
                    isActive
                      ? "bg-[#0a0a0a] text-white shadow-md shadow-[#0a0a0a]/20"
                      : "text-[#737373] hover:text-[#0a0a0a] hover:bg-[#fafafa]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex transition-transform duration-200 ease-out group-hover:scale-110 group-active:scale-95 ${
                        item.id === "settings"
                          ? "group-hover:rotate-12"
                          : "group-hover:-translate-y-0.5"
                      } ${
                        isActive
                          ? "text-white"
                          : "text-[#737373] group-hover:text-[#0a0a0a]"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span
                      className={
                        isSidebarExpanded
                          ? "whitespace-nowrap"
                          : "sr-only"
                      }
                    >
                      {item.label}
                    </span>
                  </div>

                  {/* DPF Full Meaning Hover Indicator */}
                  {item.id === "dpf" && (
                    <span className="hidden">
                      {/* Daily Performance Form */}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div
          className={`border-t border-[#f0f0f0] ${
            isSidebarExpanded
              ? "m-3 rounded-2xl bg-[#fafafa] p-4"
              : "m-2 flex flex-col items-center p-2"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0a0a0a] text-white font-bold text-xs grid place-items-center shrink-0 shadow-sm">
              {isSidebarExpanded ? initials : <UserRound className="h-4 w-4" />}
            </div>
            <div
              className={`overflow-hidden ${
                isSidebarExpanded ? "md:block" : "md:hidden"
              }`}
            >
              <p className="text-xs font-bold text-[#0a0a0a] truncate">
                {displayName}
              </p>
              {/* <p className="text-[11px] text-[#737373] truncate">
                {userData?.role || "Member"}
              </p>
              {userData?.email && (
                <p className="text-[10px] text-[#737373] truncate">
                  {userData.email}
                </p> */}
              {/* )} */}
            </div>
          </div>
          <button
            type="button"
            onClick={requestSignOutConfirmation}
            disabled={isSigningOut}
            title={isSidebarExpanded ? undefined : "Sign out"}
            aria-label="Sign out"
            className={`mt-3 inline-flex items-center gap-2 rounded-xl text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              isSidebarExpanded
                ? "w-full justify-start px-3 py-2.5 text-[#525252] hover:bg-white hover:text-rose-600"
                : "mx-auto justify-center p-2 text-[#737373] hover:bg-white hover:text-rose-600"
            }`}
          >
            {isSigningOut ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            {isSidebarExpanded && (
              <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
            )}
          </button>
          {signOutError && (
            <p
              role="alert"
              className={`mt-2 text-[10px] text-rose-600 ${
                isSidebarExpanded ? "" : "md:hidden"
              }`}
            >
              {signOutError}
            </p>
          )}
        </div>
      </aside>

      {/* ---------- Mobile Bottom Navigation ---------- */}
      <AnimatePresence>
        {mobileMoreOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] md:hidden"
          >
            <button
              type="button"
              onClick={() => setMobileMoreOpen(false)}
              aria-label="Close more menu"
              className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
            />
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-more-title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] rounded-3xl border border-[#eaeaea] bg-white p-5 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2
                    id="mobile-more-title"
                    className="text-base font-bold text-[#0a0a0a]"
                  >
                    More
                  </h2>
                  <p className="mt-0.5 text-xs text-[#737373]">
                    More tools and account options
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen(false)}
                  aria-label="Close menu"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[#eaeaea] text-[#737373] transition hover:bg-[#f5f5f5] hover:text-[#0a0a0a]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {moreNavItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavSelection(item.id)}
                    className={`flex min-h-14 items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${
                      activeNav === item.id
                        ? "border-[#0a0a0a] bg-[#f5f5f5] text-[#0a0a0a]"
                        : "border-[#eaeaea] text-[#525252] hover:bg-[#fafafa]"
                    }`}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f5f5f5] text-[#0a0a0a] [&>svg]:h-5 [&>svg]:w-5">
                      {item.icon}
                    </span>
                    <span className="text-xs font-semibold">{item.label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={requestSignOutConfirmation}
                disabled={isSigningOut}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSigningOut ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                {isSigningOut ? "Signing out..." : "Sign out"}
              </button>
              {signOutError && (
                <p role="alert" className="mt-2 text-center text-xs text-rose-600">
                  {signOutError}
                </p>
              )}
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#eaeaea] bg-white/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.06)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-5 gap-1">
          {primaryNavItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelection(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0a0a0a] ${
                  isActive
                    ? "bg-[#f5f5f5] text-[#0a0a0a]"
                    : "text-[#737373] hover:bg-[#fafafa] hover:text-[#0a0a0a]"
                }`}
              >
                <span className="grid h-5 w-5 place-items-center [&>svg]:h-5 [&>svg]:w-5">
                  {item.icon}
                </span>
                <span className="max-w-full truncate text-[10px] font-semibold leading-4">
                  {item.label}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMoreOpen((open) => !open)}
            aria-expanded={mobileMoreOpen}
            aria-haspopup="dialog"
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0a0a0a] ${
              mobileMoreOpen || moreNavItems.some((item) => item.id === activeNav)
                ? "bg-[#f5f5f5] text-[#0a0a0a]"
                : "text-[#737373] hover:bg-[#fafafa] hover:text-[#0a0a0a]"
            }`}
          >
            <MoreHorizontal className="h-5 w-5" />
            <span className="text-[10px] font-semibold leading-4">More</span>
          </button>
        </div>
      </nav>

      {/* ---------- Main Content Area (Full Screen Flow) ---------- */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen bg-[#FAFAFA]">
        {/* Desktop Sticky Header */}
        <header className="hidden md:flex items-center justify-between px-8 py-5 bg-white border-b border-[#eaeaea] sticky top-0 z-20 shadow-xs">
          <div>
            <h1 className="text-lg font-bold text-[#0a0a0a] tracking-tight capitalize">
              {activeNav === "dpf"
                ? "Daily Performance Form (DPF)"
                : activeNav === "profile"
                  ? "Member Profile"
                  : activeNav === "overview"
                    ? "Member Overview"
                    : `${activeNav} Dashboard`}
            </h1>
            <p className="text-xs text-[#737373] mt-0.5">
              Hello, {displayName}.
            </p>
            {userData && (
              <p className="text-[11px] text-[#737373] mt-1">
                {[
                  // userData.role,
                  // userData.department,
                  // userData.level,
                  // userData.email,
                  // userData.phoneNumber,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveNav("notifications")}
              aria-label="View notifications"
              className="p-2.5 rounded-xl border border-[#e5e5e5] text-[#737373] hover:text-[#0a0a0a] hover:bg-[#fafafa] transition-colors relative"
            >
              <BellIcon />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#0a0a0a]" />
            </button>
            <div className="px-3.5 py-2 rounded-xl bg-[#f5f5f5] text-xs font-semibold text-[#0a0a0a] border border-[#e8e8e8]">
              Term: 2026/2027 Session
            </div>
          </div>
        </header>

        {/* Dynamic Full Screen Content Container */}
        <div className="flex-1 space-y-6 p-4 pb-28 sm:p-8 sm:pb-28 md:pb-8">
          {userDataError && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              Unable to load your profile: {userDataError}
            </p>
          )}
          {activeNav === "dpf" ? (
            /* ==================== DPF VIEW ==================== */
            <div className="min-h-screen bg-[#FAFAFA] text-[#050315] font-sans antialiased flex flex-col">
              <StreakHeader
                name={displayName}
                streak={streak}
                progress={progress}
              />

              <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-8 pb-32">
                {isCheckingDpfStatus ? (
                  <p
                    role="status"
                    className="min-h-[60vh] flex items-center justify-center text-sm text-[#737373]"
                  >
                    Checking today&apos;s DPF submission status...
                  </p>
                ) : submitted ? (
                  <SuccessView streak={streak} onReset={resetForm} />
                ) : alreadyLoggedToday ? (
                  <AlreadyLoggedTodayView />
                ) : (
                  <>
                    {/* User metadata badge */}
                    <div className="mb-6 flex items-center gap-2.5 text-xs text-[#737373] bg-white px-4 py-3 rounded-2xl border border-[#eaeaea]">
                      <span className="font-bold text-[#0a0a0a]">
                        {userData?.department || "Department unavailable"}
                      </span>
                      <span>·</span>
                      <span>{userData?.level || "Level unavailable"}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-[#0a0a0a] font-semibold">
                        <Sparkles className="w-3.5 h-3.5 text-[#0a0a0a]" />
                        Locked In Circle Member
                      </span>
                    </div>

                    <motion.form
                      variants={container}
                      initial="hidden"
                      animate="show"
                      onSubmit={handleSubmit}
                      className="space-y-6"
                    >
                      {/* 1. Study time */}
                      <motion.div
                        variants={item}
                        id="dpf-studyMinutes"
                        className={`rounded-3xl border bg-white p-6 sm:p-8 shadow-xs space-y-4 transition ${
                          missingField === "studyMinutes"
                            ? "border-amber-500 ring-4 ring-amber-300/50"
                            : "border-[#eaeaea]"
                        }`}
                      >
                        <div>
                          <h2 className="text-sm font-bold text-[#0a0a0a] tracking-tight">
                            Study time
                            <span className="text-[#dc2626] ml-1">*</span>
                          </h2>
                          <p className="mt-0.5 text-xs text-[#737373]">
                            Total focused minutes logged today
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {minuteChips.map(({ minutes, label }) => (
                            <button
                              key={minutes}
                              type="button"
                              onClick={() =>
                                update("studyMinutes", String(minutes))
                              }
                              className={`
                        px-3.5 py-2 rounded-xl text-xs font-semibold border-[1.5px] transition
                        ${
                          Number(form.studyMinutes) === minutes
                            ? "bg-[#0a0a0a] text-white border-[#0a0a0a]"
                            : "bg-[#fafafa] text-[#737373] border-[#e5e5e5] hover:border-[#0a0a0a] hover:text-[#0a0a0a]"
                        }
                      `}
                            >
                              {label}
                            </button>
                          ))}
                        </div>

                        {touched.studyMinutes &&
                          !isFieldValid("studyMinutes", form) && (
                            <p className="text-xs font-medium text-[#dc2626]">
                              Enter a positive number of minutes
                            </p>
                          )}
                      </motion.div>

                      {/* 3. Topics */}
                      <motion.div
                        variants={item}
                        id="dpf-topics"
                        className={`rounded-3xl border bg-white p-6 sm:p-8 shadow-xs transition ${
                          missingField === "topics"
                            ? "border-amber-500 ring-4 ring-amber-300/50"
                            : "border-[#eaeaea]"
                        }`}
                      >
                        <TagInput
                          label="Courses / topics studied"
                          helper="Press Enter to add each topic tag"
                          tags={form.topics}
                          onChange={(v) => update("topics", v)}
                        />
                        {touched.topics && !isFieldValid("topics", form) && (
                          <p className="mt-2 text-xs font-medium text-[#dc2626]">
                            Add at least one topic
                          </p>
                        )}
                      </motion.div>

                      {/* 4. Methods */}
                      <motion.div
                        variants={item}
                        id="dpf-methods"
                        className={`rounded-3xl border bg-white p-6 sm:p-8 shadow-xs transition ${
                          missingField === "methods"
                            ? "border-amber-500 ring-4 ring-amber-300/50"
                            : "border-[#eaeaea]"
                        }`}
                      >
                        <ChipSelect
                          label="Study methods"
                          helper="Select all methods used today"
                          options={methodOptions}
                          value={form.methods}
                          onChange={(v) => update("methods", v)}
                          multi
                          required
                        />
                        {touched.methods && !isFieldValid("methods", form) && (
                          <p className="mt-2 text-xs font-medium text-[#dc2626]">
                            Select at least one method
                          </p>
                        )}
                      </motion.div>

                      {/* 5. Techniques */}
                      <motion.div
                        variants={item}
                        id="dpf-techniques"
                        className={`rounded-3xl border bg-white p-6 sm:p-8 shadow-xs transition ${
                          missingField === "techniques"
                            ? "border-amber-500 ring-4 ring-amber-300/50"
                            : "border-[#eaeaea]"
                        }`}
                      >
                        <ChipSelect
                          label="Study techniques"
                          helper="Select all techniques used today"
                          options={techniqueOptions}
                          value={form.techniques}
                          onChange={(v) => update("techniques", v)}
                          multi
                          required
                        />
                        {touched.techniques &&
                          !isFieldValid("techniques", form) && (
                            <p className="mt-2 text-xs font-medium text-[#dc2626]">
                              Select at least one technique
                            </p>
                          )}
                      </motion.div>

                      {/* 6. Focus */}
                      <motion.div
                        variants={item}
                        id="dpf-focus"
                        className={`rounded-3xl border bg-white p-6 sm:p-8 shadow-xs transition ${
                          missingField === "focus"
                            ? "border-amber-500 ring-4 ring-amber-300/50"
                            : "border-[#eaeaea]"
                        }`}
                      >
                        <OptionCards
                          label="Focus level"
                          options={focusOptions}
                          value={form.focus}
                          onChange={(v) => update("focus", v)}
                        />
                      </motion.div>

                      {/* 6. Emotional state */}
                      <motion.div
                        variants={item}
                        id="dpf-emotion"
                        className={`rounded-3xl border bg-white p-6 sm:p-8 shadow-xs transition ${
                          missingField === "emotion"
                            ? "border-amber-500 ring-4 ring-amber-300/50"
                            : "border-[#eaeaea]"
                        }`}
                      >
                        <OptionCards
                          label="Emotional state"
                          options={emotionOptions}
                          value={form.emotion}
                          onChange={(v) => update("emotion", v)}
                          colorMap={emotionColors}
                        />
                      </motion.div>

                      {/* 7. Understanding */}
                      <motion.div
                        variants={item}
                        id="dpf-understanding"
                        className={`rounded-3xl border bg-white p-6 sm:p-8 shadow-xs transition ${
                          missingField === "understanding"
                            ? "border-amber-500 ring-4 ring-amber-300/50"
                            : "border-[#eaeaea]"
                        }`}
                      >
                        <OptionCards
                          label="Understanding"
                          options={understandingOptions}
                          value={form.understanding}
                          onChange={(v) => update("understanding", v)}
                        />
                      </motion.div>

                      {/* 8. Biggest challenge */}
                      <motion.div
                        variants={item}
                        id="dpf-challenge"
                        className={`rounded-3xl border bg-white p-6 sm:p-8 shadow-xs transition ${
                          missingField === "challenge"
                            ? "border-amber-500 ring-4 ring-amber-300/50"
                            : "border-[#eaeaea]"
                        }`}
                      >
                        <ChipSelect
                          label="Biggest challenge faced"
                          options={challengeOptions}
                          value={form.challenge}
                          onChange={(v) => update("challenge", v)}
                          required
                        />
                      </motion.div>

                      {/* 9. Reflections & Tomorrow's Plan */}
                      <motion.div
                        variants={item}
                        className="rounded-3xl border border-[#eaeaea] bg-white p-6 sm:p-8 shadow-xs space-y-6"
                      >
                        <div
                          id="dpf-wentWell"
                          className={`rounded-xl transition ${
                            missingField === "wentWell"
                              ? "ring-4 ring-amber-300/50 p-2"
                              : ""
                          }`}
                        >
                          <h2 className="text-sm font-bold text-[#0a0a0a] tracking-tight mb-1">
                            What went well today?
                          </h2>
                          <textarea
                            value={form.wentWell}
                            onChange={(e) => update("wentWell", e.target.value)}
                            rows={3}
                            placeholder="Highlight your small wins or breakthroughs..."
                            className="w-full rounded-xl border-[1.5px] border-[#e5e5e5] bg-white p-4 text-sm text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[#0a0a0a] focus:ring-4 focus:ring-[#0a0a0a]/5 resize-none transition"
                          />
                        </div>

                        <div
                          id="dpf-whatToImprove"
                          className={`rounded-xl transition ${
                            missingField === "whatToImprove"
                              ? "ring-4 ring-amber-300/50 p-2"
                              : ""
                          }`}
                        >
                          <h2 className="text-sm font-bold text-[#0a0a0a] tracking-tight mb-1">
                            What to improve tomorrow?
                          </h2>
                          <textarea
                            value={form.whatToImprove}
                            onChange={(e) =>
                              update("whatToImprove", e.target.value)
                            }
                            rows={3}
                            placeholder="Identify key adjustments for tomorrow..."
                            className="w-full rounded-xl border-[1.5px] border-[#e5e5e5] bg-white p-4 text-sm text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[#0a0a0a] focus:ring-4 focus:ring-[#0a0a0a]/5 resize-none transition"
                          />
                        </div>

                        <div>
                          <h2 className="text-sm font-bold text-[#0a0a0a] tracking-tight mb-1">
                            Tomorrow&apos;s study plan{" "}
                            <span className="text-xs font-normal text-[#737373]">
                              (Optional)
                            </span>
                          </h2>
                          <textarea
                            value={form.tomorrowPlan}
                            onChange={(e) =>
                              update("tomorrowPlan", e.target.value)
                            }
                            rows={3}
                            placeholder="Sketch what you intend to cover tomorrow..."
                            className="w-full rounded-xl border-[1.5px] border-[#e5e5e5] bg-white p-4 text-sm text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[#0a0a0a] focus:ring-4 focus:ring-[#0a0a0a]/5 resize-none transition"
                          />
                        </div>
                      </motion.div>

                      {/* Submit CTA Bar */}
                      <motion.div variants={item} className="pt-4">
                        {submissionError && (
                          <p
                            role="alert"
                            className="mb-3 text-center text-sm font-medium text-red-600"
                          >
                            {submissionError}
                          </p>
                        )}
                        <motion.button
                          type="submit"
                          disabled={!isValid || isSubmitting}
                          whileHover={{
                            scale: isValid && !isSubmitting ? 1.01 : 1,
                          }}
                          whileTap={{
                            scale: isValid && !isSubmitting ? 0.98 : 1,
                          }}
                          className={`
                    w-full py-4 rounded-2xl font-semibold text-base flex items-center justify-center gap-2.5 shadow-xl transition-all duration-200
                    ${
                      isValid && !isSubmitting
                        ? "bg-[#0a0a0a] text-white shadow-[#0a0a0a]/25 hover:bg-[#1f1f1f] cursor-pointer"
                        : "bg-[#e5e5e5] text-[#a3a3a3] cursor-not-allowed shadow-none"
                    }
                  `}
                        >
                          <span>
                            {isSubmitting
                              ? "Submitting..."
                              : `Submit Daily Performance Form (${Math.round(progress)}%)`}
                          </span>
                          {!isSubmitting && <ArrowRight className="w-5 h-5" />}
                        </motion.button>
                        {!isValid && (
                          <p className="text-center text-xs font-medium text-[#737373] mt-3">
                            Please complete all required sections above to
                            submit.
                          </p>
                        )}
                      </motion.div>
                    </motion.form>
                  </>
                )}
              </main>
            </div>
          ) : activeNav === "materials" ? (
            <section className="rounded-3xl border border-[#eaeaea] bg-white p-6 shadow-xs sm:p-8">
              <h2 className="mb-4 text-xl font-bold tracking-tight text-[#0a0a0a]">
                Library
              </h2>
              <FetchMaterial />
            </section>
          ) : activeNav === "upload materials" ? (
            <section className="rounded-3xl border border-[#eaeaea] bg-white p-6 shadow-xs sm:p-8">
              <div className="mb-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#737373]">
                  {/* Study resources */}
                </p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-[#0a0a0a]">
                  Upload to Library
                </h2>
                <p className="mt-2 text-sm text-[#737373]">
                  Add a PDF, Word document, or image to your library.
                </p>
              </div>
              <DocumentUpload />
            </section>
          ) : activeNav === "notifications" ? (
            <section
              role="status"
              className="flex min-h-[50vh] flex-col items-center justify-center rounded-3xl border border-[#eaeaea] bg-white px-6 py-12 text-center shadow-xs"
            >
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#f5f5f5] text-[#0a0a0a]">
                <BellRing className="h-8 w-8" />
              </span>
              <h2 className="mt-5 text-xl font-bold tracking-tight text-[#0a0a0a]">
                No Notifications Yet
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#737373]">
                You&apos;re all caught up. New updates and important notices
                will appear here when they&apos;re available.
              </p>
            </section>
          ) : activeNav === "profile" ? (
            <MemberProfileSection userData={userData} initials={initials} />
          ) : activeNav === "tutorial" ? (
            <section className="space-y-5">
              <header>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#737373]">
                  Keep learning
                </p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-[#0a0a0a]">
                  Tutorials
                </h2>
                <p className="mt-1 text-sm text-[#737373]">
                  Browse scheduled tutorials and open their learning links.
                </p>
              </header>

              {tutorialLoading ? (
                <section
                  role="status"
                  className="flex min-h-56 flex-col items-center justify-center rounded-3xl border border-[#eaeaea] bg-white px-6 py-10 text-center shadow-xs"
                >
                  <LoaderCircle className="h-6 w-6 animate-spin text-[#0a0a0a]" />
                  <p className="mt-3 text-sm text-[#737373]">
                    Loading tutorials...
                  </p>
                </section>
              ) : tutorialError ? (
                <section
                  role="alert"
                  className="rounded-3xl border border-red-200 bg-white p-6 text-center shadow-xs"
                >
                  <p className="text-sm text-red-700">{tutorialError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setTutorialError("");
                      setTutorialLoading(true);
                      setTutorialReloadKey((key) => key + 1);
                    }}
                    className="mt-4 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#262626]"
                  >
                    Try again
                  </button>
                </section>
              ) : tutorials.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {tutorials.map((tutorial) => (
                    <article
                      key={tutorial.id}
                      className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-xs"
                    >
                      <div className="flex items-start gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f5f5f5] text-[#0a0a0a]">
                          <BookOpen className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="break-words text-sm font-bold text-[#0a0a0a]">
                            {tutorial.title}
                          </h3>
                          <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-[#737373]">
                            {tutorial.description || "No description provided."}
                          </p>
                          {(tutorial.date || tutorial.time) && (
                            <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#525252]">
                              <Clock className="h-3.5 w-3.5 shrink-0" />
                              {tutorial.date &&
                                formatTutorialDate(tutorial.date)}
                              {tutorial.date && tutorial.time && " · "}
                              {tutorial.time}
                            </p>
                          )}
                          {tutorial.url && (
                            <a
                              href={tutorial.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a0a0a] underline underline-offset-2 hover:text-[#525252]"
                            >
                              Open tutorial
                              <ArrowRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <section
                  role="status"
                  className="flex min-h-56 flex-col items-center justify-center rounded-3xl border border-[#eaeaea] bg-white px-6 py-10 text-center shadow-xs"
                >
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#f5f5f5] text-[#0a0a0a]">
                    <BookOpen className="h-7 w-7" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-[#0a0a0a]">
                    No Upcoming Tutorials
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-[#737373]">
                    There are currently no tutorials scheduled. Please stay
                    tuned for future updates.
                  </p>
                </section>
              )}
            </section>
          ) : activeNav === "analytics" ? (
            <MemberAnalyticsDashboard userData={userData} />
          ) : (
            /* ==================== OVERVIEW / DASHBOARD VIEW ==================== */
            <div className="space-y-6">
              <section className="rounded-3xl border border-[#eaeaea] bg-white p-6 shadow-xs sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#737373]">
                  {todayFormatted()}
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a0a0a]">
                  Welcome back, {displayName.split(" ")[0]}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#737373]">
                  Keep your learning momentum going. Check in on today&apos;s
                  progress, continue your streak, or find a resource to study.
                </p>
                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#525252]">
                  <span>{userData?.department || "Department not set"}</span>
                  <span aria-hidden="true">·</span>
                  <span>{userData?.level || "Level not set"}</span>
                </p>
              </section>

              {dpfStatusError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {dpfStatusError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-[#eaeaea] bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#737373]">
                      Today&apos;s DPF check-in
                    </p>
                    <span className="rounded-xl bg-[#f5f5f5] p-2 text-[#0a0a0a]">
                      {alreadyLoggedToday ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <PenLine className="h-4 w-4" />
                      )}
                    </span>
                  </div>
                  <p className="mt-4 text-xl font-extrabold tracking-tight text-[#0a0a0a]">
                    {isCheckingDpfStatus
                      ? "Checking status..."
                      : dpfStatusError
                        ? "Unavailable"
                      : alreadyLoggedToday
                        ? "Completed"
                        : "Not submitted"}
                  </p>
                  <p className="mt-1 text-xs text-[#737373]">
                    {dpfStatusError
                      ? "Your check-in status could not be loaded."
                      : alreadyLoggedToday
                        ? "You have recorded today's progress."
                        : "A short reflection helps you track your learning."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveNav("dpf")}
                    className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#0a0a0a] hover:underline"
                  >
                    {dpfStatusError
                      ? "Open DPF"
                      : alreadyLoggedToday
                        ? "Review DPF"
                        : "Complete today's DPF"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="rounded-3xl border border-[#eaeaea] bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#737373]">
                      Current study streak
                    </p>
                    <span className="rounded-xl bg-[#f5f5f5] p-2 text-[#0a0a0a]">
                      <Flame className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-4 text-xl font-extrabold tracking-tight text-[#0a0a0a]">
                    {isCheckingDpfStatus
                      ? "Checking..."
                      : dpfStatusError
                        ? "Unavailable"
                      : `${streak ?? 0} ${streak === 1 ? "day" : "days"}`}
                  </p>
                  <p className="mt-1 text-xs text-[#737373]">
                    Log daily to keep building consistency.
                  </p>
                </div>
              </div>

              <section className="rounded-3xl border border-[#eaeaea] bg-white p-6 shadow-xs sm:p-7">
                <div className="mb-5">
                  <h3 className="text-base font-bold tracking-tight text-[#0a0a0a]">
                    Quick actions
                  </h3>
                  <p className="mt-1 text-xs text-[#737373]">
                    Jump back into your study tools.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      label: "Open Library",
                      description: "Browse study materials",
                      icon: <FolderOpen className="h-4 w-4" />,
                      destination: "materials",
                    },
                    {
                      label: "View Analytics",
                      description: "Review your learning trends",
                      icon: <TrendingUpIcon />,
                      destination: "analytics",
                    },
                    {
                      label: "Upload Material",
                      description: "Add a resource to your library",
                      icon: <BookOpen className="h-4 w-4" />,
                      destination: "upload materials",
                    },
                  ].map((action) => (
                    <button
                      key={action.destination}
                      type="button"
                      onClick={() => setActiveNav(action.destination)}
                      className="flex items-start gap-3 rounded-2xl border border-[#eaeaea] bg-[#fafafa] p-4 text-left transition-colors hover:border-[#a3a3a3] hover:bg-white"
                    >
                      <span className="rounded-xl border border-[#e5e5e5] bg-white p-2 text-[#0a0a0a]">
                        {action.icon}
                      </span>
                      <span>
                        <span className="block text-xs font-bold text-[#0a0a0a]">
                          {action.label}
                        </span>
                        <span className="mt-1 block text-[11px] text-[#737373]">
                          {action.description}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </main>
      <AnimatePresence>
        {signOutConfirmOpen && (
          <motion.div
            className="fixed inset-0 z-[80] grid place-items-center bg-black/45 p-4 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !isSigningOut) {
                setSignOutError("");
                setSignOutConfirmOpen(false);
              }
            }}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-labelledby="member-signout-title"
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
            >
              <h2
                id="member-signout-title"
                className="text-lg font-semibold text-[#0a0a0a]"
              >
                Confirm sign out
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#525252]">
                Are you sure you want to sign out of your account?
              </p>
              {signOutError && (
                <p role="alert" className="mt-3 text-xs font-medium text-red-700">
                  {signOutError}
                </p>
              )}
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSignOutError("");
                    setSignOutConfirmOpen(false);
                  }}
                  disabled={isSigningOut}
                  className="rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-semibold text-[#404040] hover:bg-[#fafafa] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSigningOut && (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {isSigningOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
