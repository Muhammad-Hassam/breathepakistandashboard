"use client";
import { generateAllUsersPDF } from "@/utils/ReUseFunction";
import { useState, useRef } from "react";

function Modal({ config, onClose, accentMap, rowData }) {
  const [phase, setPhase] = useState("idle"); // "idle" | "loading" | "done"
  const [withoutImage, setWithoutImage] = useState(false);
  const [category, setCategory] = useState("GENERAL");
  const [steps, setSteps] = useState([]);
  const [progress, setProgress] = useState(0);
  const [currentLabel, setCurrentLabel] = useState("");
  const stepListRef = useRef(null);

  const colors = accentMap[config.accent];

  const categories = [
    ...new Set(
      (Array.isArray(rowData) ? rowData : [rowData]).map(
        (u) => u.category || "GENERAL"
      )
    )
  ];

  const pushStep = (label) => {
    setSteps((prev) => [...prev, label]);
    setTimeout(() => {
      if (stepListRef.current)
        stepListRef.current.scrollTop = stepListRef.current.scrollHeight;
    }, 50);
  };

  const handleAction = async () => {
    setPhase("loading");
    setSteps([]);
    setProgress(0);

    await generateAllUsersPDF(rowData, {
      withoutImage,
      category,
      onProgress: ({ percent, label }) => {
        setProgress(percent);
        setCurrentLabel(label);
        if (label) pushStep(label);
      }
    });

    setProgress(100);
    setPhase("done");
  };

  const handleClose = () => {
    if (phase === "loading") return;
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={handleClose}
    >
      <div
        className="bg-[#13161E] border border-[#252836] rounded-2xl w-full max-w-md shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start gap-4 p-6 pb-0 relative">
          <div
            className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colors.iconBg} ${colors.iconText}`}
          >
            {config.icon}
          </div>
          <div className="flex-1 min-w-0 pr-8">
            <h2 className="text-base font-bold text-[#F0F2F8]">
              {config.title}
            </h2>
            <p className="text-xs text-[#5A607A] mt-1 leading-relaxed">
              {config.description}
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={phase === "loading"}
            className="absolute top-6 right-6 w-7 h-7 rounded-lg bg-[#1F2330] flex items-center justify-center text-[#5A607A] text-xs hover:bg-[#2A2F42] hover:text-[#D0D5E8] transition-all disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        <div className="h-px bg-[#1F2330] mx-6 my-5" />

        <div className="px-6 flex flex-col gap-4">
          {/* Fields — hidden while loading/done */}
          {phase === "idle" && (
            <>
              {config.fields?.map((field) =>
                field.type === "select" ? (
                  <div key={field.label} className="flex flex-col gap-1.5">
                    <label className="text-[0.7rem] font-semibold text-[#8890AA] uppercase tracking-wider">
                      {field.label}
                    </label>
                    <select
                      className="bg-[#1A1D27] border border-[#252836] rounded-xl text-[#D0D5E8] px-3.5 py-2.5 text-sm w-full cursor-pointer appearance-none focus:outline-none focus:border-[#4F8EF7] transition-colors"
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%235A607A' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "right 0.85rem center",
                        paddingRight: "2rem"
                      }}
                    >
                      {field.options?.map((o) => (
                        <option key={o} className="bg-[#1A1D27]">
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : field.type === "checkbox" ? (
                  <div key={field.label} className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      id={field.label}
                      defaultChecked
                      className="w-4 h-4 cursor-pointer accent-blue-500"
                    />
                    <label
                      htmlFor={field.label}
                      className="text-sm text-[#8890AA] cursor-pointer"
                    >
                      {field.label}
                    </label>
                  </div>
                ) : null
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[0.7rem] font-semibold text-[#8890AA] uppercase tracking-wider">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-[#1A1D27] border border-[#252836] rounded-xl text-[#D0D5E8] px-3.5 py-2.5 text-sm w-full cursor-pointer focus:outline-none focus:border-[#4F8EF7]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="withoutImage"
                  checked={withoutImage}
                  onChange={(e) => setWithoutImage(e.target.checked)}
                  className="w-4 h-4 cursor-pointer accent-blue-500"
                />
                <label
                  htmlFor="withoutImage"
                  className="text-sm text-[#8890AA] cursor-pointer"
                >
                  Without User Image
                </label>
              </div>
            </>
          )}

          {/* Progress section */}
          {phase === "loading" && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#8890AA]">{currentLabel}</span>
                <span className="text-xs font-semibold text-[#4F8EF7]">
                  {progress}%
                </span>
              </div>

              {/* Bar */}
              <div className="h-1.5 bg-[#1F2330] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#4F8EF7] rounded-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Step log */}
              <div
                ref={stepListRef}
                className="flex flex-col gap-1.5 max-h-36 overflow-y-auto pr-1"
              >
                {steps.map((s, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 bg-[#1A1D27] rounded-lg px-2.5 py-1.5"
                  >
                    <span className="w-4 h-4 rounded-full bg-[#0d1f38] flex items-center justify-center text-[9px] text-[#4F8EF7] shrink-0">
                      ✓
                    </span>
                    <span className="text-[11px] text-[#8890AA]">{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Done section */}
          {phase === "done" && (
            <div className="flex flex-col items-center gap-2 py-2">
              <div className="w-10 h-10 rounded-full bg-emerald-900/40 flex items-center justify-center text-emerald-400 text-lg">
                ✓
              </div>
              <p className="text-sm font-semibold text-emerald-400">
                All PDFs generated!
              </p>
              <p className="text-xs text-[#5A607A]">
                {Array.isArray(rowData) ? rowData.length : 1} file
                {Array.isArray(rowData) && rowData.length !== 1 ? "s" : ""}{" "}
                ready for download
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 pt-5">
          <button
            onClick={handleClose}
            disabled={phase === "loading"}
            className="bg-[#1A1D27] border border-[#252836] rounded-xl text-[#8890AA] px-5 py-2.5 text-sm hover:border-[#3A3F55] hover:text-[#D0D5E8] transition-all cursor-pointer disabled:opacity-40"
          >
            {phase === "done" ? "Close" : "Cancel"}
          </button>

          {phase !== "done" && (
            <button
              onClick={handleAction}
              disabled={phase === "loading"}
              className={`flex items-center justify-center gap-2 rounded-xl text-white px-5 py-2.5 text-sm font-semibold min-w-35 cursor-pointer transition-all disabled:opacity-70 disabled:cursor-default ${colors.confirm}`}
            >
              {phase === "loading" ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Processing…
                </>
              ) : (
                config.actionLabel
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Modal;
