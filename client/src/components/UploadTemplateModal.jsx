import { useRef, useState } from "react";

// Visual-only upload experience. Signals that you'll be able to drop in a
// slide and have the key questions + hypotheses auto-generated. Not yet wired
// up — the "Generate" action is intentionally disabled.
export default function UploadTemplateModal({ onClose }) {
  const [fileName, setFileName] = useState(null);
  const inputRef = useRef(null);

  return (
    <div
      className="fixed inset-0 bg-slate-900/40 grid place-items-center z-50 p-4 animate-fadein"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-1">
          <h2 className="text-lg font-bold flex items-center gap-2">
            Generate from a template
            <span className="text-[10px] font-semibold uppercase tracking-wide text-violet-700 bg-violet-100 px-2 py-0.5 rounded-full">
              Coming soon
            </span>
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg w-8 h-8 grid place-items-center"
          >
            ✕
          </button>
        </div>
        <p className="text-sm text-slate-500 mb-5">
          Drop in a project slide and AI will draft the{" "}
          <strong className="text-slate-700">key questions</strong> and{" "}
          <strong className="text-slate-700">hypotheses</strong> for you to review.
        </p>

        {/* Drop zone (visual) */}
        <button
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/40 transition px-6 py-10 text-center"
        >
          <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 grid place-items-center mb-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          {fileName ? (
            <p className="text-sm font-medium text-slate-700">{fileName}</p>
          ) : (
            <>
              <p className="text-sm font-medium text-slate-700">
                Drag a slide here, or <span className="text-blue-600">browse</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">PowerPoint, PDF or Keynote · up to 25 MB</p>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept=".pptx,.ppt,.pdf,.key"
            className="hidden"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
          />
        </button>

        <div className="flex items-center gap-2 mt-4 text-xs text-violet-700 bg-violet-50 rounded-lg px-3 py-2">
          <span>✨</span>
          AI auto-generation isn't enabled yet — this is a preview of an upcoming feature.
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={onClose}
            className="text-sm font-medium text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-lg"
          >
            Cancel
          </button>
          <button
            disabled
            title="Coming soon"
            className="text-sm font-semibold bg-slate-100 text-slate-400 px-4 py-2 rounded-lg cursor-not-allowed inline-flex items-center gap-1.5"
          >
            ✨ Generate
          </button>
        </div>
      </div>
    </div>
  );
}
