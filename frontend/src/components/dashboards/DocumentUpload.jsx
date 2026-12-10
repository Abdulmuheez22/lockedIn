import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { uploadDocument } from "../../services/api.services.js";

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

/* ---------- SVG Icons ---------- */
const UploadCloudIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
    <path d="M12 12v9" />
    <path d="m16 16-4-4-4 4" />
  </svg>
);

const FileIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
);

const Spinner = () => (
  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

const AlertIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="13" />
    <circle cx="12" cy="16.5" r="0.5" fill="currentColor" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

export default function DocumentUpload() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [uploaded, setUploaded] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef(null);

  const processSelectedFile = (selected) => {
    setError('');
    if (!selected) {
      setFile(null);
      return;
    }
    if (!ALLOWED.includes(selected.type)) {
      setFile(null);
      setError('File type not allowed. Please upload JPEG, PNG, WEBP, PDF, or DOCX.');
      return;
    }
    if (selected.size > MAX_SIZE) {
      setFile(null);
      setError('File is larger than 10 MB limit.');
      return;
    }
    setFile(selected);
  };

  const handleChange = (e) => {
    processSelectedFile(e.target.files[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setStatus('uploading');
      const data = await uploadDocument(formData);
      setUploaded(data);
      setStatus('done');
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Upload failed',
      );
      setStatus('error');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-[#eaeaea] shadow-sm font-sans antialiased">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-[#0a0a0a] tracking-tight">
          Upload Document
        </h2>
        <p className="text-xs text-[#737373] mt-0.5">
          Add a learning resource to the shared library (Max size: 10MB)
        </p>
      </div>

      {/* Hidden Native File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.pdf,.docx"
        onChange={handleChange}
        className="hidden"
      />

      {/* Dropzone Area */}
      {!file && status !== 'done' && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? "border-[#0a0a0a] bg-[#fafafa]"
              : "border-[#e5e5e5] bg-[#fafafa]/50 hover:border-[#0a0a0a] hover:bg-[#fafafa]"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#e5e5e5] mx-auto flex items-center justify-center shadow-xs text-[#0a0a0a] mb-3">
            <UploadCloudIcon />
          </div>
          <p className="text-sm font-bold text-[#0a0a0a]">
            Click to upload <span className="font-normal text-[#737373]">or drag and drop</span>
          </p>
          <p className="text-[11px] text-[#737373] mt-1">
            PDF, DOCX, JPEG, PNG or WEBP (up to 10MB)
          </p>
        </div>
      )}

      {/* Selected File Card Preview */}
      <AnimatePresence>
        {file && status !== 'done' && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between p-4 rounded-2xl border-[1.5px] border-[#e5e5e5] bg-white shadow-xs"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#fafafa] border border-[#e5e5e5] flex items-center justify-center text-[#0a0a0a] shrink-0">
                <FileIcon />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0a0a0a] truncate">{file.name}</p>
                <p className="text-[10px] text-[#737373] mt-0.5">{formatFileSize(file.size)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setError('');
              }}
              disabled={status === 'uploading'}
              className="p-2 rounded-xl text-[#737373] hover:text-[#dc2626] hover:bg-red-50 transition-colors"
              aria-label="Remove file"
            >
              <TrashIcon />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success View State */}
      <AnimatePresence>
        {status === 'done' && uploaded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200 text-center space-y-3"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-100 mx-auto grid place-items-center">
              <CheckCircleIcon />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-900">Upload Successful</p>
              <a
                href={uploaded.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#0a0a0a] underline underline-offset-2 hover:text-[#737373] mt-1 block truncate"
              >
                {uploaded.originalName}
              </a>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setUploaded(null);
                setStatus('idle');
              }}
              className="text-[11px] font-bold text-[#737373] hover:text-[#0a0a0a] transition-colors"
            >
              Upload another file
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Alert Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-[#dc2626] text-xs font-medium"
          >
            <AlertIcon />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Upload Button */}
      {status !== 'done' && (
        <motion.button
          type="button"
          onClick={handleUpload}
          disabled={!file || status === 'uploading'}
          whileHover={{ scale: !file || status === 'uploading' ? 1 : 1.01 }}
          whileTap={{ scale: !file || status === 'uploading' ? 1 : 0.98 }}
          className="w-full mt-5 py-3.5 rounded-xl bg-[#0a0a0a] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#0a0a0a]/20 hover:bg-[#1f1f1f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'uploading' ? (
            <>
              <Spinner />
              <span>Uploading document...</span>
            </>
          ) : (
            <span>Upload Document</span>
          )}
        </motion.button>
      )}
    </div>
  );
}