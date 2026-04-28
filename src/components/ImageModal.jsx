import React from "react";

function ImageModal({ isModalOpen, setIsModalOpen, selectedRow }) {
  if (!isModalOpen || !selectedRow) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="absolute inset-0" onClick={() => setIsModalOpen(false)} />

      <div className="relative z-10 w-[92%] max-w-3xl rounded-3xl bg-[#0F1320]/95 border border-[#1F2330] shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-4 md:p-6 animate-scaleIn">
        <button
          onClick={() => setIsModalOpen(false)}
          className="absolute top-3 right-3 w-9 h-9 z-999 flex items-center justify-center rounded-full bg-white/10 hover:bg-red-500/80 text-white text-sm transition-all duration-200"
        >
          ✕
        </button>
        <div className="flex items-center justify-center">
          <div className="relative group">
            <div className="absolute inset-0 rounded-2xl bg-linear-to-tr from-purple-500/20 via-transparent to-blue-500/20 blur-xl opacity-60 group-hover:opacity-100 transition" />
            <img
              src={selectedRow.profilePicture || "/bpLogo.jpeg"}
              alt="profile"
              className="relative h-[80vh] w-full object-contain rounded-2xl border border-[#1F2330] shadow-xl transition-transform duration-300 group-hover:scale-[1.02]"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/bpLogo.jpeg";
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ImageModal;
