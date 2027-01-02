import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Crown, Flame, Medal, RefreshCw } from "lucide-react";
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

const PODIUM_BADGE_STYLES = [
  "h-11 w-11 border-amber-300 bg-gradient-to-br from-amber-100 via-amber-300 to-amber-600 text-amber-950 shadow-[0_6px_18px_rgba(217,119,6,0.32)] ring-2 ring-amber-200/70",
  "h-10 w-10 border-slate-300 bg-gradient-to-br from-slate-50 via-slate-200 to-slate-400 text-slate-800 shadow-[0_5px_14px_rgba(100,116,139,0.25)]",
  "h-10 w-10 border-orange-300 bg-gradient-to-br from-orange-100 via-orange-300 to-amber-700 text-orange-950 shadow-[0_5px_14px_rgba(194,65,12,0.25)]",
];
const PODIUM_ROW_STYLES = [
  "bg-amber-50/50 hover:bg-amber-50",
  "bg-slate-50/50 hover:bg-slate-50",
  "bg-orange-50/40 hover:bg-orange-50/70",
];

function RankBadge({ rank }) {
  const PodiumIcon = rank === 1 ? Crown : Medal;

  if (rank > 3) {
    return (
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f5f5f5] text-xs font-bold tabular-nums text-[#0a0a0a]">
        {rank}
      </span>
    );
  }

  return (
    <span
      aria-label={`Rank ${rank}`}
      className={`relative grid place-items-center rounded-2xl border ${PODIUM_BADGE_STYLES[rank - 1]}`}
    >
      <PodiumIcon
        className={rank === 1 ? "h-5 w-5" : "h-[18px] w-[18px]"}
        strokeWidth={2.25}
        aria-hidden="true"
      />
      <span className="absolute -bottom-1 -right-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border border-white bg-white px-1 text-[9px] font-extrabold leading-none text-[#0a0a0a] shadow-sm">
        {rank}
      </span>
    </span>
  );
}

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

export default function LeaderboardDashboard({ userLevel, currentUserId }) {
  const reduceMotion = useReducedMotion() ?? false;
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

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
      const userId = String(entry.userId);
      if (!grouped.has(userId)) {
        grouped.set(userId, {
          userId,
          memberName: entry.memberName,
          level: entry.level,
          entries: [],
        });
      }
      if (entry.id != null) {
        grouped.get(userId).entries.push(entry);
      }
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
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0a0a0a]">
            {userLevel ? `${userLevel} Leaderboard` : "Leaderboard"}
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
                Compare study time and streaks across your circle.
              </p>
            </div>

            {members.length ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#eaeaea] bg-[#fafafa] text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                      <th scope="col" className="px-2 py-3 sm:px-4 sm:pl-5">
                        #
                      </th>
                      <th scope="col" className="px-2 py-3 sm:px-3">
                        Member
                      </th>
                      <th scope="col" className="px-2 py-3 text-right sm:px-3">
                        Points
                      </th>
                      <th
                        scope="col"
                        className="hidden px-3 py-3 text-right md:table-cell"
                      >
                        Total study time
                      </th>
                      <th scope="col" className="px-2 py-3 text-right sm:px-3">
                        Streak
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
                      const isCurrentUser =
                        currentUserId != null &&
                        String(member.userId) === String(currentUserId);
                      return (
                        <motion.tr
                          key={member.userId}
                          variants={rowVariants}
                          className={`transition-colors ${
                            isCurrentUser
                              ? "bg-emerald-50/70 hover:bg-emerald-50"
                              : PODIUM_ROW_STYLES[index] || "hover:bg-[#fafafa]"
                          }`}
                        >
                          <td className="px-2 py-3.5 align-middle sm:px-4 sm:pl-5">
                            <RankBadge rank={index + 1} />
                          </td>

                          <td className="max-w-[180px] px-2 py-3.5 align-middle sm:max-w-none sm:px-3">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <p className="truncate font-semibold text-[#0a0a0a]">
                                {member.memberName || "User"}
                              </p>
                              {isCurrentUser && (
                                <span className="shrink-0 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-800">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="mt-1 truncate text-[11px] font-medium text-[#525252]">
                              {member.level || "Level unavailable"}
                            </p>
                            <p className="mt-0.5 text-[10px] text-[#737373] md:hidden sm:text-[11px] tabular-nums">
                              Study time: {formatDuration(member.totalMinutes)}
                            </p>
                            <p className="mt-0.5 hidden text-[11px] text-[#737373] md:block tabular-nums">
                              {member.entries.length}{" "}
                              {member.entries.length === 1
                                ? "submission"
                                : "submissions"}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-2 py-3.5 text-right align-middle font-bold text-[#0a0a0a] tabular-nums sm:px-3">
                            {member.totalPoints}
                          </td>

                          <td className="hidden whitespace-nowrap px-3 py-3.5 text-right align-middle text-xs font-medium text-[#737373] md:table-cell tabular-nums">
                            {formatDuration(member.totalMinutes)}
                          </td>

                          <td className="px-1.5 py-3.5 text-right align-middle sm:px-3">
                            <span
                              aria-label={`${member.currentStreak} ${
                                member.currentStreak === 1 ? "day" : "days"
                              } streak`}
                              className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[#eaeaea] bg-white/80 px-1.5 py-1 text-[10px] font-semibold text-[#0a0a0a] tabular-nums sm:gap-1.5 sm:px-2.5 sm:text-xs"
                            >
                              <Flame
                                className="h-3 w-3 shrink-0 text-amber-500 sm:h-3.5 sm:w-3.5"
                                aria-hidden="true"
                              />
                              <span className="sm:hidden">
                                {member.currentStreak}d
                              </span>
                              <span className="hidden sm:inline">
                                {member.currentStreak}{" "}
                                {member.currentStreak === 1 ? "day" : "days"}
                              </span>
                            </span>
                          </td>
                        </motion.tr>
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