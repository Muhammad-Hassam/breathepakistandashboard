"use client";
import { ACCENT_MAP, MODALS } from "@/utils/ModalsData";
import { useState, useCallback, useEffect, useRef } from "react";
import ActionButton from "./ActionButton";
import Modal from "./Modal";
import EInvitationModal from "./EInvitationModal";
import { generateAllUsersPDF, generateInvitePDF } from "@/utils/ReUseFunction";
import UserModal from "./UserModal";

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

async function downloadCSV(rows, filename = "conference_registrations.xlsx") {
  const xlsxModule = await import("xlsx");
  const XLSX = xlsxModule.default ?? xlsxModule;
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const headers = Object.keys(rows[0] || {});
  worksheet["!cols"] = headers.map((key) => {
    const maxLength = Math.max(
      key.length,
      ...rows.map((row) => String(row[key] ?? "").length)
    );
    return { wch: Math.min(maxLength + 4, 60) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Registrations");
  XLSX.writeFile(workbook, filename);
}
const API_URL = process.env.NEXT_PUBLIC_API_URL;

function Dashboard({ handleLogout }) {
  const [activeModal, setActiveModal] = useState(null);
  const [status, setStatus] = useState("idle");
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [rowsData, setRowsData] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [categories, setCategories] = useState([]);
  const [visibleCols, setVisibleCols] = useState({});
  const [colPanelOpen, setColPanelOpen] = useState(false);
  const [showExportFilter, setShowExportFilter] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [startId, setStartId] = useState("");
  const [hiddenFields, setHiddenFields] = useState({});
  const [showMenu, setShowMenu] = useState(null);
  const [showInviteMenu, setShowInviteMenu] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const colPanelRef = useRef(null);

  const activeConfig = MODALS.find((m) => m.key === activeModal) ?? null;

  const getCategory = (row) =>
    row.category || row.event_category || row.type || "General";

  useEffect(() => {
    function handleClickOutside(e) {
      if (colPanelRef.current && !colPanelRef.current.contains(e.target)) {
        setColPanelOpen(false);
      }
    }
    if (colPanelOpen)
      document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [colPanelOpen]);

  const fetchData = useCallback(async () => {
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch(API_URL);
      if (!res.ok)
        throw new Error(
          `Server returned ${res.status}. The API may require authentication or a server-side proxy.`
        );

      const json = await res.json();

      let records = [];
      if (Array.isArray(json)) {
        records = json;
      } else if (json.data && Array.isArray(json.data)) {
        records = json.data;
      } else if (json.registrations && Array.isArray(json.registrations)) {
        records = json.registrations;
      } else {
        const found = Object.values(json).find((v) => Array.isArray(v));
        records = found || [json];
      }

      if (!records.length)
        throw new Error("The API returned an empty dataset.");

      const filteredRecords = records.filter((item) => {
        return Object.values(item).some((val) => {
          if (!val) return false;
          const date = new Date(val);
          return !isNaN(date) && date.getFullYear() === 2026;
        });
      });

      if (!filteredRecords.length) throw new Error("No 2026 data found.");

      const cleaned = filteredRecords.map((r) => {
        if (typeof r !== "object" || r === null) return { value: r };
        const flat = flattenObject(r);
        const { id, created_at, ...rest } = flat;
        return {
          ...rest,
          profilePicture: flat.profilePicture || "/bpLogo.jpeg"
        };
      });

      const hidden = {};
      filteredRecords.forEach((r, i) => {
        const flat = flattenObject(r);
        hidden[i] = { id: flat.id, created_at: flat.created_at };
      });

      const cats = cleaned.map((row) => getCategory(row).trim());
      const uniqueCats = ["All", ...new Set(cats)];
      setCategories(uniqueCats);
      const cols = Object.keys(cleaned[0]);
      setColumns(cols);
      const hiddenColumns = [
        "address",
        "howDidYouHear",
        "shareContactDetails",
        "consentPhotography",
        "serialNum"
      ];
      const initialVisibility = cols.reduce((acc, col) => {
        acc[col] = !hiddenColumns.includes(col);
        return acc;
      }, {});
      setVisibleCols(initialVisibility);
      setRows(cleaned);
      setRowsData(filteredRecords);
      setHiddenFields(hidden);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err.message || "Unknown error occurred.");
      setStatus("error");
    }
  }, []);

  const generateSingleEInvite = async (ind, rec, { download = true } = {}) => {
    try {
      const PDFLib = await import("pdf-lib");
      let imgData = imageDataUrl;
      if (!imgData) {
        const res = await fetch("/invite-template.png");
        if (!res.ok) throw new Error("Image fetch failed");
        const blob = await res.blob();
        imgData = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        setImageDataUrl(imgData);
      }

      if (!imgData) throw new Error("Template image not loaded");

      const name = rec?.fullName;
      const uid = ind;
      const pdfBytes = await generateInvitePDF(imgData, name, uid, PDFLib);
      const blob = new Blob([pdfBytes], { type: "application/pdf" });

      if (download) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        const safeName = name.replace(/[^a-z0-9]/gi, "_").substring(0, 40);
        a.href = url;
        a.download = `${uid}_${safeName}.pdf`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 100);
      }

      return blob; // always return blob
    } catch (e) {
      console.error("E-Invite Error:", e);
      setErrorMsg(e.message || "Something went wrong");
      return null;
    }
  };

  const filtered = rowsData.filter((row) => {
    const matchesSearch =
      search === "" ||
      Object.values(row).some((v) =>
        String(v).toLowerCase().includes(search.toLowerCase())
      );
    const rowCategory = getCategory(row).trim();
    const matchesCategory =
      selectedCategory === "All" || rowCategory === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const activeCols = columns.filter((col) => visibleCols[col]);

  const toggleCol = (col) => {
    setVisibleCols((prev) => ({ ...prev, [col]: !prev[col] }));
  };

  const toggleAllCols = (val) => {
    setVisibleCols(columns.reduce((acc, col) => ({ ...acc, [col]: val }), {}));
  };

  const visibleCount = Object.values(visibleCols).filter(Boolean).length;

  const handleExportWithFilter = () => {
    let data = [...filtered];
    console.log(filtered, "data");
    if (dateFrom || dateTo) {
      data = data.filter((item) => {
        const itemDate = new Date(
          item.created_at || item.date || item.createdAt
        );
        if (isNaN(itemDate)) return false;

        if (dateFrom && itemDate < new Date(dateFrom)) return false;
        if (dateTo && itemDate > new Date(dateTo)) return false;

        return true;
      });
    }
    if (startId) {
      data = data.filter((item, index) => {
        const id = item.id || index + 1;
        return Number(id) >= Number(startId);
      });
    }
    console.log("data after filtering:", data);
    downloadCSV(data, "conference_registrations.xlsx");
    setShowExportFilter(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div
        className="bg-[#13161E] border border-[#252836] rounded-2xl shadow-2xl animate-slide-up flex flex-col"
        style={{ maxHeight: "95vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4 p-6 pb-0 relative shrink-0">
          <div className="flex-1 min-w-0 pr-10">
            <h2 className="text-base font-bold text-[#F0F2F8]">
              Breathe Pakistan
            </h2>
            <p className="text-xs text-[#5A607A] mt-1 leading-relaxed">
              Fetch live conference registrations, preview the data table, and
              export as CSV.
            </p>
          </div>
          <button
            onClick={() => handleLogout()}
            className="absolute top-6 right-6 w-12 h-7 rounded-lg bg-[#1F2330] flex items-center justify-center text-white text-xs hover:bg-[#2A2F42] hover:text-[#D0D5E8]"
          >
            Logout
          </button>
        </div>

        <div className="h-px bg-[#1F2330] mx-6 my-4 shrink-0" />

        <div className="flex-1 overflow-hidden flex flex-col px-6 mt-4 min-h-0">
          {status === "loading" && (
            <div className="flex-1 flex flex-col gap-3 overflow-hidden">
              <div className="flex gap-2 mb-1">
                <div className="flex-1 h-9 bg-[#1A1D27] rounded-xl animate-pulse" />
                <div className="w-28 h-9 bg-[#1A1D27] rounded-xl animate-pulse" />
                <div className="w-24 h-9 bg-[#1A1D27] rounded-xl animate-pulse" />
              </div>
              <div className="border border-[#252836] rounded-xl overflow-hidden">
                <div className="flex gap-3 px-3 py-2 bg-[#1A1D27] border-b border-[#252836]">
                  {[40, 80, 120, 160, 120, 100, 80].map((w, i) => (
                    <div
                      key={i}
                      className="h-3 bg-[#252836] rounded animate-pulse shrink-0"
                      style={{ width: w }}
                    />
                  ))}
                </div>
                {Array.from({ length: 8 }).map((_, rowIdx) => (
                  <div
                    key={rowIdx}
                    className="flex items-center gap-3 px-3 py-2.5 border-b border-[#1A1D27]"
                  >
                    <div className="w-10 h-3 bg-[#1A1D27] rounded animate-pulse shrink-0" />
                    <div className="w-10 h-10 rounded-full bg-[#1A1D27] animate-pulse shrink-0" />
                    {[120, 160, 120, 100, 80].map((w, colIdx) => (
                      <div
                        key={colIdx}
                        className="h-3 bg-[#1A1D27] rounded animate-pulse shrink-0"
                        style={{ width: w, opacity: 1 - colIdx * 0.1 }}
                      />
                    ))}
                  </div>
                ))}
              </div>
              <div className="self-end w-32 h-2.5 bg-[#1A1D27] rounded animate-pulse" />
            </div>
          )}
          {status === "error" && (
            <div className="flex-1 flex items-center justify-center text-red-400">
              {errorMsg}
            </div>
          )}
          {status === "success" && (
            <>
              <div className="flex gap-2 mb-3 items-center">
                <input
                  type="text"
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 bg-[#1A1D27] border border-[#252836] rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#3A3F55]"
                />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-[#1A1D27] border border-[#252836] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#3A3F55]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <div className="relative" ref={colPanelRef}>
                  <button
                    onClick={() => setColPanelOpen((p) => !p)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                      colPanelOpen
                        ? "bg-[#252836] border-[#3A3F55] text-[#D0D5E8]"
                        : "bg-[#1A1D27] border-[#252836] text-[#5A607A] hover:text-[#D0D5E8] hover:border-[#3A3F55]"
                    }`}
                  >
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                      <rect
                        x="1"
                        y="1"
                        width="6"
                        height="6"
                        rx="1"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <rect
                        x="9"
                        y="1"
                        width="6"
                        height="6"
                        rx="1"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <rect
                        x="1"
                        y="9"
                        width="6"
                        height="6"
                        rx="1"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <rect
                        x="9"
                        y="9"
                        width="6"
                        height="6"
                        rx="1"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </svg>
                    Columns
                    <span className="bg-[#1A1D27] border border-[#252836] text-[#9BA3BE] rounded px-1 py-0.5 text-[10px]">
                      {visibleCount}/{columns.length}
                    </span>
                  </button>
                  {colPanelOpen && (
                    <div className="absolute right-0 top-full mt-2 z-50 bg-[#13161E] border border-[#252836] rounded-xl shadow-2xl w-56 overflow-hidden">
                      <div className="flex items-center justify-between px-3 py-2 border-b border-[#252836]">
                        <span className="text-[10px] text-[#5A607A] uppercase tracking-wider font-medium">
                          Toggle columns
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => toggleAllCols(true)}
                            className="text-[10px] text-blue-400 hover:text-blue-300"
                          >
                            All
                          </button>
                          <span className="text-[#252836]">·</span>
                          <button
                            onClick={() => toggleAllCols(false)}
                            className="text-[10px] text-[#5A607A] hover:text-[#9BA3BE]"
                          >
                            None
                          </button>
                        </div>
                      </div>
                      <div className="max-h-64 overflow-y-auto py-1">
                        {columns.map((col) => (
                          <label
                            key={col}
                            className="flex items-center gap-2.5 px-3 py-1.5 hover:bg-[#1A1D27] cursor-pointer group"
                          >
                            <input
                              type="checkbox"
                              checked={!!visibleCols[col]}
                              onChange={() => toggleCol(col)}
                              className="w-3.5 h-3.5 rounded accent-blue-500 cursor-pointer shrink-0"
                            />
                            <span className="text-xs text-[#9BA3BE] group-hover:text-[#D0D5E8] truncate capitalize">
                              {col.replace(/_/g, " ")}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 min-h-0 flex flex-col">
                <div className="flex-1 overflow-auto border border-[#252836] rounded-xl">
                  <table className="w-full table-fixed text-xs">
                    <thead className="sticky top-0 bg-[#1A1D27]">
                      <tr>
                        <th className="px-3 py-2 text-left text-white font-Bold">
                          #
                        </th>
                        {activeCols.map((col) => (
                          <th
                            key={col}
                            className="px-3 py-2 text-left text-white font-Bold whitespace-nowrap capitalize"
                          >
                            {col.replace(/_/g, " ")}
                          </th>
                        ))}
                        <th className="px-3 py-2 text-left text-white font-Bold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr>
                          <td
                            colSpan={activeCols.length + 2}
                            className="px-3 py-8 text-center text-[#5A607A]"
                          >
                            No results found
                          </td>
                        </tr>
                      ) : (
                        filtered.map((row, i) => (
                          <tr
                            key={i}
                            className="border-b border-[#1A1D27] hover:bg-[#1A1D27]/50 cursor-pointer"
                          >
                            <td className="px-3 py-2 text-white font-Bold">
                              {i + 1}
                            </td>
                            {activeCols.map((col) => {
                              const value = row[col];
                              return (
                                <td
                                  key={col}
                                  className="px-3 py-2"
                                  onClick={() => {
                                    setSelectedRow(row);
                                    setIsModalOpen(true);
                                  }}
                                >
                                  {col.toLowerCase().includes("profile") ? (
                                    <img
                                      src={value || "/bpLogo.jpeg"}
                                      alt="img"
                                      className="w-10 h-10 rounded-full object-cover"
                                      onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "/bpLogo.jpeg";
                                      }}
                                    />
                                  ) : value ? (
                                    <span className="text-[#D0D5E8] wrap-break-word whitespace-normal block">
                                      {String(value)}
                                    </span>
                                  ) : (
                                    <span className="text-white">—</span>
                                  )}
                                </td>
                              );
                            })}
                            <td className="px-3 py-2">
                              <div className="flex gap-2">
                                <div className="relative">
                                  <button
                                    onClick={() =>
                                      setShowInviteMenu(
                                        showInviteMenu === i ? null : i
                                      )
                                    }
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded text-xs transition-colors"
                                  >
                                    Invite
                                  </button>
                                  {showInviteMenu === i && (
                                    <div className="absolute right-5 mt-2 w-48 bg-[#1A1D27] border border-[#252836] rounded-xl shadow-lg z-50">
                                      <button
                                        onClick={() => {
                                          setShowInviteMenu(null);
                                          generateSingleEInvite(i + 1, row);
                                        }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-[#D0D5E8] hover:bg-[#2A2F42] rounded-t-xl"
                                      >
                                        Download E-Invite
                                      </button>
                                      <button
                                        onClick={async () => {
                                          setShowInviteMenu(null);

                                          const phone = (
                                            row.phone ||
                                            row.phoneNumber ||
                                            row.phone_number ||
                                            row.mobile ||
                                            row.whatsapp ||
                                            ""
                                          )
                                            .toString()
                                            .replace(/\D/g, "");

                                          if (!phone) {
                                            alert(
                                              "No phone number found for this registrant."
                                            );
                                            return;
                                          }

                                          await generateSingleEInvite(
                                            i + 1,
                                            row,
                                            { download: false }
                                          );
                                          const message = encodeURIComponent(
                                            `Dear ${
                                              row.fullName ||
                                              row.name ||
                                              "Participant"
                                            },\n\nYour e-invite for Breathe Pakistan Conference 2026 has been generated and downloaded to your device.\n\nPlease attach the downloaded PDF to this chat.\n\nWe look forward to seeing you at the event! 🎉`
                                          );
                                          setTimeout(() => {
                                            window.open(
                                              `https://wa.me/${phone}?text=${message}`,
                                              "_blank"
                                            );
                                          }, 500);
                                        }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-[#D0D5E8] hover:bg-[#2A2F42] rounded-b-xl"
                                      >
                                        💬 Send on WhatsApp
                                      </button>
                                    </div>
                                  )}
                                </div>
                                <div className="relative">
                                  <button
                                    onClick={() =>
                                      setShowMenu(showMenu === i ? null : i)
                                    }
                                    className="bg-green-600 hover:bg-green-500 text-white px-2 py-1 rounded text-xs transition-colors"
                                  >
                                    Lanyard
                                  </button>

                                  {showMenu === i && (
                                    <div className="absolute right-0 mt-2 w-48 bg-[#1A1D27] border border-[#252836] rounded-xl shadow-lg z-50">
                                      <button
                                        onClick={async () => {
                                          setShowMenu(null);
                                          const extra = hiddenFields[i] ?? {};
                                          generateAllUsersPDF(
                                            { ...row, ...extra },
                                            { withoutImage: false }
                                          );
                                        }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-[#D0D5E8] hover:bg-[#2A2F42] rounded-t-xl"
                                      >
                                        With User Image
                                      </button>

                                      <button
                                        onClick={async () => {
                                          setShowMenu(null);
                                          const extra = hiddenFields[i] ?? {};
                                          generateAllUsersPDF(
                                            { ...row, ...extra },
                                            { withoutImage: true }
                                          );
                                        }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-[#D0D5E8] hover:bg-[#2A2F42] rounded-b-xl"
                                      >
                                        Without User Image
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="text-[10px] text-[#3A3F55] mt-2 text-right">
                {filtered.length} of {rows.length} registrations
              </p>
            </>
          )}
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#1F2330]">
          <div className="grid grid-cols-3 gap-3">
            {status === "success" && (
              <ActionButton
                key={"export_csv"}
                config={{
                  icon: "⬇",
                  title: "Export Data",
                  accent: "rose"
                }}
                onClick={() => setShowExportFilter(true)}
              />
            )}
            {MODALS.map((config) => (
              <ActionButton
                key={config.key}
                config={config}
                onClick={() => setActiveModal(config.key)}
              />
            ))}
          </div>
        </div>
      </div>
      {showExportFilter && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#13161E] p-6 rounded-xl w-87.5 border border-[#252836]">
            <h3 className="text-white mb-4">Export Filters</h3>

            <div className="mb-3">
              <label className="text-xs text-[#5A607A]">Date From</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full mt-1 p-2 bg-[#1A1D27] text-white rounded 
             scheme-light 
             [&::-webkit-calendar-picker-indicator]:invert"
              />
            </div>

            <div className="mb-3">
              <label className="text-xs text-[#5A607A]">Date To</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full mt-1 p-2 bg-[#1A1D27] text-white rounded 
                scheme-light 
                [&::-webkit-calendar-picker-indicator]:invert"
              />
            </div>
            <div className="mb-4">
              <label className="text-xs text-[#5A607A]">Start From ID</label>
              <input
                type="number"
                placeholder="e.g. 100"
                value={startId}
                onChange={(e) => setStartId(e.target.value)}
                className="w-full mt-1 p-2 bg-[#1A1D27] text-white rounded"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowExportFilter(false)}
                className="text-gray-400"
              >
                Cancel
              </button>

              <button
                onClick={handleExportWithFilter}
                className="bg-rose-500 px-4 py-2 rounded text-white"
              >
                Export
              </button>
            </div>
          </div>
        </div>
      )}
      <UserModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        selectedRow={selectedRow}
      />
      {activeModal === "einvitation" && (
        <EInvitationModal
          onClose={() => setActiveModal(null)}
          rowData={rowsData}
        />
      )}
      {activeConfig &&
        activeModal !== "import" &&
        activeModal !== "einvitation" && (
          <Modal
            config={activeConfig}
            onClose={() => setActiveModal(null)}
            accentMap={ACCENT_MAP}
            rowData={rowsData}
          />
        )}
    </div>
  );
}

export default Dashboard;
