import React from "react";

function UserModal({ isModalOpen, setIsModalOpen, selectedRow }) {
  return (
    <>
      {isModalOpen && selectedRow && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#0F1320] w-[90%] max-w-2xl rounded-2xl p-6 relative shadow-2xl border border-white overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-2 right-2 text-gray-400 hover:text-white text-md transition"
            >
              ✕
            </button>
            <div className="flex items-center justify-between gap-6 mb-6">
              <div className="flex flex-col gap-2 flex-1">
                <div className="bg-linear-to-br from-[#1A1F2E] to-[#12172A] p-4 rounded-2xl flex items-center gap-3 border border-[#23283A] hover:border-[#a78bfa]/60 transition-all duration-300 shadow-lg hover:shadow-[#a78bfa]/10 group">
                  <div className="w-9 h-9 rounded-xl bg-[#a78bfa]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#a78bfa]/20 transition-all duration-300">
                    <svg
                      className="w-4 h-4 text-[#a78bfa]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                  </div>

                  <div className="flex flex-col gap-0.5 min-w-0">
                    <p className="text-[10px] text-[#a78bfa] uppercase tracking-widest font-semibold">
                      Full Name
                    </p>
                    <p className="text-white text-base font-semibold capitalize leading-snug truncate">
                      {selectedRow.fullName || "User"}
                    </p>
                  </div>
                </div>

                <div className="bg-linear-to-br from-[#1A1F2E] to-[#12172A] p-4 rounded-2xl flex items-center gap-3 border border-[#23283A] hover:border-[#34d399]/60 transition-all duration-300 shadow-lg hover:shadow-[#34d399]/10 group">
                  <div className="w-9 h-9 rounded-xl bg-[#34d399]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#34d399]/20 transition-all duration-300">
                    <svg
                      className="w-4 h-4 text-[#34d399]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m2 7 10 7 10-7" />
                    </svg>
                  </div>

                  <div className="flex flex-col gap-0.5 min-w-0">
                    <p className="text-[10px] text-[#34d399] uppercase tracking-widest font-semibold">
                      Email
                    </p>
                    <p className="text-gray-300 text-sm font-mono break-all leading-snug">
                      {selectedRow.email || "—"}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(selectedRow.email || "")
                    }
                    className="ml-auto shrink-0 w-7 h-7 rounded-lg bg-[#23283A] hover:bg-[#34d399]/20 flex items-center justify-center transition-all duration-200 opacity-0 group-hover:opacity-100"
                    title="Copy Email"
                  >
                    <svg
                      className="w-3.5 h-3.5 text-gray-400 hover:text-[#34d399]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="shrink-0">
                <img
                  src={selectedRow.profilePicture || "/bpLogo.jpeg"}
                  alt="profile"
                  className="w-65 h-65 rounded-2xl object-cover border-4 border-[#1F2330] shadow-lg"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/bpLogo.jpeg";
                  }}
                />
              </div>
            </div>
            <div className="border-t border-white mb-4" />
            <div className="grid grid-cols-2 gap-4">
              {Object.keys(selectedRow)
                .filter(
                  (key) =>
                    ![
                      "profilePicture",
                      "created_at",
                      "fullName",
                      "email",
                      "id"
                    ].includes(key)
                )
                .map((key) => (
                  <div
                    key={key}
                    className="bg-[#1A1F2E] p-3 rounded-xl flex flex-col gap-1 border border-[#23283A] hover:border-[#3B82F6]/40 transition"
                  >
                    <p className="text-[11px] text-gray-400 uppercase tracking-wide">
                      {key}
                    </p>
                    <p className="text-sm text-white break-all font-medium">
                      {selectedRow[key] ? String(selectedRow[key]) : "—"}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default UserModal;
