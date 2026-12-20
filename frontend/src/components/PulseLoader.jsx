import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

const LOADING_STEPS = [
  { label: "Establishing secure connection", tag: "TLS 1.3" },
  { label: "Syncing user profile & metadata", tag: "AUTH" },
  { label: "Loading active session metrics", tag: "DPF" },
  { label: "Preparing your workspace", tag: "READY" },
];

export default function PulseLoader({
  message = "Loading your workspace...",
  subtext = "Please hold on while we secure your session",
  pendingLabel = "Verifying session",
  showSteps = true,
  progress, // optional 0..100 for real determinate loading
  steps = LOADING_STEPS,
  brandCode = "LIC",
  onCancel,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [pulseBurst, setPulseBurst] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const cardRef = useRef(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 260, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 260, damping: 24 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-7, 7]);
  const badgeX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const badgeY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  // Cycle through contextual steps unless paused or reduced-motion
  useEffect(() => {
    if (!showSteps || isPaused || steps.length <= 1) return;
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % steps.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [showSteps, isPaused, steps.length]);

  // Subtle elapsed timer for long/cold-start backend wakeups (e.g. Render)
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handlePointerMove = (e) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(x);
    pointerY.set(y);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const triggerCorePulse = () => {
    setPulseBurst((n) => n + 1);
    if (showSteps && steps.length > 1) {
      setStepIndex((prev) => (prev + 1) % steps.length);
    }
  };

  const currentStep = steps[stepIndex] ?? LOADING_STEPS[0];
  const isDeterminate = typeof progress === "number" && Number.isFinite(progress);
  const clampedProgress = isDeterminate
    ? Math.max(0, Math.min(100, progress))
    : null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="min-h-screen w-full bg-[#FFFFFF] text-[#050315] flex items-center justify-center p-3 sm:p-6 [perspective:1000px]"
    >
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={
          prefersReducedMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="relative w-full max-w-[380px] bg-white rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center overflow-hidden"
      >
        {/* Top ambient spotlight */}
        <div
          aria-hidden="true"
          className="absolute -top-16 left-1/2 -translate-x-1/2 w-44 h-44 rounded-full bg-[radial-gradient(circle,rgba(10,10,10,0.08)_0%,transparent_70%)] pointer-events-none"
        />

        {/* Interactive Core Assembly */}
        <div className="relative w-24 h-24 grid place-items-center mb-6">
          {/* Radar waves */}
          {!prefersReducedMotion && (
            <>
              <motion.span
                aria-hidden="true"
                animate={{ scale: [0.92, 1.42], opacity: [0.35, 0] }}
                transition={{ duration: 2.3, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-1 rounded-[22px] border border-[#0a0a0a]/25 pointer-events-none"
              />
              <motion.span
                aria-hidden="true"
                animate={{ scale: [0.92, 1.42], opacity: [0.22, 0] }}
                transition={{
                  duration: 2.3,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: 1.15,
                }}
                className="absolute inset-1 rounded-[22px] border border-[#0a0a0a]/20 pointer-events-none"
              />
            </>
          )}

          {/* Click burst shockwave */}
          <AnimatePresence>
            {pulseBurst > 0 && !prefersReducedMotion && (
              <motion.span
                key={pulseBurst}
                aria-hidden="true"
                initial={{ scale: 0.8, opacity: 0.55 }}
                animate={{ scale: 1.75, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="absolute inset-3 rounded-2xl border-2 border-[#0a0a0a]/40 pointer-events-none"
              />
            )}
          </AnimatePresence>

          {/* Counter-rotating orbital ticks */}
          {/* <motion.svg
            aria-hidden="true"
            viewBox="0 0 96 96"
            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 w-full h-full text-[#0a0a0a]"
          >
            <rect
              x="6"
              y="6"
              width="84"
              height="84"
              rx="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="18 14 6 14"
              strokeOpacity="0.35"
            />
          </motion.svg> */}

          {/* Tactile magnetic badge */}
          <motion.button
            type="button"
            onClick={triggerCorePulse}
            title="Click to cycle stage"
            aria-label="Cycle loading stage"
            style={
              prefersReducedMotion
                ? undefined
                : { x: badgeX, y: badgeY, translateZ: 24 }
            }
            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.93 }}
            className="relative w-12 h-12 rounded-2xl bg-[#0a0a0a] text-white flex items-center justify-center shadow-lg shadow-[#0a0a0a]/25 font-extrabold text-xs tracking-tight cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#0a0a0a]/20"
          >
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : { opacity: [0.85, 1, 0.85] }
              }
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              {brandCode}
            </motion.span>
          </motion.button>
        </div>

        {/* Heading */}
        <h2 className="text-base sm:text-[17px] font-bold text-[#0a0a0a] tracking-tight">
          {message}
        </h2>

        {/* Dynamic step / subtext */}
        <div className="min-h-[2.5rem] mt-1.5 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={showSteps ? currentStep.label : subtext}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
              transition={{ duration: 0.22 }}
              className="text-xs text-[#737373] font-medium flex items-center gap-1.5"
            >
              <span>{showSteps ? currentStep.label : subtext}</span>
              {showSteps && (
                <span className="px-1.5 py-0.5 rounded bg-[#f5f5f5] text-[#0a0a0a] text-[9px] font-bold tracking-wider">
                  {currentStep.tag}
                </span>
              )}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Interactive segmented step scrubber */}
        {/* {showSteps && (
          <div className="w-full mt-4 flex items-center gap-2">
            <div
              role="tablist"
              aria-label="Loading stages"
              className="flex-1 grid grid-cols-4 gap-1.5"
            >
              {steps.map((step, idx) => {
                const active = idx === stepIndex;
                const completed = idx < stepIndex;
                return (
                  <button
                    key={step.label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Stage ${idx + 1}: ${step.label}`}
                    onClick={() => setStepIndex(idx)}
                    className="group py-1 focus:outline-none cursor-pointer"
                  >
                    <div className="h-1.5 w-full rounded-full bg-[#f0f0f0] overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{
                          width: active || completed ? "100%" : "0%",
                          opacity: active ? 1 : completed ? 0.45 : 0,
                        }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="h-full bg-[#0a0a0a] rounded-full"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Resume step cycling" : "Pause step cycling"}
              className="text-[10px] font-bold uppercase tracking-wider text-[#737373] hover:text-[#0a0a0a] px-2 py-1 rounded-lg border border-[#eaeaea] hover:bg-[#fafafa] transition-colors cursor-pointer shrink-0"
            >
              {isPaused ? "Resume" : "Pause"}
            </button>
          </div>
        )} */}

        {/* Determinate or Indeterminate Progress Track */}
        <div className="w-full mt-3">
          <div className="w-full h-1.5 bg-[#f2f2f2] rounded-full overflow-hidden">
            {isDeterminate ? (
              <motion.div
                initial={false}
                animate={{ width: `${clampedProgress}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="h-full bg-[#0a0a0a] rounded-full"
              />
            ) : (
              <motion.div
                animate={
                  prefersReducedMotion
                    ? { opacity: [0.35, 0.85, 0.35] }
                    : { x: ["-100%", "220%"] }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                    : { duration: 1.45, repeat: Infinity, ease: [0.4, 0, 0.2, 1] }
                }
                className="w-1/2 h-full bg-gradient-to-r from-transparent via-[#0a0a0a] to-transparent rounded-full"
              />
            )}
          </div>

          <div className="mt-2 flex items-center justify-between text-[10px] font-semibold text-[#a3a3a3] tabular-nums">
            <span>
              {elapsedSeconds >= 5
                ? "Waking up backend service..."
                : pendingLabel}
            </span>
            <span>
              {isDeterminate ? `${Math.round(clampedProgress)}%` : `${elapsedSeconds}s`}
            </span>
          </div>
        </div>

        {/* Optional cancel / fallback action after cold starts */}
        {onCancel && elapsedSeconds >= 6 && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={onCancel}
            className="mt-4 text-xs font-semibold text-[#0a0a0a] underline underline-offset-4 hover:text-[#737373] transition-colors cursor-pointer"
          >
            Cancel &amp; return
          </motion.button>
        )}

        {/* Security Footer */}
        <div className="mt-5 pt-4 border-t border-[#f5f5f5] w-full flex items-center justify-center gap-1.5 text-[10px] text-[#a3a3a3] uppercase tracking-wider font-semibold">
      
          {/* <span>Encrypted Connection</span> */}
        </div>
      </motion.div>
    </div>
  );
}