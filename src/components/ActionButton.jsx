"use client";

import { ACCENT_MAP } from "@/utils/ModalsData";

function ActionButton({ config, onClick }) {
  const colors = ACCENT_MAP[config.accent];
  return (
    <button
      onClick={onClick}
      className={`group relative flex items-center gap-3 w-full bg-[#1A1D27] border border-[#252836] rounded-2xl p-4 cursor-pointer text-left transition-all duration-200 ${colors?.border} hover:-translate-y-0.5 hover:shadow-lg ${colors.shadow}`}
    >
      <span
        className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-xl ${colors?.iconBg} ${colors?.iconText}`}
      >
        {config.icon}
      </span>
      <span className="flex-1 text-sm font-semibold text-[#D0D5E8] group-hover:text-white transition-colors leading-tight">
        {config.title}
      </span>
      <span
        className={`text-sm transition-all duration-200 group-hover:translate-x-1 ${colors.iconText} opacity-0 group-hover:opacity-100`}
      >
        →
      </span>
    </button>
  );
}

export default ActionButton;
