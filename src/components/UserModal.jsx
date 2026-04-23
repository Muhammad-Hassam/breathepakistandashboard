import React from "react";

function UserModal({ isModalOpen, setIsModalOpen, selectedRow }) {
  return (
    <div>
      {isModalOpen && selectedRow && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#0F1320] w-[90%] max-w-2xl rounded-xl p-6 relative overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 text-white text-xl"
            >
              ✕
            </button>

            <div className="flex justify-center mb-4">
              <img
                src={selectedRow.profilePicture || "/bpLogo.jpeg"}
                alt="profile"
                className="w-24 h-24 rounded-full object-cover border"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/bpLogo.jpeg";
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {Object.keys(selectedRow)
                .filter(
                  (key) => !["profilePicture", "created_at"].includes(key)
                ) // 👈 image field remove
                .map((key) => (
                  <div key={key} className="bg-[#1A1F2E] p-3 rounded-lg">
                    <p className="text-xs text-gray-400 capitalize font-bold">
                      {key}
                    </p>
                    <p className="text-sm text-white wrap-break-word">
                      {selectedRow[key] ? String(selectedRow[key]) : "—"}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserModal;
