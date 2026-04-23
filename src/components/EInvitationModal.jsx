"use client";
import { useState, useCallback } from "react";
import { generateInvitePDF } from "@/utils/ReUseFunction";
const API_URL =
  "https://breatheconferenceagenda.dawn.com/wp-admin/admin-ajax.php?action=get_conference_data";

function flattenObject(obj, prefix = "") {
  return Object.entries(obj).reduce((acc, [key, val]) => {
    const fullKey = prefix ? `${prefix}_${key}` : key;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(acc, flattenObject(val, fullKey));
    } else {
      acc[fullKey] = Array.isArray(val) ? val.join(", ") : val ?? "";
    }
    return acc;
  }, {});
}

export default function EInvitationModal({ onClose, rowData }) {
  const [phase, setPhase] = useState("preview");
  const [records, setRecords] = useState([]);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [errorMsg, setErrorMsg] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState(null);

  const loadImage = useCallback(() => {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        c.getContext("2d").drawImage(img, 0, 0);
        res(c.toDataURL("image/png"));
      };
      img.onerror = rej;
      img.src = "/invite-template.png";
    });
  }, []);

  const fetchRecords = useCallback(async () => {
    setPhase("fetching");
    setErrorMsg("");

    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`API returned ${res.status}`);

      const json = await res.json();

      let list = [];
      if (Array.isArray(json)) list = json;
      else if (Array.isArray(json.data)) list = json.data;
      else if (Array.isArray(json.registrations)) list = json.registrations;
      else {
        const found = Object.values(json).find((v) => Array.isArray(v));
        list = found || [json];
      }

      if (!list.length) throw new Error("API returned no records.");

      const filteredList = list.filter((item) => {
        return Object.values(item).some((val) => {
          if (!val) return false;
          const date = new Date(val);
          return !isNaN(date) && date.getFullYear() === 2026;
        });
      });

      if (!filteredList.length) throw new Error("No 2026 records found.");

      const flat = filteredList.map((r) =>
        typeof r === "object" && r !== null ? flattenObject(r) : { value: r }
      );

      setRecords(flat);
      setPhase("preview");
    } catch (e) {
      setErrorMsg(e.message);
      setPhase("error");
    }
  }, []);

  // const handleImageUpload = (e) => {
  //   const file = e.target.files[0];
  //   if (!file) return;

  //   const reader = new FileReader();
  //   reader.onloadend = () => {
  //     setImageDataUrl(reader.result);
  //   };
  //   reader.readAsDataURL(file);
  // };

  const generateAll = useCallback(async () => {
    setPhase("generating");
    setProgress({ current: 0, total: rowData.length });

    try {
      const [PDFLib, JSZipMod] = await Promise.all([
        import("pdf-lib"),
        import("jszip")
      ]);
      const JSZip = JSZipMod.default;

      const imgData = imageDataUrl || (await loadImage().catch(() => null));

      if (!imgData)
        throw new Error("Could not load invite-template.png from /public.");
      if (!imageDataUrl) setImageDataUrl(imgData);

      const zip = new JSZip();
      const folder = zip.folder("e-invitations");

      for (let i = 0; i < rowData.length; i++) {
        if (i % 5 === 0) await new Promise((r) => setTimeout(r, 0));

        try {
          const rec = rowData[i];
          const name = rec?.fullName;
          const uid = i + 1;

          const pdfBytes = await generateInvitePDF(imgData, name, uid, PDFLib);
          const safeName = name.replace(/[^a-z0-9]/gi, "_").substring(0, 40);

          folder.file(`${uid}_${safeName}.pdf`, pdfBytes);

          setProgress({ current: i + 1, total: rowData.length });
        } catch (err) {
          console.error("PDF failed for record:", err);
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });

      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "breathe-pakistan-invitations.zip";

      document.body.appendChild(a);
      a.click();

      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);

      setPhase("done");
    } catch (e) {
      setErrorMsg(e.message);
      setPhase("error");
    }
  }, [rowData, imageDataUrl, loadImage]);

  const pct = progress.total
    ? Math.round((progress.current / progress.total) * 100)
    : 0;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#13161E] border border-[#252836] rounded-2xl w-full max-w-lg shadow-2xl animate-slide-up flex flex-col"
        style={{ maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4 p-6 pb-0 relative shrink-0">
          <div className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-purple-500/15 text-purple-400">
            ✉
          </div>
          <div className="flex-1 min-w-0 pr-10">
            <h2 className="text-base font-bold text-[#F0F2F8]">
              Export E-Invitation
            </h2>
            <p className="text-xs text-[#5A607A] mt-1 leading-relaxed">
              Generates a personalised PDF invitation for every registrant —
              unique ID bottom-left, name bottom-right.
            </p>
          </div>
          <button
            onClick={onClose}
            className="absolute top-6 right-6 w-7 h-7 rounded-lg bg-[#1F2330] flex items-center justify-center text-[#5A607A] text-xs hover:bg-[#2A2F42] hover:text-[#D0D5E8] transition-all"
          >
            ✕
          </button>
        </div>

        <div className="h-px bg-[#1F2330] mx-6 my-4 shrink-0" />

        <div className="flex-1 overflow-y-auto px-6 min-h-0">
          {phase === "preview" && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#1A1D27] border border-[#252836] rounded-xl px-4 py-3 text-center">
                  <p className="text-2xl font-bold text-purple-400">
                    {rowData.length}
                  </p>
                  <p className="text-xs text-[#5A607A] mt-0.5">Registrations</p>
                </div>
                <div className="bg-[#1A1D27] border border-[#252836] rounded-xl px-4 py-3 text-center">
                  <p className="text-2xl font-bold text-purple-400">
                    {rowData.length}
                  </p>
                  <p className="text-xs text-[#5A607A] mt-0.5">
                    PDFs to generate
                  </p>
                </div>
              </div>
              {/* <div className="bg-[#1A1D27] border border-[#252836] rounded-xl px-4 py-3">
                <p className="text-xs text-[#5A607A] mb-2">
                  Custom Invite Template (optional)
                </p>

                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onChange={handleImageUpload}
                  className="text-xs text-[#D0D5E8]"
                />

                {imageDataUrl && (
                  <p className="text-[10px] text-green-400 mt-2">
                    Custom image selected ✓
                  </p>
                )}
              </div> */}
            </div>
          )}

          {phase === "generating" && (
            <div className="flex flex-col items-center justify-center gap-5 py-10">
              <div className="w-12 h-12 border-2 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
              <div className="w-full">
                <div className="flex justify-between text-xs text-[#5A607A] mb-2">
                  <span>Generating PDFs…</span>
                  <span className="font-mono">
                    {progress.current} / {progress.total}
                  </span>
                </div>
                <div className="h-2 bg-[#1A1D27] rounded-full overflow-hidden border border-[#252836]">
                  <div
                    className="h-full bg-purple-500 rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-[#3A3F55] mt-2 text-center">
                  {pct}% complete
                </p>
              </div>
            </div>
          )}

          {phase === "done" && (
            <div className="flex flex-col items-center justify-center gap-4 py-10">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-4xl">
                ✅
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-emerald-400 mb-1">
                  All done!
                </p>
                <p className="text-xs text-[#5A607A]">
                  {records.length} personalised PDFs packed into{" "}
                  <span className="text-[#D0D5E8]">
                    breathe-pakistan-invitations.zip
                  </span>{" "}
                  and downloaded.
                </p>
              </div>
            </div>
          )}

          {phase === "error" && (
            <div className="flex flex-col items-center justify-center gap-4 py-10">
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center text-3xl">
                ⚠️
              </div>
              <div className="text-center max-w-sm">
                <p className="text-sm font-semibold text-red-400 mb-1">
                  Something went wrong
                </p>
                <p className="text-xs text-[#5A607A]">{errorMsg}</p>
                <p className="text-xs text-[#3A3F55] mt-3 bg-[#1A1D27] border border-[#252836] rounded-xl px-4 py-3 text-left">
                  💡 If the API is blocked by CORS, proxy it via{" "}
                  <code className="text-purple-400">/api/conference-data</code>{" "}
                  in Next.js.
                  <br />
                  <br />
                  Also make sure{" "}
                  <code className="text-purple-400">
                    /public/invite-template.png
                  </code>{" "}
                  exists.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-[#1F2330] shrink-0 mt-2">
          <div className="text-xs text-[#3A3F55]">
            {phase === "preview" && `${rowData.length} guests · 1 PDF each`}
            {phase === "generating" &&
              `${progress.current} of ${progress.total} done`}
            {phase === "done" && "ZIP downloaded ✓"}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="bg-[#1A1D27] border border-[#252836] rounded-xl text-[#8890AA] px-5 py-2.5 text-sm hover:border-[#3A3F55] hover:text-[#D0D5E8] transition-all cursor-pointer"
            >
              {phase === "done" ? "Close" : "Cancel"}
            </button>

            {phase === "preview" && (
              <button
                onClick={generateAll}
                className="bg-purple-500 hover:bg-purple-400 rounded-xl text-white px-5 py-2.5 text-sm font-semibold cursor-pointer transition-all flex items-center gap-2"
              >
                ✉ Generate {records.length} PDFs
              </button>
            )}

            {phase === "error" && (
              <button
                onClick={
                  phase === "error" && records.length
                    ? generateAll
                    : fetchRecords
                }
                className="bg-purple-500 hover:bg-purple-400 rounded-xl text-white px-5 py-2.5 text-sm font-semibold cursor-pointer transition-all"
              >
                Retry
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
