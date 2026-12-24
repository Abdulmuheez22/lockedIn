import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  ChevronDown,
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

function Distribution({ title, items, emptyText }) {
  const total = items.reduce((sum, [, count]) => sum + count, 0);
  return (
    <section className="rounded-2xl border border-[#eaeaea] bg-white p-5">
      <h3 className="font-semibold">{title}</h3>
      {items.length ? (
        <div className="mt-5 space-y-4">
          {items.map(([label, count]) => (
            <div key={label}>
              <div className="mb-1.5 flex justify-between gap-3 text-xs">
                <span className="font-medium">{label}</span>
                <span className="text-[#737373]">
                  {count} · {total ? Math.round((count / total) * 100) : 0}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#f0f0f0]">
                <div
                  className="h-full rounded-full bg-[#0a0a0a]"
                  style={{ width: `${total ? (count / total) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-[#737373]">{emptyText}</p>
      )}
    </section>
  );
}

export default function AdminAnalyticsDashboard({ view = "personal" }) {
  const [entries, setEntries] = useState([]);
  const [totalMembers, setTotalMembers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [expandedLevel, setExpandedLevel] = useState("");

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
  const methods = countValues(entries, "studyMethods", true);
  const focus = countValues(entries, "focusLevel");
  const understanding = countValues(entries, "understanding");
  const dpfSummaryGroups = useMemo(() => {
    const groups = new Map();
    [...entries]
      .sort((a, b) => b.entryDate.localeCompare(a.entryDate))
      .forEach((entry) => {
        const date = entry.entryDate.slice(0, 10);
        if (!groups.has(date)) groups.set(date, []);
        groups.get(date).push(entry);
      });
    return [...groups.entries()];
  }, [entries]);
  const levelGroups = useMemo(() => {
    const groups = new Map();
    entries.forEach((entry) => {
      const level =
        typeof entry.level === "string" && entry.level.trim()
          ? entry.level.trim()
          : "Level not set";
      if (!groups.has(level)) groups.set(level, []);
      groups.get(level).push(entry);
    });

    return [...groups.entries()]
      .map(([level, levelEntries]) => ({
        level,
        entries: levelEntries,
        memberCount: new Set(levelEntries.map((entry) => entry.userId)).size,
        totalMinutes: levelEntries.reduce(
          (total, entry) => total + (Number(entry.studyMinutes) || 0),
          0,
        ),
      }))
      .sort((a, b) =>
        a.level.localeCompare(b.level, undefined, {
          numeric: true,
          sensitivity: "base",
        }),
      );
  }, [entries]);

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

      {/* <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Distribution
          title="Study methods"
          items={methods}
          emptyText="No study method data yet."
        />
        <Distribution
          title="Focus level"
          items={focus}
          emptyText="No focus data yet."
        />
        <Distribution
          title="Understanding"
          items={understanding}
          emptyText="No understanding data yet."
        />
      </div> */}

      {view === "general" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600">
                Academic breakdown
              </p>
              <h3 className="mt-1 text-xl font-bold tracking-tight text-[#0a0a0a]">
                Analytics by level
              </h3>
              <p className="mt-1 max-w-2xl text-sm leading-5 text-[#737373]">
                Compare participation and study time across levels. Expand a
                level to review its submitted check-ins.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-semibold text-[#525252]">
              <GraduationCap className="h-4 w-4 text-indigo-600" />
              {levelGroups.length}{" "}
              {levelGroups.length === 1 ? "level tracked" : "levels tracked"}
            </span>
          </div>

          {levelGroups.length ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {levelGroups.map((group, index) => {
                const isExpanded = expandedLevel === group.level;
                const levelDetailsId = `level-analytics-${index}`;
                const accentClasses = [
                  "border-t-indigo-500",
                  "border-t-cyan-500",
                  "border-t-emerald-500",
                  "border-t-amber-500",
                ];

                return (
                  <article
                    key={group.level}
                    className={`min-w-0 overflow-hidden rounded-2xl border border-[#e8ebf0] border-t-4 bg-white shadow-[0_8px_30px_-20px_rgba(15,23,42,0.28)] ${
                      accentClasses[index % accentClasses.length]
                    }`}
                  >
                    <div className="p-4 sm:p-5">
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700">
                            <GraduationCap className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#737373]">
                              Level analytics
                            </p>
                            <h4 className="mt-0.5 break-words text-base font-bold tracking-tight text-[#0a0a0a]">
                              {group.level}
                            </h4>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#f5f6f8] px-2.5 py-1 text-[10px] font-semibold text-[#525252]">
                          {group.entries.length}{" "}
                          {group.entries.length === 1 ? "entry" : "entries"}
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-3 gap-2">
                        {[
                          {
                            label: "Members",
                            value: group.memberCount,
                          },
                          {
                            label: "Submissions",
                            value: group.entries.length,
                          },
                          {
                            label: "Study time",
                            value: formatDuration(group.totalMinutes),
                          },
                        ].map((metric) => (
                          <div
                            key={metric.label}
                            className="min-w-0 rounded-xl border border-[#edf0f3] bg-[#fafbfc] px-2.5 py-3 sm:px-3"
                          >
                            <p className="truncate text-[9px] font-bold uppercase tracking-wide text-[#737373] sm:text-[10px]">
                              {metric.label}
                            </p>
                            <p className="mt-1 break-words text-sm font-bold tabular-nums text-[#0a0a0a] sm:text-base">
                              {metric.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={levelDetailsId}
                        onClick={() =>
                          setExpandedLevel(isExpanded ? "" : group.level)
                        }
                        className="mt-4 inline-flex min-h-10 w-full items-center justify-between rounded-xl border border-[#e5e7eb] px-3.5 py-2.5 text-xs font-semibold text-[#404040] transition hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      >
                        <span>
                          {isExpanded ? "Hide level details" : "Expand level details"}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>

                    {isExpanded && (
                      <div
                        id={levelDetailsId}
                        className="border-t border-[#edf0f3] bg-[#fafbfc] p-4 sm:p-5"
                      >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <h5 className="text-xs font-bold text-[#262626]">
                            Submitted check-ins
                          </h5>
                          <span className="text-[10px] font-medium text-[#737373]">
                            Most recent first
                          </span>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {group.entries.map((entry) => (
                            <article
                              key={entry.id}
                              className="min-w-0 rounded-xl border border-[#e8ebf0] bg-white p-3.5"
                            >
                              <div className="flex min-w-0 items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="break-words text-xs font-bold text-[#0a0a0a]">
                                    {entry.memberName || "Member"}
                                  </p>
                                  <p className="mt-1 break-words text-[10px] leading-4 text-[#737373]">
                                    {formatDate(entry.entryDate)}
                                    {entry.department
                                      ? ` · ${entry.department}`
                                      : ""}
                                  </p>
                                </div>
                                <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold tabular-nums text-slate-700">
                                  {formatDuration(entry.studyMinutes)}
                                </span>
                              </div>
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {entry.focusLevel && (
                                  <span className="rounded-full bg-indigo-50 px-2 py-1 text-[9px] font-semibold text-indigo-700">
                                    Focus: {entry.focusLevel}
                                  </span>
                                )}
                                {entry.understanding && (
                                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                                    Understanding: {entry.understanding}
                                  </span>
                                )}
                              </div>
                              {Array.isArray(entry.coursesStudied) &&
                                entry.coursesStudied.length > 0 && (
                                  <p className="mt-3 break-words text-[10px] leading-4 text-[#525252]">
                                    <span className="font-semibold text-[#262626]">
                                      Studied:
                                    </span>{" "}
                                    {entry.coursesStudied.join(", ")}
                                  </p>
                                )}
                            </article>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#dfe3e8] bg-white px-5 py-10 text-center">
              <GraduationCap className="mx-auto h-8 w-8 text-[#a3a3a3]" />
              <p className="mt-3 text-sm font-semibold text-[#404040]">
                No level analytics yet
              </p>
              <p className="mt-1 text-xs text-[#737373]">
                Level breakdowns will appear once members submit a DPF.
              </p>
            </div>
          )}
        </section>
      )}

      {view === "general" && (
        <section className="overflow-hidden rounded-2xl border border-[#eaeaea] bg-white">
          <div className="border-b border-[#eaeaea] px-5 py-4">
            <h3 className="font-semibold">User DPF summary</h3>
            <p className="mt-1 text-xs text-[#737373]">
              DPF submissions grouped by entry date.
            </p>
          </div>
          {dpfSummaryGroups.length ? (
            <div className="divide-y divide-[#efefef]">
              {dpfSummaryGroups.map(([date, dateEntries]) => (
                <section key={date}>
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#fafafa] px-5 py-3">
                    <h4 className="text-xs font-semibold text-[#404040]">
                      {formatDate(date)}
                    </h4>
                    <p className="text-[10px] text-[#737373]">
                      {dateEntries.length}{" "}
                      {dateEntries.length === 1 ? "submission" : "submissions"}{" "}
                      ·{" "}
                      {formatDuration(
                        dateEntries.reduce(
                          (total, entry) =>
                            total + (Number(entry.studyMinutes) || 0),
                          0,
                        ),
                      )}{" "}
                      study time
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] border-collapse text-left text-xs">
                      <thead className="text-[10px] uppercase tracking-wide text-[#737373]">
                        <tr>
                          <th className="px-4 py-3 font-semibold">User</th>
                          <th className="px-4 py-3 font-semibold">
                            Study time
                          </th>
                          <th className="px-4 py-3 font-semibold">Courses</th>
                          <th className="px-4 py-3 font-semibold">
                            Study methods
                          </th>
                          <th className="px-4 py-3 font-semibold">
                            Techniques
                          </th>
                          <th className="px-4 py-3 font-semibold">Focus</th>
                          <th className="px-4 py-3 font-semibold">
                            Understanding
                          </th>
                          <th className="px-4 py-3 font-semibold">
                            Challenge
                          </th>
                          <th className="px-4 py-3 font-semibold">
                            Emotional state
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#efefef]">
                        {dateEntries.map((entry) => (
                          <tr key={entry.id} className="align-top">
                            <td className="px-4 py-3">
                              <p className="font-semibold text-[#0a0a0a]">
                                {entry.memberName || "User"}
                              </p>
                              <p className="mt-1 text-[10px] text-[#737373]">
                                {[entry.role, entry.department, entry.level]
                                  .filter(Boolean)
                                  .join(" · ") || "Member details unavailable"}
                              </p>
                            </td>
                            <td className="px-4 py-3 font-medium">
                              {formatDuration(entry.studyMinutes)}
                            </td>
                            <td className="px-4 py-3">
                              {Array.isArray(entry.coursesStudied) &&
                              entry.coursesStudied.length
                                ? entry.coursesStudied.join(", ")
                                : "—"}
                            </td>
                            <td className="px-4 py-3">
                              {Array.isArray(entry.studyMethods) &&
                              entry.studyMethods.length
                                ? entry.studyMethods.join(", ")
                                : "—"}
                            </td>
                            <td className="px-4 py-3">
                              {Array.isArray(entry.studyTechniques) &&
                              entry.studyTechniques.length
                                ? entry.studyTechniques.join(", ")
                                : "—"}
                            </td>
                            <td className="px-4 py-3">
                              {entry.focusLevel || "—"}
                            </td>
                            <td className="px-4 py-3">
                              {entry.understanding || "—"}
                            </td>
                            <td className="px-4 py-3">
                              {entry.challengeFaced || "—"}
                            </td>
                            <td className="px-4 py-3">
                              {entry.emotionalState || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <p className="px-5 py-8 text-sm text-[#737373]">
              No member DPF submissions yet.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
