import { useState, useEffect } from "react";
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
import LeaderboardDashboard from "./LeaderboardDashboard.jsx";
import DailyPerformanceForm from "./DailyPerformanceForm.jsx";
import { EMPTY_DPF_FORM, getDpfProgress } from "../../utils/dpfFormUtils.js";
import PulseLoader from "../PulseLoader.jsx";
import {
  Flame,
  BookOpen,
  PenLine,
  Users,
  BellRing,
  CheckCircle2,
  Clock,
  X,
  ArrowRight,
  Building2,
  GraduationCap,
  Mail,
  Phone,
  UserRound,
  FolderOpen,
  Menu,
  LoaderCircle,
  LogOut,
  Trophy,
} from "lucide-react";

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
        Your Daily Performance Form for today has already been submitted. Please
        return tomorrow to complete your next entry.
      </p>
    </div>
  );
}

function MemberProfileSection({ userData, initials, onSignOut, isSigningOut }) {
  const upperRole =
    userData?.role?.charAt(0).toUpperCase() + userData?.role?.slice(1) ||
    "Member";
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
              {userData?.role?.charAt(0).toUpperCase() +
                userData?.role?.slice(1) || "Member"}{" "}
              · Locked In Circle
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

      <section className="flex flex-col gap-5 rounded-[2rem] border border-rose-100 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex min-w-0 items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-700">
            <LogOut className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#0a0a0a]">
              Sign out of your account
            </h3>
            <p className="mt-1 text-xs leading-5 text-[#737373]">
              End your current session on this device.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          disabled={isSigningOut}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" />
          {isSigningOut ? "Signing out..." : "Sign out"}
        </button>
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
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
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
  const isSidebarExpanded = sidebarHovered || mobileSidebarOpen;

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

  const navItems = [
    { id: "overview", label: "Overview", icon: <DashboardIcon /> },
    {
      id: "dpf",
      label: "DPF",
      fullName: "Daily Performance Form",
      icon: <DpfIcon />,
    },
    { id: "leaderboard", label: "Leaderboard", icon: <Trophy /> },
    { id: "analytics", label: "Analytics", icon: <AnalyticsIcon /> },
    { id: "materials", label: "Library", icon: <FolderOpen /> },
    {
      id: "upload materials",
      label: "Upload to Library",
      icon: <UploadIcon />,
    },
    { id: "tutorial", label: "Tutorial", icon: <BookOpen /> },
    { id: "notifications", label: "Notifications", icon: <BellIcon /> },
    { id: "profile", label: "Profile", icon: <UserRound /> },
  ];

  const handleNavSelection = (id) => {
    if (id === "dpf" && activeNav !== "dpf") {
      setIsCheckingDpfStatus(true);
      setSubmissionError("");
    }
    setActiveNav(id);
    setMobileSidebarOpen(false);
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

  const [form, setForm] = useState(EMPTY_DPF_FORM);

  const [streak, setStreak] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [alreadyLoggedToday, setAlreadyLoggedToday] = useState(false);
  const [isCheckingDpfStatus, setIsCheckingDpfStatus] = useState(true);
  const [dpfStatusError, setDpfStatusError] = useState("");
  const [dpfStatusReloadKey, setDpfStatusReloadKey] = useState(0);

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
  }, [activeNav, dpfStatusReloadKey]);

  const progress = getDpfProgress(form).percentage;
  const isValid = progress === 100;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || alreadyLoggedToday || submitted) return;

    if (!isValid) {
      setSubmissionError("Complete all required sections before submitting.");
      return;
    }

    const payload = {
      studyMinutes: Number(form.studyMinutes),
      coursesStudied: form.coursesStudied,
      studyMethods: form.studyMethods,
      studyTechniques: form.studyTechniques,
      focusLevel: form.focusLevel,
      emotionalState: form.emotionalState,
      understanding: form.understanding,
      challengeFaced: form.challengeFaced,
      whatWentWell: form.whatWentWell.trim(),
      whatToImprove: form.whatToImprove.trim(),
      nextDayPlan: form.nextDayPlan.trim() || null,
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
    setForm(EMPTY_DPF_FORM);
    setSubmissionError("");
    setSubmitted(false);
    setActiveNav("overview");
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#FFFFFF] text-[#050315] flex flex-col md:flex-row font-sans antialiased selection:bg-[#0a0a0a] selection:text-white">
      {/* ---------- Mobile Header ---------- */}
      <header className="md:hidden flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#eaeaea] sticky top-0 z-30">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileSidebarOpen}
            aria-controls="member-sidebar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#eaeaea] text-[#404040] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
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

      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.button
            type="button"
            aria-label="Close navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 z-[60] bg-black/30 backdrop-blur-[2px] md:hidden"
          />
        )}
      </AnimatePresence>

      {/* ---------- Sidebar Navigation ---------- */}
      <aside
        id="member-sidebar"
        onMouseEnter={() => setSidebarHovered(true)}
        onMouseLeave={() => setSidebarHovered(false)}
        className={`fixed inset-y-0 left-0 z-[70] flex h-screen w-[260px] shrink-0 flex-col justify-between overflow-y-auto border-r border-[#eaeaea] bg-white transition-[width,transform] duration-300 ease-in-out ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:sticky md:top-0 md:z-auto md:h-screen md:translate-x-0 ${
          isSidebarExpanded ? "md:w-[260px]" : "md:w-[76px]"
        }`}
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
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#eaeaea] text-[#737373] md:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav
            className={`space-y-1.5 ${isSidebarExpanded ? "p-4" : "px-2 py-4"}`}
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
                        isSidebarExpanded ? "whitespace-nowrap" : "sr-only"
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

      {/* ---------- Main Content Area (Full Screen Flow) ---------- */}
      <main className="flex min-h-screen w-full min-w-0 flex-1 flex-col bg-[#FAFAFA]">
        {/* Desktop Sticky Header */}
        <header className="sticky top-0 z-20 hidden flex-wrap items-center justify-between gap-4 border-b border-[#eaeaea] bg-white px-4 py-5 shadow-xs md:flex lg:px-8">
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-[#0a0a0a] tracking-tight capitalize">
              {activeNav === "dpf"
                ? "Daily Performance Form (DPF)"
                : activeNav === "profile"
                  ? "Member Profile"
                  : activeNav === "overview"
                    ? "Member Overview"
                    : activeNav === "leaderboard"
                      ? "Leaderboard"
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
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveNav("notifications")}
              aria-label="View notifications"
              className="p-2.5 rounded-xl border border-[#e5e5e5] text-[#737373] hover:text-[#0a0a0a] hover:bg-[#fafafa] transition-colors relative"
            >
              <BellIcon />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#0a0a0a]" />
            </button>
            <div className="hidden rounded-xl border border-[#e8e8e8] bg-[#f5f5f5] px-3.5 py-2 text-xs font-semibold text-[#0a0a0a] xl:block">
              Term: 2026/2027 Session
            </div>
          </div>
        </header>

        {/* Dynamic Full Screen Content Container */}
        <div className="min-w-0 w-full flex-1 space-y-6 p-4 sm:p-8">
          {userDataError && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              Unable to load your profile: {userDataError}
            </p>
          )}
          {activeNav === "dpf" ? (
            <div className="min-h-screen bg-[#FAFAFA] text-[#050315] font-sans antialiased">
              <main className="mx-auto w-full min-w-0 max-w-5xl py-4 pb-24 sm:py-6 sm:pb-24">
                {isCheckingDpfStatus ? (
                  <p
                    role="status"
                    className="flex min-h-[60vh] items-center justify-center text-sm text-[#737373]"
                  >
                    Checking today&apos;s DPF submission status...
                  </p>
                ) : dpfStatusError ? (
                  <div
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-white p-6 text-center"
                  >
                    <p className="text-sm text-red-700">{dpfStatusError}</p>
                    <button
                      type="button"
                      onClick={() => setDpfStatusReloadKey((key) => key + 1)}
                      className="mt-4 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white"
                    >
                      Try again
                    </button>
                  </div>
                ) : submitted ? (
                  <SuccessView streak={streak} onReset={resetForm} />
                ) : alreadyLoggedToday ? (
                  <AlreadyLoggedTodayView />
                ) : (
                  <DailyPerformanceForm
                    form={form}
                    setForm={setForm}
                    onChange={() => setSubmissionError("")}
                    onSubmit={handleSubmit}
                    submitting={isSubmitting}
                    error={submissionError}
                    userName={displayName}
                    streak={streak ?? 0}
                  />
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
            <MemberProfileSection
              userData={userData}
              initials={initials}
              onSignOut={requestSignOutConfirmation}
              isSigningOut={isSigningOut}
            />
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
          ) : activeNav === "leaderboard" ? (
            <LeaderboardDashboard
              userLevel={userData?.level}
              currentUserId={userData?.id}
            />
          ) : (
            /* ==================== OVERVIEW / DASHBOARD VIEW ==================== */
            <div className="space-y-6">
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="relative isolate overflow-hidden rounded-[2rem] bg-[#090d16] px-5 py-6 text-white shadow-[0_24px_70px_-30px_rgba(15,23,42,0.65)] sm:px-8 sm:py-9"
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-24 -top-32 h-80 w-80 rounded-full border border-white/[0.08]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-10 -top-16 h-52 w-52 rounded-full border border-white/[0.08]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-36 left-1/3 h-64 w-64 rounded-full bg-cyan-400/[0.07] blur-3xl"
                />

                <div className="relative grid gap-8 xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-end xl:justify-between">
                  <div className="min-w-0 max-w-3xl">
                    <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                      <span aria-hidden="true" className="text-white/35">
                        ·
                      </span>
                      <span className="normal-case tracking-normal text-white/60">
                        {todayFormatted()}
                      </span>
                    </div>

                    <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                      Welcome back,{" "}
                      <span className="text-white/70">
                        {displayName.split(" ")[0]}.
                      </span>
                    </h2>

                    {/* <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                      Build steady momentum with a daily check-in, a little
                      focused study, and a clear plan for what comes next.
                    </p> */}

                    {(userData?.department || userData?.level) && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {userData?.department && (
                          <span className="inline-flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-medium text-white/80">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-white/55" />
                            <span className="break-words">
                              {userData.department}
                            </span>
                          </span>
                        )}
                        {userData?.level && (
                          <span className="inline-flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-medium text-white/80">
                            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-white/55" />
                            <span className="break-words">
                              {userData.level}
                            </span>
                          </span>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setActiveNav("dpf")}
                      className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#0a0a0a] shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {alreadyLoggedToday
                        ? "Review today’s check-in"
                        : "Start today’s check-in"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="w-full rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/60">
                        Study consistency
                      </p>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-300/10 text-amber-200 ring-1 ring-amber-200/15">
                        <Flame className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-4xl font-semibold tracking-tight text-white">
                        {isCheckingDpfStatus || dpfStatusError
                          ? "—"
                          : (streak ?? 0)}
                      </span>
                      <span className="text-sm font-medium text-white/60">
                        {isCheckingDpfStatus
                          ? "checking"
                          : dpfStatusError
                            ? "streak unavailable"
                            : `${streak === 1 ? "day" : "days"} in a row`}
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-5 text-white/60">
                      {dpfStatusError
                        ? "Your current streak is temporarily unavailable."
                        : "Small, consistent study sessions add up over time."}
                    </p>
                  </div>
                </div>
              </motion.section>

              {dpfStatusError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {dpfStatusError}
                </p>
              )}

              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
                className="flex min-w-0 flex-col gap-5 rounded-3xl border border-[#e8ebf0] bg-white p-5 shadow-[0_8px_30px_-20px_rgba(15,23,42,0.25)] sm:flex-row sm:items-center sm:justify-between sm:p-6"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${
                      alreadyLoggedToday
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {alreadyLoggedToday ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <PenLine className="h-5 w-5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#737373]">
                      Daily performance form
                    </p>
                    <h3 className="mt-1 text-lg font-bold tracking-tight text-[#0a0a0a]">
                      {isCheckingDpfStatus
                        ? "Checking today’s check-in"
                        : dpfStatusError
                          ? "Check-in status unavailable"
                          : alreadyLoggedToday
                            ? "You’re all caught up"
                            : "Make today count"}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#737373]">
                      {isCheckingDpfStatus
                        ? "We’re checking your latest progress."
                        : dpfStatusError
                          ? "Open the daily form to check your progress or try again."
                          : alreadyLoggedToday
                            ? "Your reflection for today has been recorded."
                            : "Take a few minutes to reflect on your learning today."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNav("dpf")}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-4 py-2.5 text-xs font-bold text-[#0a0a0a] transition hover:border-[#0a0a0a] hover:bg-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] sm:self-center"
                >
                  {alreadyLoggedToday ? "Review check-in" : "Open daily form"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.section>

              <section className="rounded-3xl border border-[#e8ebf0] bg-white p-5 shadow-[0_8px_30px_-20px_rgba(15,23,42,0.25)] sm:p-7">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#737373]">
                      Your workspace
                    </p>
                    <h3 className="mt-1 text-lg font-bold tracking-tight text-[#0a0a0a]">
                      Pick up where you left off
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#737373]">
                      Your learning tools are one step away.
                    </p>
                  </div>
                  <span className="hidden items-center gap-1.5 text-[10px] font-semibold text-[#737373] sm:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Ready when you are
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {[
                    {
                      label: "Open Library",
                      description:
                        "Find a resource for your next study session.",
                      icon: <FolderOpen className="h-4 w-4" />,
                      destination: "materials",
                      accent: "bg-slate-100 text-slate-800",
                    },
                    {
                      label: "View Analytics",
                      description: "See patterns in your study and progress.",
                      icon: <TrendingUpIcon />,
                      destination: "analytics",
                      accent: "bg-indigo-50 text-indigo-700",
                    },
                    {
                      label: "Upload Material",
                      description: "Share a useful resource with the circle.",
                      icon: <BookOpen className="h-4 w-4" />,
                      destination: "upload materials",
                      accent: "bg-emerald-50 text-emerald-700",
                    },
                  ].map((action) => (
                    <button
                      key={action.destination}
                      type="button"
                      onClick={() => setActiveNav(action.destination)}
                      className="group flex min-w-0 items-start gap-3 rounded-2xl border border-[#edf0f3] bg-[#fafbfc] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#d7dce2] hover:bg-white hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a]"
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${action.accent}`}
                      >
                        {action.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-bold text-[#0a0a0a]">
                          {action.label}
                        </span>
                        <span className="mt-1 block text-[11px] leading-5 text-[#737373]">
                          {action.description}
                        </span>
                      </span>
                      <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[#a3a3a3] transition group-hover:translate-x-0.5 group-hover:text-[#0a0a0a]" />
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
                <p
                  role="alert"
                  className="mt-3 text-xs font-medium text-red-700"
                >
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
