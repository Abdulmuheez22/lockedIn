import { Fragment, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Flame, RefreshCw } from "lucide-react";
import { fetchLeaderboardEntries } from "../../services/api.services.js";
import {
  calculateUserPoints,
  getDailyStudyPoints,
} from "../../utils/calculatePoints.js";

const formatDuration = (minutes = 0) => {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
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
  const dates = new Set(
    entries
      .map((entry) =>
        typeof entry?.entryDate === "string" ? entry.entryDate.slice(0, 10) : "",
      )
      .filter((key) => /^\d{4}-\d{2}-\d{2}$/.test(key)),
  );

  let date = getTodayKey();
  if (!dates.has(date)) date = shiftDateKey(date, -1);

  let streak = 0;
  while (dates.has(date)) {
    streak += 1;
    date = shiftDateKey(date, -1);
  }
  return streak;
};

const getDailyBreakdown = (entries) => {
  const days = new Map();
  entries.forEach((entry) => {
    const date =
      typeof entry?.entryDate === "string" ? entry.entryDate.slice(0, 10) : "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;

    const day = days.get(date) ?? { date, minutes: 0, entries: 0 };
    const minutes = Number(entry.studyMinutes);
    if (Number.isFinite(minutes) && minutes >= 0) day.minutes += minutes;
    day.entries += 1;
    days.set(date, day);
  });

  return [...days.values()]
    .map((day) => ({ ...day, points: getDailyStudyPoints(day.minutes) }))
    .sort((a, b) => b.date.localeCompare(a.date));
};

