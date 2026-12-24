import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, X } from "lucide-react";
import { ERROR_TOAST_EVENT } from "../utils/errorToast";

const TOAST_DURATION = 5000;

export default function ErrorToasts() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleErrorToast = (event) => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((current) => [
        ...current,
        {
          id,
          title: event.detail.title || "Request failed",
          message: event.detail.message,
        },
      ]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, TOAST_DURATION);
    };

    window.addEventListener(ERROR_TOAST_EVENT, handleErrorToast);
    return () => window.removeEventListener(ERROR_TOAST_EVENT, handleErrorToast);
  }, []);

  const dismissToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-3 px-4 sm:left-auto sm:right-6 sm:top-6 sm:w-[min(26rem,calc(100vw-3rem))] sm:items-end sm:px-0"
      aria-live="assertive"
      aria-relevant="additions"
    >
      <AnimatePresence initial={false}>
        {toasts.map(({ id, title, message }) => (
          <motion.div
            key={id}
            role="alert"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="pointer-events-auto relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#17191f] text-white shadow-[0_18px_55px_-18px_rgba(15,23,42,0.65)] ring-1 ring-black/5"
          >
            <div className="flex items-start gap-3.5 p-4">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-300/15">
                <AlertCircle size={19} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1 pr-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-300">
                  Action needed
                </p>
                <p className="mt-1 text-sm font-semibold leading-5 text-white">
                  {title}
                </p>
                <p className="mt-1 break-words text-[13px] leading-5 text-slate-300">
                  {message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(id)}
                aria-label="Dismiss error notification"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
              >
                <X size={17} />
              </button>
            </div>
            <div className="h-0.5 w-full bg-white/10">
              <motion.div
                className="h-full origin-left bg-rose-400"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: TOAST_DURATION / 1000, ease: "linear" }}
              />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
