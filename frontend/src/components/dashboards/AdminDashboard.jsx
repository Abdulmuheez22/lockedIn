import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router";
import {
  Activity,
  AlertCircle,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronDown,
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
  Trophy,
  Upload,
  UserRound,
  Users,
  X,
  Building2,
  Phone,
} from "lucide-react";
import {
  createTutorial,
  deleteAdminMember,
  deleteMaterial,
  dpfRegistration,
  fetchTodayDpfStatus,
  fetchTutorials,
  fetchMaterials,
  fetchAdminMembers,
  fetchUserData,
  removeTutorial,
  signOut,
  updateTutorial,
} from "../../services/api.services.js";
import DocumentUpload from "./DocumentUpload.jsx";
import AdminAnalyticsDashboard from "./AdminAnalyticsDashboard.jsx";
import MemberAnalyticsDashboard from "./MemberAnalyticsDashboard.jsx";
import LeaderboardDashboard from "./LeaderboardDashboard.jsx";
import DailyPerformanceForm from "./DailyPerformanceForm.jsx";
import { EMPTY_DPF_FORM, getDpfProgress } from "../../utils/dpfFormUtils.js";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "dpf", label: "Daliy Performance Form", icon: Activity },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy },
  { id: "personal-analytics", label: "Personal analytics", icon: BarChart3 },
  { id: "general-analytics", label: "General analytics", icon: Users },
  { id: "members", label: "Members", icon: Users },
  { id: "library", label: "Library", icon: Library },
  { id: "upload", label: "Upload resources", icon: Upload },
  { id: "tutorials", label: "Tutorials", icon: GraduationCap },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "Profile", icon: UserRound },
];

