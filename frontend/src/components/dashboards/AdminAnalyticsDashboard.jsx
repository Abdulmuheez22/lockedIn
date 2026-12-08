import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Clock3,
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

const getTodayKey = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const shiftDateKey = (key, days) => {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const getCurrentStreak = (entries) => {
  const dates = new Set(entries.map((entry) => entry.entryDate.slice(0, 10)));
  let date = getTodayKey();
  if (!dates.has(date)) date = shiftDateKey(date, -1);

  let streak = 0;
  while (dates.has(date)) {
    streak += 1;
    date = shiftDateKey(date, -1);
  }
  return streak;
};

const summarizeMembers = (entries) => {
  const members = new Map();
  entries.forEach((entry) => {
    if (!members.has(entry.userId)) {
      members.set(entry.userId, {
        userId: entry.userId,
        memberName: entry.memberName,
        role: entry.role,
        level: entry.level,
        department: entry.department,
        entries: [],
      });
    }
    members.get(entry.userId).entries.push(entry);
  });

  return [...members.values()]
    .map((member) => {
      const sortedEntries = [...member.entries].sort((a, b) =>
        b.entryDate.localeCompare(a.entryDate),
      );
      const totalMinutes = sortedEntries.reduce(
        (total, entry) => total + (Number(entry.studyMinutes) || 0),
        0,
      );
      const latestEntry = sortedEntries[0];
      return {
        ...member,
        entries: sortedEntries,
        latestEntry,
        totalMinutes,
        averageMinutes: totalMinutes / sortedEntries.length,
        currentStreak: getCurrentStreak(sortedEntries),
      };
    })
    .sort((a, b) => a.memberName.localeCompare(b.memberName));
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
  const memberSummaries = useMemo(() => summarizeMembers(entries), [entries]);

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
          label="Study time"
          value={formatDuration(totalMinutes)}
          detail="Total recorded study time"
          icon={Clock3}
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

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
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
      </div>

      {view === "general" && (
        <>
          <section className="overflow-hidden rounded-2xl border border-[#eaeaea] bg-white">
            <div className="border-b border-[#eaeaea] px-5 py-4">
              <h3 className="font-semibold">User DPF summary</h3>
              <p className="mt-1 text-xs text-[#737373]">
                One row per user with DPF submissions. Category values show
                each user&apos;s latest entry.
              </p>
            </div>
            {memberSummaries.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1150px] border-collapse text-left text-xs">
                  <thead className="bg-[#fafafa] text-[10px] uppercase tracking-wide text-[#737373]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">User</th>
                      <th className="px-4 py-3 font-semibold">DPF entries</th>
                      <th className="px-4 py-3 font-semibold">Current streak</th>
                      <th className="px-4 py-3 font-semibold">Total study time</th>
                      <th className="px-4 py-3 font-semibold">Average study time</th>
                      <th className="px-4 py-3 font-semibold">Understanding</th>
                      <th className="px-4 py-3 font-semibold">Focus level</th>
                      <th className="px-4 py-3 font-semibold">Study technique</th>
                      <th className="px-4 py-3 font-semibold">Challenge reported</th>
                      <th className="px-4 py-3 font-semibold">Emotional state</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efefef]">
                    {memberSummaries.map((member) => (
                      <tr key={member.userId} className="align-top">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#0a0a0a]">
                            {member.memberName || "User"}
                          </p>
                          <p className="mt-1 text-[10px] text-[#737373]">
                            {[member.role, member.department, member.level]
                              .filter(Boolean)
                              .join(" · ") || "Member details unavailable"}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {member.entries.length}
                        </td>
                        <td className="px-4 py-3">
                          {member.currentStreak}{" "}
                          {member.currentStreak === 1 ? "day" : "days"}
                        </td>
                        <td className="px-4 py-3">
                          {formatDuration(member.totalMinutes)}
                        </td>
                        <td className="px-4 py-3">
                          {formatDuration(member.averageMinutes)}
                        </td>
                        <td className="px-4 py-3">
                          {member.latestEntry.understanding || "—"}
                        </td>
                        <td className="px-4 py-3">
                          {member.latestEntry.focusLevel || "—"}
                        </td>
                        <td className="px-4 py-3">
                          {Array.isArray(member.latestEntry.studyTechniques) &&
                          member.latestEntry.studyTechniques.length
                            ? member.latestEntry.studyTechniques.join(", ")
                            : "—"}
                        </td>
                        <td className="px-4 py-3">
                          {member.latestEntry.challengeFaced || "—"}
                        </td>
                        <td className="px-4 py-3">
                          {member.latestEntry.emotionalState || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-5 py-8 text-sm text-[#737373]">
                No member DPF submissions yet.
              </p>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-[#eaeaea] bg-white">
            <div className="border-b border-[#eaeaea] px-5 py-4">
              <h3 className="font-semibold">Recent user submissions</h3>
            </div>
            {entries.length ? (
              <div className="divide-y divide-[#efefef]">
                {entries.slice(0, 10).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        {entry.memberName || "User"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#737373]">
                        {entry.role || "User"} ·{" "}
                        {entry.department || "Department unavailable"} ·{" "}
                        {entry.level || "Level unavailable"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        {formatDuration(entry.studyMinutes)}
                      </p>
                      <p className="mt-0.5 text-xs text-[#737373]">
                        {formatDate(entry.entryDate)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-5 py-8 text-sm text-[#737373]">
                No member DPF submissions yet.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
