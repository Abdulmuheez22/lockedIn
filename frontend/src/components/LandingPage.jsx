import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Flame,
  GraduationCap,
  Menu,
  Sparkles,
  TrendingUp,
  UserPlus,
  X,
} from "lucide-react";

function Reveal({ children, delay = 0, className = "" }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: reduce ? 0 : 0.6,
        delay: reduce ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

function Wordmark({ dark = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      {/* <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true"> */}
        {/* <circle
          cx="13"
          cy="13"
          r="11"
          stroke={dark ? "#fff" : "#0A0A0A"}
          strokeWidth="2"
        />
        <circle
          cx="13"
          cy="13"
          r="5.5"
          stroke="#F59E0B"
          strokeWidth="2"
          strokeDasharray="3 3"
        />
        <circle cx="13" cy="2" r="2" fill="#F59E0B" /> */}
      {/* </svg> */}
      <span
        className={`font-display text-base font-semibold tracking-tight sm:text-lg ${
          dark ? "text-white" : "text-neutral-950"
        }`}
      >
        Locked In Circle
      </span>
    </span>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(
    () => typeof window !== "undefined" && window.scrollY > 8,
  );
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event) => {
      if (
        !menuButtonRef.current?.contains(event.target) &&
        !mobileMenuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const navLink =
    "inline-flex min-h-[44px] items-center text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950 focus-visible:rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? "border-b border-neutral-200/80 bg-white/80 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          aria-label="Locked In Circle — home"
        >
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          <a href="#features" className={navLink}>
            Features
          </a>
          <a href="#how-it-works" className={navLink}>
            How it works
          </a>
          <Link to="/signin" className={navLink}>
            Sign in
          </Link>
          <Link
            to="/register"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            Get started
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </nav>

        <button
          type="button"
          ref={menuButtonRef}
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-neutral-950 transition-colors hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 lg:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav
          ref={mobileMenuRef}
          className="border-t border-neutral-200 bg-white/95 backdrop-blur-md lg:hidden"
          aria-label="Mobile"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6">
            <a
              href="#features"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              How it works
            </a>
            <Link
              to="/signin"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white"
            >
              Get started
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

function ProductPreview() {
  const reduce = useReducedMotion();
  const checkIns = [
    { label: "Deep work session", value: "2h 15m" },
    { label: "Lectures reviewed", value: "3" },
    { label: "Practice problems", value: "12" },
    { label: "Notes summarized", value: "Done" },
  ];
  const leaders = [
    { rank: 1, initials: "KV", name: "K. Victory", points: "1,240" },
    { rank: 2, initials: "MA", name: "M. Abdulmuheez", points: "1,105" },
    { rank: 3, initials: "BJ", name: "B. Jaid", points: "980" },
  ];
  const points = "10,50 56.7,34 103.3,43 150,27 196.7,38.5 243.3,20.5 290,32";
  const area =
    "M10,50 L56.7,34 L103.3,43 L150,27 L196.7,38.5 L243.3,20.5 L290,32 L290,76 L10,76 Z";

  return (
    <motion.div
      animate={reduce ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      className="relative"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-8 rounded-[2rem] bg-[radial-gradient(closest-side,rgba(245,158,11,0.14),transparent)] blur-xl"
      />
      <div className="relative rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xl shadow-neutral-900/10 sm:p-5">
        <div className="rounded-xl border border-neutral-200 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-sm font-semibold text-neutral-950">
              Daily Performance Form
            </p>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
              Today
            </span>
          </div>
          <ul className="mt-3 space-y-2.5">
            {checkIns.map((checkIn) => (
              <li
                key={checkIn.label}
                className="flex items-center justify-between gap-2 text-[13px]"
              >
                <span className="flex min-w-0 items-center gap-2 text-neutral-600">
                  <CheckCircle2
                    size={15}
                    className="shrink-0 text-amber-500"
                    aria-hidden="true"
                  />
                  <span className="truncate">{checkIn.label}</span>
                </span>
                <span className="shrink-0 font-semibold text-neutral-950">
                  {checkIn.value}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100">
              <div className="h-full w-full rounded-full bg-amber-500" />
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-neutral-500">
              4 of 4 sections logged
            </p>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-neutral-200 p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50">
                <Flame size={18} className="text-amber-500" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-neutral-950">
                  12-day streak
                </p>
                <p className="text-[11px] text-neutral-500">Keep it alive</p>
              </div>
            </div>
            <svg
              viewBox="0 0 300 100"
              className="mt-3 w-full"
              role="img"
              aria-label="Sample weekly study minutes chart"
            >
              <defs>
                <linearGradient
                  id="lic-chart-fill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={area} fill="url(#lic-chart-fill)" />
              <polyline
                points={points}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {points.split(" ").map((point) => {
                const [cx, cy] = point.split(",");
                return (
                  <circle
                    key={point}
                    cx={cx}
                    cy={cy}
                    r="2.5"
                    fill="#fff"
                    stroke="#F59E0B"
                    strokeWidth="2"
                  />
                );
              })}
              {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                <text
                  key={`${day}-${index}`}
                  x={10 + index * 46.7}
                  y="96"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#737373"
                >
                  {day}
                </text>
              ))}
            </svg>
          </div>

          <div className="rounded-xl border border-neutral-200 p-4">
            <div className="flex items-center justify-between">
              <p className="font-display text-sm font-semibold text-neutral-950">
                This week
              </p>
              <TrendingUp
                size={16}
                className="text-neutral-400"
                aria-hidden="true"
              />
            </div>
            <ul className="mt-3 space-y-2.5">
              {leaders.map((leader) => (
                <li key={leader.rank} className="flex items-center gap-2.5">
                  <span className="w-4 text-xs font-bold text-neutral-400">
                    {leader.rank}
                  </span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      leader.rank === 1
                        ? "bg-amber-500 text-white"
                        : "bg-neutral-900 text-white"
                    }`}
                  >
                    {leader.initials}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-neutral-700">
                    {leader.name}
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-neutral-950">
                    {leader.points} pts
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-neutral-400">
        Illustrative preview — sample data shown
      </p>
    </motion.div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#FAFAFA] bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.12),transparent_55%)]">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="lic-ring pointer-events-none absolute -right-40 -top-24 w-[28rem] max-w-none opacity-70 sm:-right-24 lg:w-[34rem]"
      >
        <circle
          cx="200"
          cy="200"
          r="180"
          fill="none"
          stroke="#0A0A0A"
          strokeOpacity="0.07"
          strokeWidth="1"
        />
        <circle
          cx="200"
          cy="200"
          r="140"
          fill="none"
          stroke="#F59E0B"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeDasharray="4 10"
        />
        <circle cx="200" cy="60" r="5" fill="#F59E0B" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="lic-ring-rev pointer-events-none absolute -bottom-48 -left-48 w-[30rem] max-w-none opacity-50"
      >
        <circle
          cx="200"
          cy="200"
          r="190"
          fill="none"
          stroke="#0A0A0A"
          strokeOpacity="0.06"
          strokeWidth="1"
        />
        <circle
          cx="200"
          cy="200"
          r="150"
          fill="none"
          stroke="#F59E0B"
          strokeOpacity="0.3"
          strokeWidth="1"
          strokeDasharray="2 8"
        />
      </svg>

      <div className="relative mx-auto grid max-w-6xl gap-14 px-4 pb-20 pt-28 sm:px-6 sm:pt-36 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:pb-28">
        <div>
          {/* <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-600">
              <Sparkles
                size={13}
                className="text-amber-500"
                aria-hidden="true"
              />
              Study accountability for students
            </span>
          </Reveal> */}

          <Reveal delay={0.08}>
            <h1 className="mt-6 font-display text-[clamp(2.4rem,7vw,4.4rem)] font-bold leading-[1.05] tracking-tight text-neutral-950">
              Turn study intentions into{" "}
              <span className="relative whitespace-normal sm:whitespace-nowrap">
                <span className="bg-gradient-to-r from-amber-500 to-amber-400 bg-clip-text text-transparent">
                  consistent progress
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 10"
                  className="absolute -bottom-1 left-0 w-full"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M3 7 Q 110 -2 217 6"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-neutral-600 sm:text-lg">
              Locked In Circle helps you log daily study progress, protect your
              streak, and see your performance clearly — alongside a circle of
              members doing the same.
            </p>
          </Reveal>

          <Reveal delay={0.24}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/register"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-neutral-950 px-7 text-sm font-semibold text-white transition-all hover:bg-neutral-800 hover:shadow-lg hover:shadow-neutral-900/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              >
                Get started
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/signin"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-neutral-300 bg-white px-7 text-sm font-semibold text-neutral-950 transition-colors hover:border-neutral-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              >
                Sign in
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.32}>
            <p className="mt-6 text-xs font-medium uppercase tracking-wider text-neutral-400">
              Daily check-ins · Streaks · Analytics · Shared materials
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.2} className="min-w-0">
          <ProductPreview />
        </Reveal>
      </div>
    </section>
  );
}

const features = [
  {
    icon: ClipboardCheck,
    title: "Daily Performance Form",
    text: "Log focused hours, tasks and wins in a quick daily check-in built for honesty, not perfection.",
  },
  {
    icon: Flame,
    title: "Streaks & points leaderboard",
    text: "Build visible consistency with day streaks and points, and see how you rank among your circle.",
  },
  {
    icon: BarChart3,
    title: "Performance analytics",
    text: "Turn daily entries into clear charts that show your momentum, gaps and improvement over time.",
  },
  {
    icon: BookOpen,
    title: "Shared study materials",
    text: "Browse study materials shared with members and find useful resources in one place.",
  },
  {
    icon: GraduationCap,
    title: "Tutorials & resources",
    text: "Explore tutorials published by admins to support your next study session.",
  },
];

function Features() {
  return (
    <section id="features" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
            Features
          </p>
          <h2 className="mt-3 font-display text-[clamp(1.8rem,4.5vw,2.8rem)] font-bold tracking-tight text-neutral-950">
            Everything you need to stay accountable
          </h2>
          <p className="mt-4 text-base text-neutral-600">
            Built around one habit: showing up every day and proving it with a
            simple check-in.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.07}>
              <article className="group h-full rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-lg hover:shadow-neutral-900/5">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 transition-colors group-hover:bg-amber-100">
                  <feature.icon
                    size={20}
                    className="text-amber-600"
                    aria-hidden="true"
                  />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-neutral-950">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {feature.text}
                </p>
              </article>
            </Reveal>
          ))}

          <Reveal delay={features.length * 0.07}>
            <div className="flex h-full flex-col justify-between rounded-2xl bg-neutral-950 p-6">
              <Flame size={22} className="text-amber-500" aria-hidden="true" />
              <div>
                <p className="mt-6 font-display text-xl font-semibold leading-snug text-white">
                  Consistency compounds.
                </p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  Small daily check-ins turn into results you can actually see.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create your account",
    text: "Sign up with your email and verify it to unlock your member dashboard.",
  },
  {
    icon: ClipboardList,
    step: "02",
    title: "Log your daily progress",
    text: "Complete your Daily Performance Form each day — focused hours, tasks, and what you achieved.",
  },
  {
    icon: TrendingUp,
    step: "03",
    title: "Review your consistency",
    text: "Watch your streak grow, check your analytics, and see where you stand on the leaderboard.",
  },
];

function HowItWorks() {
  const reduce = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 bg-[#FAFAFA] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
            How it works
          </p>
          <h2 className="mt-3 font-display text-[clamp(1.8rem,4.5vw,2.8rem)] font-bold tracking-tight text-neutral-950">
            Three steps to a stronger routine
          </h2>
        </Reveal>

        <div className="relative mt-14">
          <div
            className="absolute bottom-6 left-[21px] top-2 w-px bg-neutral-200 sm:left-[25px]"
            aria-hidden="true"
          />
          <motion.div
            initial={reduce ? false : { scaleY: 0 }}
            whileInView={reduce ? undefined : { scaleY: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: reduce ? 0 : 1.2, ease: "easeOut" }}
            className="absolute bottom-6 left-[21px] top-2 w-px origin-top bg-amber-500 sm:left-[25px]"
            aria-hidden="true"
          />

          <ol className="space-y-10">
            {steps.map((item, index) => (
              <Reveal key={item.step} delay={index * 0.12}>
                <li className="flex gap-5 sm:gap-7">
                  <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm sm:h-[52px] sm:w-[52px]">
                    <item.icon
                      size={20}
                      className="text-amber-600"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0 pt-1 sm:pt-2">
                    <p className="text-xs font-bold tracking-widest text-amber-600">
                      {item.step}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-neutral-950">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                      {item.text}
                    </p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="relative overflow-hidden bg-neutral-950 py-20 text-white sm:py-28">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="lic-ring pointer-events-none absolute -right-32 -top-40 w-[26rem] max-w-none opacity-40"
      >
        <circle
          cx="200"
          cy="200"
          r="180"
          fill="none"
          stroke="#F59E0B"
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeDasharray="4 10"
        />
        <circle cx="200" cy="380" r="4" fill="#F59E0B" />
      </svg>

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-neutral-300">
            <Flame size={13} className="text-amber-500" aria-hidden="true" />
            Ready when you are
          </span>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="mt-6 font-display text-[clamp(2rem,6vw,3.5rem)] font-bold leading-tight tracking-tight">
            Your streak starts with today.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-neutral-400 sm:text-lg">
            Join your circle, log your first check-in tonight, and let
            consistency do the compounding.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-8 text-sm font-bold text-neutral-950 transition-all hover:bg-amber-400 hover:shadow-lg hover:shadow-amber-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:w-auto"
            >
              Get started
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/signin"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-white/20 px-8 text-sm font-semibold text-white transition-colors hover:border-white/40 sm:w-auto"
            >
              Sign in
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Wordmark />
          <p className="mt-2 max-w-xs text-sm text-neutral-500">
            Study accountability for university and college students.
          </p>
        </div>
        <nav
          className="flex flex-wrap items-center gap-x-6 gap-y-2"
          aria-label="Footer"
        >
          <Link
            to="/signin"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-neutral-600 hover:text-neutral-950 focus-visible:rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-neutral-600 hover:text-neutral-950 focus-visible:rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            Register
          </Link>
        </nav>
      </div>
      <div className="border-t border-neutral-100">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-neutral-400 sm:px-6">
          © {new Date().getFullYear()} Locked In Circle
        </p>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAFAFA] font-sans text-neutral-950 antialiased">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
