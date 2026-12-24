import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchMaterials } from "../../services/api.services.js";

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/* ---------- SVG Icons ---------- */
const FileIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const Spinner = () => (
  <svg className="animate-spin h-5 w-5 text-[#0a0a0a]" viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

const AlertIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="13" />
    <circle cx="12" cy="16.5" r="0.5" fill="currentColor" />
  </svg>
);

export default function FetchMaterial() {
  const [materials, setMaterials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadMaterials = async () => {
      try {
        const data = await fetchMaterials();
        if (isMounted) setMaterials(data);
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load materials.",
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadMaterials();
    return () => {
      isMounted = false;
    };
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl p-8 border border-[#eaeaea] shadow-sm flex flex-col items-center justify-center min-h-[200px]">
        <Spinner />
        <p className="text-xs font-semibold text-[#737373] mt-3 tracking-wide">Loading library...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-red-50/50 rounded-3xl p-6 border border-red-200 shadow-sm flex items-center gap-3" role="alert">
        <div className="text-red-600"><AlertIcon /></div>
        <p className="text-xs font-semibold text-red-900">{error}</p>
      </div>
    );
  }

  if (materials.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl p-10 border border-[#eaeaea] shadow-sm text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#fafafa] border border-[#e5e5e5] mx-auto flex items-center justify-center text-[#737373] mb-3 shadow-xs">
          <FileIcon />
        </div>
        <p className="text-sm font-bold text-[#0a0a0a]">library is empty</p>
        <p className="text-xs text-[#737373] mt-1">
          Upload a file to add it to library.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#575656]">
        <div>
          {/* <h3 className="text-base font-bold text-[#0a0a0a] tracking-tight">Library</h3> */}
          <p className="text-xs text-[#737373] mt-0.5">{materials.length} document{materials.length === 1 ? '' : 's'} available</p>
        </div>
        {/* <div className="px-3 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] text-xs font-semibold text-[#0a0a0a]">
          Library
        </div> */}
      </div>

      <motion.ul variants={container} initial="hidden" animate="show" className="divide-y divide-[#eaeaea]">
        {materials.map((material) => (
          <motion.li
            variants={item}
            key={material.id}
            className="group grid min-w-0 grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-x-3.5 gap-y-3.5 py-4 first:pt-0 last:pb-0 sm:flex sm:items-center sm:justify-between"
          >
            <div className="col-span-2 flex min-w-0 items-start gap-3.5 sm:flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#fafafa] border border-[#e5e5e5] flex items-center justify-center text-[#0a0a0a] shrink-0 mt-0.5 group-hover:border-[#0a0a0a] transition-colors shadow-xs">
                <FileIcon />
              </div>
              <div className="min-w-0 flex-1">
                <p className="min-w-0 break-words text-sm font-bold leading-5 text-[#0a0a0a] [overflow-wrap:anywhere]">
                  {material.originalName}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-medium text-[#737373]">
                  <span>{formatFileSize(material.size)}</span>
                  <span>·</span>
                  <span>{new Date(material.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                </p>
              </div>
            </div>
            <a
              href={material.url}
              target="_blank"
              rel="noreferrer"
              className="col-start-2 inline-flex items-center gap-1.5 justify-self-start rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 py-2 text-xs font-semibold text-[#0a0a0a] shadow-xs transition-all hover:border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white sm:col-auto sm:justify-self-auto sm:self-center"
            >
              <span>Open file</span>
              <ExternalLinkIcon />
            </a>
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}