"use client";
import { generateAllUsersPDF } from "@/utils/ReUseFunction";
import { useState } from "react";

function Modal({ config, onClose, accentMap, rowData }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [withoutImage, setWithoutImage] = useState(false);
  const [category, setCategory] = useState("GENERAL");

  const colors = accentMap[config.accent];

  const handleAction = async () => {
    setLoading(true);

    await generateAllUsersPDF(rowData, {
      withoutImage,
      category // ✅ pass selected category
    });
    setLoading(false);
  };

  const categories = [
    ...new Set(
      (Array.isArray(rowData) ? rowData : [rowData]).map(
        (u) => u.category || "GENERAL"
      )
    )
  ];

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#13161E] border border-[#252836] rounded-2xl w-full max-w-md shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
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
            onClick={onClose}
            className="absolute top-6 right-6 w-7 h-7 rounded-lg bg-[#1F2330] flex items-center justify-center text-[#5A607A] text-xs hover:bg-[#2A2F42] hover:text-[#D0D5E8] transition-all"
          >
            ✕
          </button>
        </div>
        <div className="h-px bg-[#1F2330] mx-6 my-5" />
        <div className="px-6 flex flex-col gap-4">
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
        </div>

        <div className="flex items-center justify-end gap-3 p-6 pt-5">
          <button
            onClick={onClose}
            className="bg-[#1A1D27] border border-[#252836] rounded-xl text-[#8890AA] px-5 py-2.5 text-sm hover:border-[#3A3F55] hover:text-[#D0D5E8] transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => handleAction()}
            disabled={loading || done}
            className={`flex items-center justify-center gap-2 rounded-xl text-white px-5 py-2.5 text-sm font-semibold min-w-35 cursor-pointer transition-all disabled:opacity-70 disabled:cursor-default ${
              done ? "bg-emerald-500" : colors.confirm
            }`}
          >
            {done ? (
              "✓ Done"
            ) : loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                Processing…
              </>
            ) : (
              config.actionLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Modal;
