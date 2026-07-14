import React, { useState, useMemo } from "react";
import { FiCheck, FiTrash2, FiDownload, FiClock, FiX } from "react-icons/fi";
import { HiOutlineClipboardDocumentCheck } from "react-icons/hi2";

// npm install jspdf   (needed only for the admin PDF export)
import jsPDF from "jspdf";

const initialChecklist = [
  {
    id: 1,
    title: "Sweep the Floors",
    done: true,
  },
  { id: 2, title: "Mop the Floors", done: true },
  {
    id: 3,
    title: "Dust and Clean Furniture",
    done: false,
  },
  {
    id: 4,
    title: "Prepare Morning Tea",
    done: false,
  },
  { id: 5, title: "Prepare Evening Tea", done: false },

  {
    id: 6,
    title: "Prepare and Serve Lunch",
    done: false,
  },
  {
    id: 7,
    title: "Turn Off Lights, Fans, Taps, and Other Electrical Appliances",
    done: false,
  },
  {
    id: 8,
    title: "Prepare Evening Snacks",
    done: false,
  },
  { id: 8, title: "Perform End-of-Day House Inspection", done: true },
  {
    id: 10,
    title: "Schedule Client Appointments",
    done: false,
  },
];

const formatTimestamp = (date) =>
  date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/**
 * Props:
 * - darkMode: boolean
 * - isAdmin: boolean  -> controls visibility of "Download PDF" and "History".
 *   The backend should pass the logged-in user's role here, e.g. isAdmin={user.role === "admin"}.
 */