const MEMBER_LEVELS = ["100 Level", "200 Level", "300 Level", "400 Level"];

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
      className={`min-w-0 rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm sm:p-6 ${className}`}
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

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const isSidebarExpanded = sidebarHovered || mobileMenuOpen;
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [membersError, setMembersError] = useState("");
  const [membersReloadKey, setMembersReloadKey] = useState(0);
  const [openMemberLevels, setOpenMemberLevels] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [materialsLoadError, setMaterialsLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingMaterial, setDeletingMaterial] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [memberDeleteConfirmation, setMemberDeleteConfirmation] = useState("");
  const [deletingMember, setDeletingMember] = useState(false);
  const [memberDeleteError, setMemberDeleteError] = useState("");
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
  const toggleMemberLevel = (level) => {
    setOpenMemberLevels((current) =>
      current.includes(level)
        ? current.filter((openLevel) => openLevel !== level)
        : [...current, level],
    );
  };
  const retryFetchMembers = () => {
    setMembersLoading(true);
    setMembersError("");
    setMembersReloadKey((key) => key + 1);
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
          setMaterialsLoadError(false);
        } else {
          setMaterialsLoadError(true);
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

    fetchAdminMembers()
      .then((result) => {
        if (!Array.isArray(result?.members)) {
          throw new Error("The members response was invalid.");
        }
        if (active) setMembers(result.members);
      })
      .catch((error) => {
        if (active) {
          setMembersError(
            error?.response?.data?.message ||
              error?.message ||
              "Unable to load members.",
          );
        }
      })
      .finally(() => {
        if (active) setMembersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [membersReloadKey]);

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
  const now = new Date();
  const upcomingTutorials = tutorials
    .filter((tutorial) => {
      if (!tutorial.date) return false;
      const date = String(tutorial.date).slice(0, 10);
      const time = String(tutorial.time || "23:59").slice(0, 5);
      const startsAt = new Date(`${date}T${time}:00`);
      return !Number.isNaN(startsAt.getTime()) && startsAt >= now;
    })
    .sort((first, second) =>
      `${first.date}T${first.time || "23:59"}`.localeCompare(
        `${second.date}T${second.time || "23:59"}`,
      ),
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
  const handleDeleteMember = async () => {
    if (
      !memberToDelete ||
      memberDeleteConfirmation.trim() !== "admin" ||
      deletingMember
    ) {
      return;
    }

    setDeletingMember(true);
    setMemberDeleteError("");
    try {
      await deleteAdminMember(
        memberToDelete.id,
        memberDeleteConfirmation,
      );
      setMembers((current) =>
        current.filter((member) => member.id !== memberToDelete.id),
      );
      setMemberToDelete(null);
      setMemberDeleteConfirmation("");
    } catch (error) {
      setMemberDeleteError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to delete this member account. Please try again.",
      );
    } finally {
      setDeletingMember(false);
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
    if (dpfProgress.percentage < 100) {
      setDpfError(
        "Complete all required sections before submitting.",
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
    <div className="min-h-screen w-full overflow-x-clip bg-[#FAFAFA] text-[#0a0a0a] md:flex">
      {mobileMenuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/35 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <aside
        onMouseEnter={() => setSidebarHovered(true)}
        onMouseLeave={() => setSidebarHovered(false)}
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col overflow-y-auto border-r border-[#e5e5e5] bg-white transition-[width,transform] duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          isSidebarExpanded ? "md:w-[260px]" : "md:w-[76px]"
        } ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div
          className={`flex h-[84px] items-center border-b border-[#f0f0f0] ${
            isSidebarExpanded
              ? "justify-between gap-3 px-5"
              : "justify-center px-2"
          }`}
        >
          {/* <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#0a0a0a] text-white shadow-lg shadow-black/20">
            <Sparkles className="h-5 w-5" />
          </div> */}
          <div className={isSidebarExpanded ? "" : "hidden"}>
            <p className="text-sm font-bold tracking-tight text-[#0a0a0a]">
              Locked In Circle
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#0a0a0a]">
              Admin Console
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#525252] transition hover:bg-[#f5f5f5] hover:text-[#0a0a0a] md:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5 text-[#0a0a0a] transition-transform duration-200 group-hover:rotate-90 group-hover:scale-110 group-active:scale-90" />
          </button>
        </div>

        <nav
          className={`flex-1 space-y-1 py-5 ${
            isSidebarExpanded ? "px-3" : "px-2"
          }`}
          aria-label="Admin sections"
        >
          {isSidebarExpanded && (
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a3a3a3]">
              Workspace
            </p>
          )}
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
                aria-label={label}
                title={isSidebarExpanded ? undefined : label}
                className={`flex w-full items-center rounded-xl py-2.5 text-left text-sm font-semibold transition ${
                  isSidebarExpanded
                    ? "gap-3 px-3"
                    : "justify-center px-0"
                } ${
                  active
                    ? "bg-[#fafafa] text-[#262626]"
                    : "text-[#737373] hover:bg-[#fafafa] hover:text-[#0a0a0a]"
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className={isSidebarExpanded ? "flex-1" : "sr-only"}>
                  {label}
                </span>
                {active && isSidebarExpanded && (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            );
          })}
        </nav>

        <div
          className={`border-t border-[#f0f0f0] ${
            isSidebarExpanded
              ? "m-3 rounded-2xl bg-[#fafafa] p-3.5"
              : "m-2 flex flex-col items-center p-2"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0a0a0a] text-xs font-bold text-white">
              {isSidebarExpanded ? initials : <UserRound className="h-4 w-4" />}
            </span>
            <div className={`min-w-0 flex-1 ${isSidebarExpanded ? "" : "hidden"}`}>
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
              className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#e5e5e5] bg-white py-2 text-xs font-semibold text-[#525252] transition hover:border-rose-200 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50 ${
                isSidebarExpanded ? "w-full px-3" : "mx-auto p-2"
              }`}
              aria-label="Sign out"
              title="Sign out"
            >
              {signingOut ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              {isSidebarExpanded &&
                (signingOut ? "Signing out..." : "Sign out")}
            </button>
          </div>
          {signOutError && (
            <p
              role="alert"
              className={`mt-2 text-[10px] text-rose-600 ${
                isSidebarExpanded ? "" : "hidden"
              }`}
            >
              {signOutError}
            </p>
          )}
        </div>
      </aside>

      <main className="min-w-0 w-full flex-1">
        <header className="sticky top-0 z-20 flex min-h-[72px] flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#eaeaea] bg-white/90 px-4 py-3 backdrop-blur-xl sm:px-7">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-[#737373] hover:bg-[#f0f0f0] md:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#a3a3a3]">
                Admin console
              </p>
              <h1 className="truncate text-base font-semibold text-[#0a0a0a]">{title}</h1>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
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

        <div
          className={`mx-auto w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8 ${
            activeTab === "general-analytics" ? "max-w-none" : "max-w-[1440px]"
          }`}
        >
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
                          Manage shared learning resources, organize tutorials,
                          and review daily performance reports.
                        </p>
                      </div>
                    </div>
                  </section>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <MetricCard
                      label="Library resources"
                      value={
                        loading || materialsLoadError ? "—" : materials.length
                      }
                      detail={
                        materialsLoadError
                          ? "Library data could not be loaded"
                          : "Documents available to members"
                      }
                      icon={FolderOpen}
                    />
                    <MetricCard
                      label="Upcoming tutorials"
                      value={
                        tutorialLoading || tutorialLoadError
                          ? "—"
                          : upcomingTutorials.length
                      }
                      detail={
                        tutorialLoadError
                          ? "Tutorial schedule could not be loaded"
                          : "Scheduled learning sessions"
                      }
                      icon={GraduationCap}
                    />
                    <MetricCard
                      label="Your DPF today"
                      value={
                        dpfStatusLoading
                          ? "Checking"
                          : dpfStatusError
                            ? "Unavailable"
                            : dpfStatus?.logged
                              ? "Complete"
                              : "Due today"
                      }
                      detail={
                        dpfStatusError
                          ? "Unable to verify today’s check-in"
                          : dpfStatus?.logged &&
                              Number.isInteger(dpfStatus?.streak)
                            ? `Current streak: ${dpfStatus.streak} ${
                                dpfStatus.streak === 1 ? "day" : "days"
                              }`
                            : "Daily performance check-in status"
                      }
                      icon={Activity}
                    />
                  </div>

                  <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
                    <Panel className="flex min-h-64 flex-col justify-between">
                      <div>
                        <SectionHeading
                          eyebrow="Member progress"
                          title="Daily performance reports"
                          description="Explore submitted check-ins across the platform."
                        />
                        <div className="rounded-2xl border border-[#eaeaea] bg-[#fafafa] p-5">
                          <div className="flex items-start gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#404040] shadow-sm">
                              <Activity className="h-5 w-5" />
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[#0a0a0a]">
                                Review real submission data
                              </p>
                              <p className="mt-1 text-xs leading-5 text-[#737373]">
                                View entries by date, along with study time,
                                courses, methods, focus, and reflections.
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
                        Open member reports <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </Panel>

                    <Panel>
                      <SectionHeading
                        eyebrow="Shared resources"
                        title="Library at a glance"
                        description="Recent resources currently available to members."
                      />
                      {materialsLoadError ? (
                        <div
                          role="alert"
                          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                        >
                          <p>Library resources could not be loaded.</p>
                          <button
                            type="button"
                            onClick={refreshData}
                            className="mt-3 font-semibold underline underline-offset-2"
                          >
                            Try again
                          </button>
                        </div>
                      ) : materials.length ? (
                        <div className="space-y-2">
                          {materials.slice(0, 4).map((material) => (
                            <div
                              key={material.id}
                              className="flex min-w-0 items-center gap-3 rounded-xl border border-[#f0f0f0] bg-[#fafafa] p-3"
                            >
                              <FileText className="h-4 w-4 shrink-0 text-[#404040]" />
                              <span className="min-w-0 flex-1 break-words text-xs font-semibold text-[#0a0a0a] [overflow-wrap:anywhere]">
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

                  <Panel>
                    <SectionHeading
                      eyebrow="Learning schedule"
                      title="Upcoming tutorials"
                      description="The next scheduled sessions from your tutorial calendar."
                      action={
                        <button
                          type="button"
                          onClick={() => handleTabChange("tutorials")}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5e5e5] px-3 py-2 text-xs font-semibold text-[#404040] transition hover:bg-[#fafafa]"
                        >
                          Manage tutorials
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      }
                    />
                    {tutorialLoading ? (
                      <p role="status" className="py-6 text-center text-sm text-[#737373]">
                        Loading tutorial schedule...
                      </p>
                    ) : tutorialLoadError ? (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                      >
                        <p>{tutorialLoadError}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setTutorialLoadError("");
                            setTutorialLoading(true);
                            setTutorialReloadKey((key) => key + 1);
                          }}
                          className="mt-3 font-semibold underline underline-offset-2"
                        >
                          Try again
                        </button>
                      </div>
                    ) : upcomingTutorials.length ? (
                      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {upcomingTutorials.slice(0, 3).map((tutorial) => (
                          <article
                            key={tutorial.id}
                            className="rounded-xl border border-[#f0f0f0] bg-[#fafafa] p-4"
                          >
                            <div className="flex items-start gap-3">
                              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-[#404040] shadow-sm">
                                <GraduationCap className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <h3 className="truncate text-sm font-semibold text-[#0a0a0a]">
                                  {tutorial.title}
                                </h3>
                                <p className="mt-1 text-xs text-[#737373]">
                                  {formatDate(tutorial.date)}
                                  {tutorial.time &&
                                    ` · ${String(tutorial.time).slice(0, 5)}`}
                                </p>
                                {tutorial.description && (
                                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#525252]">
                                    {tutorial.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={GraduationCap}
                        title="No upcoming tutorials"
                        description="Create a tutorial with a future date to show it here."
                      />
                    )}
                  </Panel>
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
                    <DailyPerformanceForm
                      onSubmit={handleDpfReview}
                      submitting={dpfSubmitting}
                      error={dpfError}
                      form={dpfForm}
                      setForm={setDpfForm}
                      onChange={() => setDpfError("")}
                      userName={user?.fullname || "Your account"}
                      streak={dpfStatus?.streak || 0}
                      submitLabel="Review and submit DPF"
                    />
                  )}
                </div>
              )}

              {activeTab === "personal-analytics" && (
                <MemberAnalyticsDashboard userData={user} />
              )}

              {activeTab === "general-analytics" && (
                <AdminAnalyticsDashboard view="general" />
              )}

              {activeTab === "leaderboard" && (
                <LeaderboardDashboard
                  userLevel={user?.level}
                  currentUserId={user?.id}
                />
              )}

              {activeTab === "members" && (
                <div className="space-y-6">
                  <SectionHeading
                    eyebrow="Directory"
                    title="Members"
                    description="Browse users grouped by academic level."
                  />
                  <Panel>
                    {membersLoading ? (
                      <div role="status" className="py-8 text-center">
                        <LoaderCircle className="mx-auto h-6 w-6 animate-spin text-[#0a0a0a]" />
                        <p className="mt-3 text-sm text-[#737373]">
                          Loading members...
                        </p>
                      </div>
                    ) : membersError ? (
                      <div className="py-6 text-center">
                        <p role="alert" className="text-sm text-rose-700">
                          {membersError}
                        </p>
                        <button
                          type="button"
                          onClick={retryFetchMembers}
                          className="mt-4 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#262626]"
                        >
                          Try again
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {MEMBER_LEVELS.map((level) => {
                          const levelMembers = members.filter(
                            (member) => member.level === level,
                          );
                          const isOpen = openMemberLevels.includes(level);
                          const sectionId = `members-${level
                            .replace(/\s+/g, "-")
                            .toLowerCase()}`;

                          return (
                            <section
                              key={level}
                              className="overflow-hidden rounded-xl border border-[#eaeaea]"
                            >
                              <button
                                type="button"
                                onClick={() => toggleMemberLevel(level)}
                                aria-expanded={isOpen}
                                aria-controls={sectionId}
                                className="flex w-full items-center justify-between gap-4 bg-white px-4 py-4 text-left transition hover:bg-[#fafafa] sm:px-5"
                              >
                                <span className="font-semibold text-[#0a0a0a]">
                                  {level} Members
                                </span>
                                <span className="flex items-center gap-3">
                                  <span className="rounded-full bg-[#f5f5f5] px-2.5 py-1 text-xs font-semibold text-[#525252]">
                                    {levelMembers.length}
                                  </span>
                                  <ChevronDown
                                    className={`h-4 w-4 text-[#737373] transition-transform ${
                                      isOpen ? "rotate-180" : ""
                                    }`}
                                  />
                                </span>
                              </button>
                              {isOpen && (
                                <div
                                  id={sectionId}
                                  className="border-t border-[#eaeaea] bg-[#fafafa] px-4 py-3 sm:px-5"
                                >
                                  {levelMembers.length ? (
                                    <ul className="divide-y divide-[#eaeaea]">
                                      {levelMembers.map((member) => (
                                        <li
                                          key={member.id}
                                          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 first:pt-1 last:pb-1"
                                        >
                                          <span className="text-sm font-medium text-[#262626]">
                                            {member.fullName}
                                          </span>
                                          <div className="flex items-center gap-3">
                                            {member.department && (
                                              <span className="text-xs text-[#737373]">
                                                {member.department}
                                              </span>
                                            )}
                                            {member.role === "member" && (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setMemberDeleteError("");
                                                  setMemberDeleteConfirmation("");
                                                  setMemberToDelete(member);
                                                }}
                                                className="rounded-lg p-2 text-[#737373] transition hover:bg-red-50 hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                                                aria-label={`Delete ${member.fullName}'s account`}
                                                title={`Delete ${member.fullName}'s account`}
                                              >
                                                <Trash2
                                                  className="h-4 w-4"
                                                  aria-hidden="true"
                                                />
                                              </button>
                                            )}
                                          </div>
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p className="py-2 text-sm text-[#737373]">
                                      No members in this level yet.
                                    </p>
                                  )}
                                </div>
                              )}
                            </section>
                          );
                        })}
                      </div>
                    )}
                  </Panel>
                </div>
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
                            className="grid min-w-0 grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-x-3 gap-y-3 rounded-xl border border-[#f0f0f0] bg-white p-3.5 transition hover:bg-[#fafafa] sm:flex sm:items-center"
                          >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#eaeaea] bg-[#fafafa] text-[#404040]">
                              <FileText className="h-5 w-5" />
                            </span>
                            <div className="col-start-2 min-w-0 flex-1 sm:col-auto">
                              <a
                                href={material.url}
                                target="_blank"
                                rel="noreferrer"
                                className="block break-words text-sm font-bold leading-5 text-[#0a0a0a] hover:underline [overflow-wrap:anywhere]"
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
                            <div className="col-start-2 flex flex-wrap items-center gap-2 sm:ml-auto sm:shrink-0">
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
                            </div>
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
                    eyebrow=""
                    title="Notifications"
                    description=""
                    action={
                      <button
                        type="button"
                        disabled
                        title=""
                        className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white opacity-50"
                      >
                        <Plus className="h-4 w-4" />
                        New notification
                      </button>
                    }
                  />
                  <Panel>
                    {/* <div className="mb-5 rounded-xl border border-[#eaeaea] bg-[#fafafa] p-4">
                      <p className="text-xs font-semibold text-[#0a0a0a]">
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#404040]">
                        The backend does not currently provide notification
                        storage or delivery. New notification creation is
                        disabled until that API exists.
                      </p>
                    </div> */}
                    <div className="space-y-3">
                      {[
                        materials.length
                          ? {
                              icon: Library,
                              title: "Library has resources",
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
                          End your current admin session on this device.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSignOutError("");
                        setSignOutConfirmOpen(true);
                      }}
                      disabled={signingOut}
                      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {signingOut ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <LogOut className="h-4 w-4" />
                      )}
                      {signingOut ? "Signing out..." : "Sign out"}
                    </button>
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
              <span className="break-words font-semibold [overflow-wrap:anywhere]">{deleteTarget.originalName}</span>{" "}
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

      {memberToDelete && (
        <ConfirmDialog
          title="Delete member account?"
          onClose={() => {
            if (!deletingMember) {
              setMemberDeleteError("");
              setMemberDeleteConfirmation("");
              setMemberToDelete(null);
            }
          }}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  setMemberDeleteError("");
                  setMemberDeleteConfirmation("");
                  setMemberToDelete(null);
                }}
                disabled={deletingMember}
                className="rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-semibold text-[#404040] hover:bg-[#fafafa] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteMember}
                disabled={
                  deletingMember ||
                  memberDeleteConfirmation.trim() !== "admin"
                }
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deletingMember && (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                )}
                Delete account
              </button>
            </>
          }
        >
          <div className="rounded-xl border border-red-100 bg-red-50/60 p-4">
            <p className="text-sm font-semibold text-[#0a0a0a]">
              This permanently deletes{" "}
              <span className="break-words [overflow-wrap:anywhere]">
                {memberToDelete.fullName}
              </span>
              's member account and cannot be undone.
            </p>
            <label
              htmlFor="member-delete-confirmation"
              className="mt-4 block text-xs font-medium text-[#404040]"
            >
              Type <span className="font-bold text-[#0a0a0a]">admin</span> to
              confirm. Uppercase input is accepted and converted to lowercase.
            </label>
            <input
              id="member-delete-confirmation"
              type="text"
              autoComplete="off"
              spellCheck="false"
              value={memberDeleteConfirmation}
              onChange={(event) =>
                setMemberDeleteConfirmation(event.target.value.toLowerCase())
              }
              disabled={deletingMember}
              className="mt-2 w-full rounded-xl border border-[#d4d4d4] bg-white px-3 py-2.5 text-sm text-[#0a0a0a] outline-none transition focus:border-[#0a0a0a] focus:ring-2 focus:ring-[#0a0a0a]/10 disabled:bg-[#f5f5f5]"
              aria-describedby={
                memberDeleteError ? "member-delete-error" : undefined
              }
            />
            {memberDeleteError && (
              <p
                id="member-delete-error"
                role="alert"
                className="mt-3 text-xs font-medium text-red-700"
              >
                {memberDeleteError}
              </p>
            )}
          </div>
        </ConfirmDialog>
      )}
    </div>
  );
}
