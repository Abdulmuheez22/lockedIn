import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  RefreshCw,
} from "lucide-react";
import { fetchDpfAnalytics } from "../../services/api.services.js";

const timeRanges = [
  //   { value: "7d", label: "7 days", days: 7 },
  //   { value: "30d", label: "30 days", days: 30 },
  //   { value: "all", label: "All time", days: null },
];

const dateKey = (date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;

const shiftDateKey = (key, days) => {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return dateKey(date);
};

const getTodayKey = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const formatDuration = (minutes) => {
  const totalMinutes = Math.round(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const remainder = totalMinutes % 60;

  if (hours && remainder) return `${hours}h ${remainder}m`;
  if (hours) return `${hours}h`;
  return `${remainder}m`;
};

const getStudyTimeTrend = (entries) => {
  const minutesByDate = new Map();
  entries.forEach((entry) => {
    const date =
      typeof entry.entryDate === "string" ? entry.entryDate.slice(0, 10) : "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    minutesByDate.set(
      date,
      (minutesByDate.get(date) ?? 0) + (Number(entry.studyMinutes) || 0),
    );
  });

  const latestDate = [...minutesByDate.keys()].sort().at(-1);
  if (!latestDate) return [];

  return Array.from({ length: 14 }, (_, index) => {
    const date = shiftDateKey(latestDate, index - 13);
    return { date, minutes: minutesByDate.get(date) ?? 0 };
  });
};

function StudyTimeTrend({ data }) {
  const width = 720;
  const height = 180;
  const maxMinutes = Math.max(...data.map((point) => point.minutes), 60);
  const yMax = Math.ceil(maxMinutes / 60) * 60;
  const points = data.map((point, index) => ({
    ...point,
    x: (width * index) / (data.length - 1),
    y: height - (point.minutes / yMax) * height,
  }));
  const linePath = points
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
    )
    .join(" ");
  const areaPath = `${linePath} L ${points.at(-1).x} ${height} L ${points[0].x} ${height} Z`;
  const dateLabel = (date) =>
    new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
  const xLabelIndexes = [0, 4, 9, 13];

  return (
    <figure className="rounded-3xl border border-[#eaeaea] bg-white p-4 shadow-xs sm:p-7">
      <figcaption className="mb-5">
        <h3 className="text-base font-bold tracking-tight text-[#0a0a0a]">
          Daily study time
        </h3>
        <p className="mt-1 text-sm leading-5 text-[#525252]">
          Study minutes per day across the latest 14-day window ending{" "}
          {dateLabel(data.at(-1).date)}.
        </p>
      </figcaption>
      <div className="grid min-w-0 grid-cols-[3.5rem_minmax(0,1fr)] gap-x-2">
        <div
          aria-hidden="true"
          className="flex h-40 flex-col justify-between text-right text-xs font-medium leading-none text-[#525252] sm:h-52"
        >
          <span>{formatDuration(yMax)}</span>
          <span>{formatDuration(yMax / 2)}</span>
          <span>0m</span>
        </div>
        <svg
          className="h-40 w-full overflow-visible sm:h-52"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Area line chart of daily study time over the latest 14-day window"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="study-time-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((fraction) => {
            const y = height * fraction;
            return (
              <g key={fraction}>
                <line
                  x1="0"
                  x2={width}
                  y1={y}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeDasharray="4 5"
                />
              </g>
            );
          })}
          <path d={areaPath} fill="url(#study-time-area)" />
          <path
            d={linePath}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          {points.map((point) => (
            <circle
              key={point.date}
              cx={point.x}
              cy={point.y}
              r="3.5"
              fill="#fff"
              stroke="#4f46e5"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            >
              <title>
                {dateLabel(point.date)}: {formatDuration(point.minutes)}
              </title>
            </circle>
          ))}
        </svg>
        <div
          aria-hidden="true"
          className="col-start-2 grid grid-cols-4 pt-2 text-[11px] font-medium text-[#525252] sm:text-xs"
        >
          {xLabelIndexes.map((index, labelIndex) => (
            <span
              key={points[index].date}
              className={
                labelIndex === 0
                  ? "text-left"
                  : labelIndex === xLabelIndexes.length - 1
                    ? "text-right"
                    : "text-center"
              }
            >
              {dateLabel(points[index].date)}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

const getCurrentStreak = (entries) => {
  const dates = new Set(entries.map((entry) => entry.entryDate));
  let currentDate = getTodayKey();

  if (!dates.has(currentDate)) currentDate = shiftDateKey(currentDate, -1);

  let streak = 0;
  while (dates.has(currentDate)) {
    streak += 1;
    currentDate = shiftDateKey(currentDate, -1);
  }
  return streak;
};

const getValueCounts = (entries, field, isArray = false) => {
  const counts = new Map();

  entries.forEach((entry) => {
    const rawValues = entry[field];
    const values = isArray
      ? [...new Set(Array.isArray(rawValues) ? rawValues : [])]
      : [rawValues];

    values.filter(Boolean).forEach((value) => {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    });
  });

  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  return [...counts.entries()]
    .map(([label, count]) => ({
      label,
      count,
      percent: total ? (count / total) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
};

function MetricCard({ title, value, caption, icon }) {
  return (
    <div className="group rounded-3xl border border-[#eaeaea] bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-[#737373]">{title}</p>
        <span className="rounded-xl bg-[#f5f5f5] p-2 text-[#0a0a0a] transition-transform duration-200 ease-out group-hover:scale-110 group-hover:-rotate-6">
          {icon}
        </span>
      </div>
      <p className="mt-4 text-2xl font-extrabold tracking-tight text-[#0a0a0a]">
        {value}
      </p>
      <p className="mt-1 text-[11px] text-[#737373]">{caption}</p>
    </div>
  );
}

function DistributionPanel({ title, subtitle, items, emptyText }) {
  return (
    <section className="rounded-3xl border border-[#eaeaea] bg-white p-5 sm:p-7 shadow-xs">
      <div className="mb-5">
        <h3 className="text-base font-bold tracking-tight text-[#0a0a0a]">
          {title}
        </h3>
        {subtitle && <p className="mt-1 text-xs text-[#737373]">{subtitle}</p>}
      </div>
      {items.length ? (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.label}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-[#0a0a0a]">
                  {item.label}
                </span>
                <span className="shrink-0 text-[#737373]">
                  {item.count} {item.count === 1 ? "entry" : "entries"} ·{" "}
                  {Math.round(item.percent)}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#f0f0f0]">
                <div
                  className="h-full rounded-full bg-[#0a0a0a]"
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-[#737373]">{emptyText}</p>
      )}
    </section>
  );
}

export default function MemberAnalyticsDashboard({ userData }) {
  const [timeRange, setTimeRange] = useState("7d");
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadAnalytics = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetchDpfAnalytics();
        if (isMounted) {
          setEntries(Array.isArray(response?.entries) ? response.entries : []);
        }
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError?.response?.data?.message ||
              requestError?.message ||
              "Unable to load your DPF analytics.",
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadAnalytics();
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const range = timeRanges.find((item) => item.value === timeRange);
  const cutoffDate = range?.days
    ? shiftDateKey(getTodayKey(), -(range.days - 1))
    : null;
  const filteredEntries = entries.filter(
    (entry) => !cutoffDate || entry.entryDate >= cutoffDate,
  );
  const totalMinutes = filteredEntries.reduce(
    (total, entry) => total + entry.studyMinutes,
    0,
  );
  const averageMinutes = filteredEntries.length
    ? totalMinutes / filteredEntries.length
    : 0;
  const currentStreak = getCurrentStreak(entries);
  const courses = getValueCounts(filteredEntries, "coursesStudied", true).slice(
    0,
    6,
  );
  const challenges = getValueCounts(filteredEntries, "challengeFaced");
  const methods = getValueCounts(filteredEntries, "studyMethods", true);
  const techniques = getValueCounts(
    filteredEntries,
    "studyTechniques",
    true,
  ).slice(0, 6);
  const focusLevels = getValueCounts(filteredEntries, "focusLevel");
  const emotionalStates = getValueCounts(filteredEntries, "emotionalState");
  const understandingLevels = getValueCounts(filteredEntries, "understanding");
  const studyTimeTrend = getStudyTimeTrend(filteredEntries);
  const recentEntries = [...filteredEntries]
    .sort((a, b) => b.entryDate.localeCompare(a.entryDate))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-3xl border border-[#eaeaea] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          {/* <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#737373]">
            Member insights & analytics
          </p> */}
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#0a0a0a]">
            {/* {userData?.fullname || "Member"}&apos; */}
            Member insights & analytics{" "}
          </h2>
          <p className="mt-1 text-xs text-[#737373]">
            {[userData?.department, userData?.level]
              .filter(Boolean)
              .join(" · ") ||
              "Study and reflection metrics from your submitted DPFs"}
          </p>
        </div>
        {/* <div className="flex flex-wrap gap-1 rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-1">
          {timeRanges.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTimeRange(item.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                timeRange === item.value
                  ? "bg-[#0a0a0a] text-white shadow-xs"
                  : "text-[#737373] hover:text-[#0a0a0a]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div> */}
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="inline-flex items-center gap-2 font-semibold"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
        </div>
      )}

      {isLoading ? (
        <div
          role="status"
          className="rounded-3xl border border-[#eaeaea] bg-white px-6 py-16 text-center text-sm text-[#737373]"
        >
          Loading your DPF analytics...
        </div>
      ) : error ? null : entries.length === 0 ? (
        <div className="rounded-3xl border border-[#eaeaea] bg-white px-6 py-16 text-center">
          <BarChart3 className="mx-auto h-9 w-9 text-[#a3a3a3]" />
          <h3 className="mt-4 text-base font-bold text-[#0a0a0a]">
            No DPF data yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#737373]">
            Submit a Daily Performance Form to start seeing your study-time
            averages, topic trends, study methods, and reflections here.
          </p>
        </div>
      ) : (
        <>
          {filteredEntries.length === 0 && (
            <p className="rounded-2xl border border-[#eaeaea] bg-white p-4 text-sm text-[#737373]">
              No DPF entries were submitted in this period. Choose another range
              to review your saved analytics.
            </p>
          )}

          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.05 },
              },
            }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {[
              {
                title: "Average study time",
                value: formatDuration(averageMinutes),
                caption: "Per submitted DPF",
                icon: <Clock className="h-4 w-4" />,
              },
              {
                title: "Total study time",
                value: formatDuration(totalMinutes),
                caption: `Across ${filteredEntries.length} ${
                  filteredEntries.length === 1 ? "entry" : "entries"
                } in this period`,
                icon: <BookOpen className="h-4 w-4" />,
              },
              {
                title: "DPF entries",
                value: filteredEntries.length,
                caption: range?.label ?? "All time",
                icon: <CheckCircle2 className="h-4 w-4" />,
              },
              {
                title: "Current streak",
                value: `${currentStreak} ${currentStreak === 1 ? "day" : "days"}`,
                caption: "Consecutive logged days",
                icon: <Flame className="h-4 w-4" />,
              },
            ].map((metric, index) => (
              <motion.div
                key={metric.title}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  show: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.3, delay: index * 0.03 },
                  },
                }}
              >
                <MetricCard {...metric} />
              </motion.div>
            ))}
          </motion.div>

          {studyTimeTrend.length > 0 && (
            <StudyTimeTrend data={studyTimeTrend} />
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <DistributionPanel
              title="Most studied courses and topics"
              subtitle="Counted by the number of DPFs that mention each topic."
              items={courses}
              emptyText="No course or topic tags in this period."
            />
            <DistributionPanel
              title="Challenges reported"
              subtitle="Challenges selected in submitted DPFs."
              items={challenges}
              emptyText="No challenges reported in this period."
            />
            <DistributionPanel
              title="Study methods"
              subtitle="Methods selected across your DPF entries."
              items={methods}
              emptyText="No study methods recorded in this period."
            />
            <DistributionPanel
              title="Study techniques"
              subtitle="Techniques selected across your DPF entries."
              items={techniques}
              emptyText="No study techniques recorded in this period."
            />
          </div>

          <section className="rounded-3xl border border-[#eaeaea] bg-white p-5 shadow-xs sm:p-7">
            <div className="mb-5">
              <h3 className="text-base font-bold tracking-tight text-[#0a0a0a]">
                Focus, mood, and understanding
              </h3>
              <p className="mt-1 text-xs text-[#737373]">
                Self-reported check-ins from your DPF entries.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <DistributionPanel
                title="Focus level"
                subtitle=""
                items={focusLevels}
                emptyText="No focus check-ins."
              />
              <DistributionPanel
                title="Emotional state"
                subtitle=""
                items={emotionalStates}
                emptyText="No emotional check-ins."
              />
              <DistributionPanel
                title="Understanding"
                subtitle=""
                items={understandingLevels}
                emptyText="No understanding check-ins."
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