function LeaderboardDetailsRow({ member, isOpen, reduceMotion, colSpan }) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-0">
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id={`leaderboard-details-${member.userId}`}
              initial={reduceMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div className="border-t border-[#eaeaea] bg-[#fafafa] px-4 py-4 sm:px-5">
                <div className="grid gap-3 text-xs sm:grid-cols-3">
                  <p className="text-[#404040]">
                    <span className="font-semibold text-[#0a0a0a]">
                      {member.entries.length}
                    </span>{" "}
                    DPF {member.entries.length === 1 ? "submission" : "submissions"}
                  </p>
                  <p className="text-[#404040]">
                    <span className="font-semibold text-[#0a0a0a]">
                      {member.totalStudyPoints}
                    </span>{" "}
                    total study points
                  </p>
                  <p className="text-[#404040]">
                    <span className="font-semibold text-[#0a0a0a]">
                      {formatDuration(member.totalMinutes)}
                    </span>{" "}
                    total study time
                  </p>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {member.dailyBreakdown.map((day) => (
                    <div
                      key={day.date}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#eaeaea] bg-white px-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#0a0a0a]">
                          {formatDate(day.date)}
                        </p>
                        <p className="mt-1 text-[#737373]">
                          {day.entries} {day.entries === 1 ? "entry" : "entries"} ·{" "}
                          {formatDuration(day.minutes)}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold text-[#0a0a0a] tabular-nums">
                        {day.points} {day.points === 1 ? "pt" : "pts"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </td>
    </tr>
  );
}

function LeaderboardSkeleton({ reduceMotion }) {
  return (
    <motion.div
      key="leaderboard-skeleton"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.18 }}
      role="status"
      aria-label="Loading DPF leaderboard"
      className="overflow-hidden rounded-2xl border border-[#eaeaea] bg-white"
    >
      <div className="border-b border-[#eaeaea] px-5 py-4">
        <div className="h-4 w-48 rounded bg-[#ededed]" />
        <div className="mt-2 h-3 w-72 max-w-full rounded bg-[#f2f2f2]" />
      </div>
      <div className="divide-y divide-[#efefef]">
        {[1, 2, 3, 4, 5].map((row) => (
          <div
            key={row}
            className="flex items-center justify-between gap-4 px-4 py-4 sm:px-5"
          >
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 shrink-0 rounded-lg bg-[#f0f0f0]" />
              <div className="space-y-2">
                <div className="h-3 w-32 rounded bg-[#ededed]" />
                <div className="h-2.5 w-24 rounded bg-[#f2f2f2]" />
              </div>
            </div>
            <div className="hidden h-4 w-14 rounded bg-[#f0f0f0] sm:block" />
            <div className="hidden h-4 w-16 rounded bg-[#f0f0f0] md:block" />
            <div className="h-6 w-16 rounded-full bg-[#f0f0f0]" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default function LeaderboardDashboard() {
  const reduceMotion = useReducedMotion() ?? false;
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [expandedUserId, setExpandedUserId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadLeaderboard = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await fetchLeaderboardEntries({
          signal: controller.signal,
        });
        if (!Array.isArray(result?.entries)) {
          throw new Error("The leaderboard response was invalid.");
        }
        if (!controller.signal.aborted) {
          setEntries(result.entries);
        }
      } catch (requestError) {
        if (controller.signal.aborted || requestError?.name === "CanceledError") {
          return;
        }
        setError(
          requestError?.response?.data?.message ||
            requestError?.message ||
            "Unable to load the leaderboard.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadLeaderboard();
    return () => controller.abort();
  }, [reloadKey]);

  const members = useMemo(() => {
    const grouped = new Map();
    entries.forEach((entry) => {
      if (!entry?.userId) return;
      if (!grouped.has(entry.userId)) {
        grouped.set(entry.userId, {
          userId: entry.userId,
          memberName: entry.memberName,
          entries: [],
        });
      }
      grouped.get(entry.userId).entries.push(entry);
    });

    return [...grouped.values()]
      .map((member) => {
        const sortedEntries = [...member.entries].sort((a, b) =>
          String(b?.entryDate ?? "").localeCompare(String(a?.entryDate ?? "")),
        );
        const dailyBreakdown = getDailyBreakdown(sortedEntries);
        const totalStudyPoints = dailyBreakdown.reduce(
          (total, day) => total + day.points,
          0,
        );
        const totalMinutes = sortedEntries.reduce(
          (total, entry) => total + (Number(entry.studyMinutes) || 0),
          0,
        );

        return {
          ...member,
          entries: sortedEntries,
          dailyBreakdown,
          totalPoints: calculateUserPoints(sortedEntries),
          totalStudyPoints,
          totalMinutes,
          currentStreak: getCurrentStreak(sortedEntries),
        };
      })
      .sort(
        (a, b) =>
          b.totalPoints - a.totalPoints ||
          b.totalStudyPoints - a.totalStudyPoints ||
          String(a.userId).localeCompare(String(b.userId)),
      );
  }, [entries]);

  const rowVariants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 6 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.2, ease: "easeOut" },
    },
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#737373]">
            
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0a0a0a]">
            Leaderboard
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e5e5e5] bg-white px-3.5 py-2 text-xs font-semibold text-[#0a0a0a] transition hover:bg-[#fafafa] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <LeaderboardSkeleton key="loading" reduceMotion={reduceMotion} />
        ) : error ? (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-5"
          >
            <p className="text-sm font-semibold text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0a0a0a] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1f1f1f]"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </motion.div>
        ) : (
          <motion.section
            key="leaderboard"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className="overflow-hidden rounded-2xl border border-[#eaeaea] bg-white"
          >
            <div className="border-b border-[#eaeaea] px-4 py-4 sm:px-5">
              <h3 className="text-sm font-semibold text-[#0a0a0a]">
                DPF points leaderboard
              </h3>
              <p className="mt-1 text-xs text-[#737373]">
                Total points combine DPF submissions and daily study points.
                Select a member row to inspect daily study logs.
              </p>
            </div>

            {members.length ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#eaeaea] bg-[#fafafa] text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                      <th scope="col" className="px-4 py-3 sm:pl-5">
                        #
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Member
                      </th>
                      <th scope="col" className="px-3 py-3 text-right">
                        Points
                      </th>
                      <th
                        scope="col"
                        className="hidden px-3 py-3 text-right sm:table-cell"
                      >
                        Total study points
                      </th>
                      <th
                        scope="col"
                        className="hidden px-3 py-3 text-right md:table-cell"
                      >
                        Study time
                      </th>
                      <th scope="col" className="px-3 py-3 text-right">
                        Streak
                      </th>
                      <th
                        scope="col"
                        className="py-3 pl-2 pr-4 text-right sm:pr-5"
                      >
                        <span className="sr-only">Details</span>
                      </th>
                    </tr>
                  </thead>

                  <motion.tbody
                    variants={{
                      hidden: {},
                      visible: {
                        transition: {
                          staggerChildren: reduceMotion ? 0 : 0.045,
                        },
                      },
                    }}
                    initial="hidden"
                    animate="visible"
                    className="divide-y divide-[#efefef] text-sm"
                  >
                    {members.map((member, index) => {
                      const isOpen = expandedUserId === member.userId;

                      return (
                        <Fragment key={member.userId}>
                          <motion.tr
                            variants={rowVariants}
                            className={`transition-colors ${
                              isOpen ? "bg-[#fafafa]/80" : "hover:bg-[#fafafa]"
                            }`}
                          >
                            <td className="px-4 py-3.5 align-middle sm:pl-5">
                              <span
                                className={`grid h-8 w-8 place-items-center rounded-lg border text-xs font-bold tabular-nums ${
                                  index === 0
                                    ? "border-amber-300 bg-gradient-to-br from-amber-200 to-yellow-400 text-amber-950 shadow-sm"
                                    : index === 1
                                      ? "border-slate-300 bg-gradient-to-br from-slate-100 to-slate-300 text-slate-800 shadow-sm"
                                      : index === 2
                                        ? "border-orange-300 bg-gradient-to-br from-orange-200 to-amber-500 text-orange-950 shadow-sm"
                                        : "border-transparent bg-[#f5f5f5] text-[#0a0a0a]"
                                }`}
                              >
                                {index + 1}
                              </span>
                            </td>

                            <td className="max-w-[180px] px-3 py-3.5 align-middle sm:max-w-none">
                              <p className="truncate font-semibold text-[#0a0a0a]">
                                {member.memberName || "User"}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#737373] sm:hidden tabular-nums">
                                {member.totalStudyPoints} study pts ·{" "}
                                {formatDuration(member.totalMinutes)}
                              </p>
                              <p className="mt-0.5 hidden text-[11px] text-[#737373] sm:block tabular-nums">
                                {member.entries.length}{" "}
                                {member.entries.length === 1
                                  ? "submission"
                                  : "submissions"}
                              </p>
                            </td>

                            <td className="px-3 py-3.5 text-right align-middle font-bold text-[#0a0a0a] tabular-nums">
                              {member.totalPoints}
                            </td>

                            <td className="hidden px-3 py-3.5 text-right align-middle font-semibold text-[#404040] sm:table-cell tabular-nums">
                              {member.totalStudyPoints}
                            </td>

                            <td className="hidden px-3 py-3.5 text-right align-middle text-xs font-medium text-[#737373] md:table-cell tabular-nums">
                              {formatDuration(member.totalMinutes)}
                            </td>

                            <td className="px-3 py-3.5 text-right align-middle">
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#eaeaea] bg-[#fafafa] px-2.5 py-1 text-xs font-semibold text-[#0a0a0a] tabular-nums">
                                <Flame className="h-3.5 w-3.5 text-amber-500" />
                                {member.currentStreak}{" "}
                                {member.currentStreak === 1 ? "day" : "days"}
                              </span>
                            </td>

                            <td className="py-3.5 pl-2 pr-4 text-right align-middle sm:pr-5">
                              <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-controls={`leaderboard-details-${member.userId}`}
                                aria-label={
                                  isOpen
                                    ? `Collapse details for ${member.memberName || "User"}`
                                    : `Expand details for ${member.memberName || "User"}`
                                }
                                onClick={() =>
                                  setExpandedUserId(isOpen ? null : member.userId)
                                }
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#737373] transition hover:border-[#e5e5e5] hover:bg-white hover:text-[#0a0a0a]"
                              >
                                <motion.span
                                  animate={{ rotate: isOpen ? 180 : 0 }}
                                  transition={{
                                    duration: reduceMotion ? 0 : 0.18,
                                  }}
                                  className="grid place-items-center"
                                >
                                  <ChevronDown className="h-4 w-4" />
                                </motion.span>
                              </button>
                            </td>
                          </motion.tr>

                          <LeaderboardDetailsRow
                            member={member}
                            isOpen={isOpen}
                            reduceMotion={reduceMotion}
                            colSpan={7}
                          />
                        </Fragment>
                      );
                    })}
                  </motion.tbody>
                </table>
              </div>
            ) : (
              <p className="px-5 py-8 text-sm text-[#737373]">
                No DPF submissions available for the leaderboard.
              </p>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}