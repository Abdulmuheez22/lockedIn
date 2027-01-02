import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  BarChart3,
  CalendarDays,
  ChevronDown,
  CheckCircle2,
  Clock3,
  GraduationCap,
  RefreshCw,
  Users,
} from "lucide-react";
import {
  fetchAdminDpfAnalytics,
  fetchDpfAnalytics,
} from "../../services/api.services.js";

const formatDuration = (minutes = 0) => {
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const remainder = total % 60;
  if (hours && remainder) return `${hours}h ${remainder}m`;
  if (hours) return `${hours}h`;
  return `${remainder}m`;
};

const formatDate = (date) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${String(date).slice(0, 10)}T00:00:00Z`));
};

const formatDayDate = (date) =>
  new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${String(date).slice(0, 10)}T00:00:00Z`));

const getTodayKey = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const countValues = (entries, field, arrayField = false) => {
  const counts = new Map();
  entries.forEach((entry) => {
    const values = arrayField
      ? [...new Set(Array.isArray(entry[field]) ? entry[field] : [])]
      : [entry[field]];
    values.filter(Boolean).forEach((value) =>
      counts.set(value, (counts.get(value) ?? 0) + 1),
    );
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6);
};

function MetricCard({ label, value, detail, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-[#eaeaea] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-[#737373]">{label}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f5f5f5]">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-2 text-xs text-[#737373]">{detail}</p>
    </article>
  );
}

function DpfSummaryCard({ entry }) {
  const details = [
    { label: "Focus", value: entry.focusLevel },
    { label: "Understanding", value: entry.understanding },
    { label: "Emotional state", value: entry.emotionalState },
    { label: "Challenge", value: entry.challengeFaced },
  ];
  const lists = [
    { label: "Courses / topics", value: entry.coursesStudied },
    { label: "Study methods", value: entry.studyMethods },
    { label: "Techniques", value: entry.studyTechniques },
  ];

  return (
    <article className="min-w-0 rounded-2xl border border-[#e8ebf0] bg-white p-4 shadow-sm sm:p-5">
      <header className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h5 className="break-words text-sm font-bold text-[#0a0a0a]">
            {entry.memberName || "Member"}
          </h5>
          <p className="mt-1 break-words text-[11px] leading-5 text-[#737373]">
            {[entry.department, entry.level].filter(Boolean).join(" · ") ||
              "Member details unavailable"}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold tabular-nums text-indigo-800">
          <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
          {formatDuration(entry.studyMinutes)}
        </span>
      </header>

      <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="min-w-0 rounded-xl bg-[#f8f9fb] px-3 py-2.5"
          >
            <dt className="text-[9px] font-bold uppercase tracking-wide text-[#737373]">
              {detail.label}
            </dt>
            <dd className="mt-1 break-words text-xs font-semibold text-[#262626]">
              {detail.value || "—"}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {lists.map((list) => (
          <div key={list.label} className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wide text-[#737373]">
              {list.label}
            </p>
            <p className="mt-1 break-words text-xs leading-5 text-[#404040]">
              {Array.isArray(list.value) && list.value.length
                ? list.value.join(", ")
                : "—"}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}

function GeneralLevelSummaries({ levelGroups, today }) {
  const [expandedSummaries, setExpandedSummaries] = useState(() => new Set());
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <section className="w-full space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600">
            Daily reporting
          </p>
          <h3 className="mt-1 text-xl font-bold tracking-tight text-[#0a0a0a]">
            DPF summaries by level
          </h3>
          <p className="mt-1 max-w-3xl text-sm leading-5 text-[#737373]">
            Each level contains its members&apos; check-ins, grouped by the day
            they were submitted.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-semibold text-[#525252]">
          <GraduationCap className="h-4 w-4 text-indigo-600" />
          {levelGroups.length}{" "}
          {levelGroups.length === 1 ? "level" : "levels"}
        </span>
      </header>

      {levelGroups.length ? (
        <div className="space-y-5">
          {levelGroups.map((group, index) => {
            const levelAccent = [
              "border-l-indigo-500",
              "border-l-cyan-500",
              "border-l-emerald-500",
              "border-l-amber-500",
            ][index % 4];

            return (
              <article
                key={group.level}
                className={`min-w-0 overflow-hidden rounded-2xl border border-[#e8ebf0] border-l-4 bg-white shadow-sm ${levelAccent}`}
              >
                <header className="flex flex-col gap-4 border-b border-[#edf0f3] p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700">
                      <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#737373]">
                        Academic level
                      </p>
                      <h4 className="mt-0.5 break-words text-lg font-bold tracking-tight text-[#0a0a0a]">
                        {group.level}
                      </h4>
                    </div>
                  </div>

                  <dl className="grid grid-cols-3 gap-2 xl:min-w-[460px]">
                    {[
                      { label: "Members", value: group.memberCount },
                      { label: "Check-ins", value: group.entries.length },
                      {
                        label: "Study time",
                        value: formatDuration(group.totalMinutes),
                      },
                    ].map((metric) => (
                      <div
                        key={metric.label}
                        className="min-w-0 rounded-xl border border-[#edf0f3] bg-[#fafbfc] px-2.5 py-3 sm:px-3"
                      >
                        <dt className="truncate text-[9px] font-bold uppercase tracking-wide text-[#737373] sm:text-[10px]">
                          {metric.label}
                        </dt>
                        <dd className="mt-1 break-words text-sm font-bold tabular-nums text-[#0a0a0a] sm:text-base">
                          {metric.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </header>

                <div className="space-y-4 p-3 sm:p-5">
                  {group.dateGroups.map((dateGroup) => {
                    const isToday = dateGroup.date === today;
                    const summaryId = `dpf-summary-${index}-${dateGroup.date}`;
                    const isExpanded = expandedSummaries.has(summaryId);
                    return (
                      <section
                        key={dateGroup.date}
                        className="overflow-hidden rounded-2xl border border-dashed border-[#aeb8c5]"
                      >
                        <header className="flex flex-wrap items-center justify-between gap-3 bg-[#f8f9fb] px-4 py-3 sm:px-5">
                          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                              {isToday && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-indigo-800">
                                  <CalendarDays
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  Today
                                </span>
                              )}
                              <h5 className="break-words text-sm font-bold text-[#262626]">
                                {formatDayDate(dateGroup.date)}
                              </h5>
                            </div>
                            <p className="text-[10px] font-medium text-[#737373] tabular-nums">
                              {dateGroup.entries.length}{" "}
                              {dateGroup.entries.length === 1
                                ? "check-in"
                                : "check-ins"}{" "}
                              · {formatDuration(dateGroup.totalMinutes)} study
                              time
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-controls={summaryId}
                            onClick={() =>
                              setExpandedSummaries((current) => {
                                const next = new Set(current);
                                if (next.has(summaryId)) {
                                  next.delete(summaryId);
                                } else {
                                  next.add(summaryId);
                                }
                                return next;
                              })
                            }
                            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-[#d4d4d4] bg-white px-3 text-xs font-semibold text-[#262626] transition hover:border-[#0a0a0a] hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a]"
                          >
                            {isExpanded ? "Hide summary" : "Show summary"}
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        </header>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              id={summaryId}
                              initial={
                                reduceMotion
                                  ? false
                                  : { height: 0, opacity: 0 }
                              }
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{
                                duration: reduceMotion ? 0 : 0.24,
                                ease: "easeOut",
                              }}
                              className="overflow-hidden"
                            >
                              {dateGroup.entries.length ? (
                                <div className="grid gap-3 bg-[#fafbfc] p-3 sm:grid-cols-2 sm:p-4 2xl:grid-cols-3">
                                  {dateGroup.entries.map((entry) => (
                                    <DpfSummaryCard
                                      key={entry.id}
                                      entry={entry}
                                    />
                                  ))}
                                </div>
                              ) : (
                                <div
                                  role="status"
                                  className="flex items-start gap-3 bg-white px-4 py-5 sm:px-5"
                                >
                                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                                    <CheckCircle2
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  </span>
                                  <div>
                                    <p className="text-sm font-semibold text-[#262626]">
                                      {isToday
                                        ? "No check-ins received today"
                                        : "No check-ins recorded"}
                                    </p>
                                    <p className="mt-1 max-w-3xl text-xs leading-5 text-[#737373]">
                                      {isToday
                                        ? `There are no DPF submissions for ${group.level} yet today. Submitted check-ins will appear here as members complete them.`
                                        : `No DPF submissions were recorded for ${group.level} on this date.`}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </section>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div
          role="status"
          className="rounded-2xl border border-dashed border-[#dfe3e8] bg-white px-5 py-10 text-center"
        >
          <GraduationCap className="mx-auto h-8 w-8 text-[#a3a3a3]" />
          <p className="mt-3 text-sm font-semibold text-[#404040]">
            No academic levels are available yet
          </p>
          <p className="mt-1 text-xs text-[#737373]">
            Levels will appear here when member accounts are set up.
          </p>
        </div>
      )}
    </section>
  );
}

export default function AdminAnalyticsDashboard({ view = "personal" }) {
  const [entries, setEntries] = useState([]);
  const [availableLevels, setAvailableLevels] = useState([]);
  const [totalMembers, setTotalMembers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response =
          view === "general"
            ? await fetchAdminDpfAnalytics()
            : await fetchDpfAnalytics();
        if (active) {
          setEntries(Array.isArray(response?.entries) ? response.entries : []);
          setAvailableLevels(
            view === "general" && Array.isArray(response?.levels)
              ? response.levels
                  .filter(
                    (level) => typeof level === "string" && level.trim(),
                  )
                  .map((level) => level.trim())
              : [],
          );
          setTotalMembers(
            view === "general"
              ? Number(response?.totalMembers) ||
                  new Set(
                    Array.isArray(response?.entries)
                      ? response.entries.map((entry) => entry.userId)
                      : [],
                  ).size
              : 0,
          );
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError?.response?.data?.message ||
              requestError?.message ||
              "Unable to load DPF analytics.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [view, reloadKey]);

  const totalMinutes = entries.reduce(
    (sum, entry) => sum + (Number(entry.studyMinutes) || 0),
    0,
  );
  const uniqueMembers = new Set(entries.map((entry) => entry.userId)).size;
  const courseCount = countValues(entries, "coursesStudied", true).length;
  const today = getTodayKey();
  const levelGroups = useMemo(() => {
    const levelNames = new Set([...availableLevels, "200 Level", "400 Level"]);
    entries.forEach((entry) => {
      const level =
        typeof entry.level === "string" && entry.level.trim()
          ? entry.level.trim()
          : "Level not set";
      levelNames.add(level);
    });

    return [...levelNames]
      .map((level) => {
        const levelEntries = entries.filter(
          (entry) => (entry.level?.trim() || "Level not set") === level,
        );
        const dates = new Map();
        levelEntries.forEach((entry) => {
          const date =
            typeof entry.entryDate === "string"
              ? entry.entryDate.slice(0, 10)
              : "";
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
          if (!dates.has(date)) dates.set(date, []);
          dates.get(date).push(entry);
        });
        if (!dates.has(today)) dates.set(today, []);

        const dateGroups = [...dates.entries()]
          .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
          .map(([date, dateEntries]) => ({
            date,
            entries: dateEntries.sort((a, b) =>
              String(a.memberName ?? "").localeCompare(
                String(b.memberName ?? ""),
              ),
            ),
            totalMinutes: dateEntries.reduce(
              (total, entry) => total + (Number(entry.studyMinutes) || 0),
              0,
            ),
          }));

        return {
          level,
          entries: levelEntries,
          dateGroups,
          memberCount: new Set(levelEntries.map((entry) => entry.userId)).size,
          totalMinutes: levelEntries.reduce(
            (total, entry) => total + (Number(entry.studyMinutes) || 0),
            0,
          ),
        };
      })
      .sort((a, b) =>
        a.level.localeCompare(b.level, undefined, {
          numeric: true,
          sensitivity: "base",
        }),
      );
  }, [availableLevels, entries, today]);

  if (loading) {
    return (
      <div className="grid min-h-72 place-items-center rounded-2xl border border-[#e5e5e5] bg-white">
        <div className="text-center">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin" />
          <p className="mt-3 text-sm text-[#737373]">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm font-semibold text-red-700">{error}</p>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#737373]">
            {view === "general" ? "All-user reporting" : "Admin account"}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            {view === "general" ? "General analytics" : "Personal analytics"}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e5e5e5] bg-white px-3 py-2 text-xs font-semibold"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="DPF entries"
          value={entries.length}
          detail="Submitted performance forms"
          icon={Activity}
        />
        <MetricCard
          label={view === "general" ? "Members" : "Study time"}
          value={
            view === "general"
              ? totalMembers
              : formatDuration(totalMinutes)
          }
          detail={
            view === "general"
              ? "Including the admin"
              : "Total recorded study time"
          }
          icon={view === "general" ? Users : Clock3}
        />
        <MetricCard
          label={view === "general" ? "Users" : "Courses"}
          value={view === "general" ? uniqueMembers : courseCount}
          detail={
            view === "general"
              ? "Users with submitted DPFs"
              : "Distinct recorded courses"
          }
          icon={view === "general" ? Users : BarChart3}
        />
        <MetricCard
          label="Latest entry"
          value={
            entries.length ? formatDate(entries[0].entryDate) : "No entries"
          }
          detail="Most recent DPF submission"
          icon={BarChart3}
        />
      </div>

      {view === "general" && (
        <GeneralLevelSummaries levelGroups={levelGroups} today={today} />
      )}
    </div>
  );
}