const CheckList = ({ darkMode, isAdmin = false }) => {
  const [items, setItems] = useState(initialChecklist);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const logHistory = (title, action) => {
    setHistory((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        title,
        action,
        time: new Date(),
      },
      ...prev,
    ]);
  };

  // Yes -> marks task done (auto-checks the checkbox)
  // No  -> marks task not done
  const setStatus = (id, done) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (item.done !== done) {
          logHistory(
            item.title,
            done ? "Marked as Yes (completed)" : "Marked as No (pending)",
          );
        }
        return { ...item, done };
      }),
    );
  };

  const completedCount = items.filter((i) => i.done).length;
  const totalCount = items.length;
  const progress =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const cardBg = darkMode
    ? "bg-[#1a2233] border-gray-700"
    : "bg-white border-[#E8E7EC]";
  const headingCls = darkMode ? "text-white" : "text-[#1F2937]";
  const subTextCls = darkMode ? "text-gray-400" : "text-[#777777]";

  // ---- Admin-only: PDF export ----
  const handleDownloadPdf = () => {
    const doc = new jsPDF();
    const marginX = 14;
    let y = 18;

    doc.setFontSize(16);
    doc.setFont(undefined, "bold");
    doc.text("Onboarding Checklist", marginX, y);

    doc.setFontSize(10);
    doc.setFont(undefined, "normal");
    y += 7;
    doc.text(
      `Completed: ${completedCount}/${totalCount} (${progress}%)`,
      marginX,
      y,
    );
    y += 5;
    doc.text(`Generated: ${formatTimestamp(new Date())}`, marginX, y);

    y += 10;
    doc.setDrawColor(200);
    doc.line(marginX, y, 196, y);
    y += 8;

    doc.setFontSize(11);
    items.forEach((item, index) => {
      if (y > 280) {
        doc.addPage();
        y = 18;
      }
      const status = item.done ? "Yes" : "No";
      doc.setFont(undefined, "bold");
      doc.text(`${index + 1}.`, marginX, y);
      doc.setFont(undefined, "normal");
      doc.text(item.title, marginX + 8, y);
      doc.setFont(undefined, "bold");
      doc.text(status, 180, y);
      doc.setFont(undefined, "normal");
      y += 8;
    });

    doc.save("onboarding-checklist.pdf");
    logHistory("Full checklist", "Downloaded as PDF");
  };

  return (
    <div className={`rounded-3xl border p-5 sm:p-6 ${cardBg}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ACC822]/15">
            <HiOutlineClipboardDocumentCheck
              size={22}
              className="text-[#ACC822]"
            />
          </div>
          <div>
            <h2 className={`text-[18px] font-semibold ${headingCls}`}>
              Onboarding Checklist
            </h2>
            <p className={`text-[13px] ${subTextCls}`}>
              {completedCount} of {totalCount} tasks completed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Progress bar */}
          <div className="flex items-center gap-2">
            <div className="w-32 h-2.5 rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#ACC822] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className={`text-[13px] font-semibold ${headingCls}`}>
              {progress}%
            </span>
          </div>

          {/* Admin-only controls */}
          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowHistory(true)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-medium transition-colors duration-200
                ${
                  darkMode
                    ? "border-gray-700 text-gray-200 hover:bg-gray-800"
                    : "border-[#E8E7EC] text-gray-600 hover:bg-[#F7F8F5]"
                }`}
              >
                <FiClock size={15} />
                History
              </button>
              <button
                onClick={handleDownloadPdf}
                className="flex items-center gap-1.5 rounded-xl bg-[#ACC822] px-3 py-2 text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-[#96b31d]"
              >
                <FiDownload size={15} />
                Download PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-2.5">
        {items.map((item) => (
          <div
            key={item.id}
            className={`group flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3 transition-all duration-200
            ${
              darkMode
                ? "border-gray-700 hover:bg-gray-800"
                : "border-[#F0F0F0] hover:bg-[#F7F8F5]"
            }`}
          >
            {/* Checkbox (reflects Yes/No state automatically) */}
            <div
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200
              ${
                item.done
                  ? "bg-[#ACC822] border-[#ACC822]"
                  : darkMode
                    ? "border-gray-600"
                    : "border-gray-300"
              }`}
            >
              {item.done && (
                <FiCheck size={15} className="text-white" strokeWidth={3} />
              )}
            </div>

            {/* Title */}
            <p
              className={`flex-1 min-w-[140px] text-[14px] sm:text-[15px] transition-all duration-200
              ${
                item.done
                  ? "line-through text-gray-400"
                  : darkMode
                    ? "text-gray-200"
                    : "text-gray-700"
              }`}
            >
              {item.title}
            </p>

            {/* Yes / No buttons */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                onClick={() => setStatus(item.id, true)}
                aria-pressed={item.done}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors duration-200 border
                ${
                  item.done
                    ? "bg-[#ACC822] border-[#ACC822] text-white"
                    : darkMode
                      ? "border-gray-600 text-gray-300 hover:border-[#ACC822] hover:text-[#ACC822]"
                      : "border-gray-300 text-gray-500 hover:border-[#ACC822] hover:text-[#ACC822]"
                }`}
              >
                Yes
              </button>
              <button
                onClick={() => setStatus(item.id, false)}
                aria-pressed={!item.done}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors duration-200 border
                ${
                  !item.done
                    ? "bg-red-500 border-red-500 text-white"
                    : darkMode
                      ? "border-gray-600 text-gray-300 hover:border-red-400 hover:text-red-400"
                      : "border-gray-300 text-gray-500 hover:border-red-400 hover:text-red-500"
                }`}
              >
                No
              </button>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div className="text-center py-10">
            <p className={`text-[14px] ${subTextCls}`}>
              🎉 All tasks completed — great job!
            </p>
          </div>
        )}
      </div>

      {/* Admin-only: History modal */}
      {isAdmin && showHistory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setShowHistory(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl border p-5 shadow-xl ${cardBg}`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-[16px] font-semibold ${headingCls}`}>
                Activity History
              </h3>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Close history"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2">
              {history.length === 0 ? (
                <p className={`text-[13px] ${subTextCls}`}>
                  No activity recorded yet.
                </p>
              ) : (
                history.map((entry) => (
                  <div
                    key={entry.id}
                    className={`rounded-xl border px-3 py-2 text-[13px] ${
                      darkMode ? "border-gray-700" : "border-[#F0F0F0]"
                    }`}
                  >
                    <p className={headingCls}>{entry.title}</p>
                    <p className={subTextCls}>
                      {entry.action} · {formatTimestamp(entry.time)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckList;
