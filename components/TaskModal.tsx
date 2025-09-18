"use client";

import { useState, useEffect } from "react";

interface TaskModalProps {
  isOpen: boolean;
  task: any;
  onClose: () => void;
  onSave: () => void;
}

export default function TaskModal({
  isOpen,
  task,
  onClose,
  onSave,
}: TaskModalProps) {
  const [status, setStatus] = useState(task?.status || "TODO");
  const [actualStart, setActualStart] = useState(task?.actualStart || "");
  const [actualEnd, setActualEnd] = useState(task?.actualEnd || "");
  const [actualDuration, setActualDuration] = useState(
    task?.actualDuration || ""
  );
  const [description, setDescription] = useState(task?.description || "");
  const [isLoading, setIsLoading] = useState(false);

  // 🔹 Kalkulasi otomatis actualDuration
  useEffect(() => {
    if (actualStart && actualEnd) {
      const start = new Date(actualStart);
      const end = new Date(actualEnd);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end >= start) {
        const diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60); // jam
        setActualDuration(diff.toFixed(2));
      } else {
        setActualDuration("");
      }
    }
  }, [actualStart, actualEnd]);

  if (!isOpen || !task) return null;

 const handleSave = async () => {
   if (!status || !description) {
     alert("Please fill in all required fields.");
     return;
   }

   setIsLoading(true);
   try {
     await fetch(`/api/tasks/${task.id}`, {
       method: "PUT",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
         ...task,
         status,
         description,
         actualStart: actualStart ? new Date(actualStart) : null,
         actualEnd: actualEnd ? new Date(actualEnd) : null,
         actualDuration: actualDuration ? Number(actualDuration) : null,
       }),
     });
     onSave();
     onClose();
   } catch (err) {
     console.error("Error updating task:", err);
     alert("Failed to save task. Please try again.");
   } finally {
     setIsLoading(false);
   }
 };


  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-4 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      role="dialog"
      aria-labelledby="modal-title"
      aria-modal="true"
    >
      {/* 🔹 Overlay */}
      <div
        className="fixed inset-0 bg-black/60 transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 🔹 Modal Card */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl sm:max-w-4xl relative z-10 transform transition-all duration-300 scale-100 sm:scale-105">
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-5 border-b border-gray-200">
          <h2 id="modal-title" className="text-xl font-semibold text-gray-900">
            Edit Task
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
          {/* 🔸 Estimasi (read-only) */}
          <div className="space-y-5">
            <h3 className="text-sm font-medium text-gray-700">Estimasi</h3>

            <div>
              <label className="block text-sm text-gray-600">
                Estimasi Start
              </label>
              <input
                type="datetime-local"
                value={
                  task.startDate
                    ? new Date(task.startDate).toISOString().slice(0, 16)
                    : ""
                }
                disabled
                className="w-full border border-gray-200 rounded-lg p-3 bg-gray-50 text-gray-500 cursor-not-allowed focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600">
                Estimasi End
              </label>
              <input
                type="datetime-local"
                value={
                  task.dueDate
                    ? new Date(task.dueDate).toISOString().slice(0, 16)
                    : ""
                }
                disabled
                className="w-full border border-gray-200 rounded-lg p-3 bg-gray-50 text-gray-500 cursor-not-allowed focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600">
                Estimasi Duration (hours)
              </label>
              <input
                type="text"
                value={
                  task.startDate && task.dueDate
                    ? (
                        (new Date(task.dueDate).getTime() -
                          new Date(task.startDate).getTime()) /
                        (1000 * 60 * 60)
                      ).toFixed(2)
                    : ""
                }
                disabled
                className="w-full border border-gray-200 rounded-lg p-3 bg-gray-50 text-gray-500 cursor-not-allowed focus:outline-none"
              />
            </div>
          </div>

          {/* 🔸 Actual (editable) */}
          <div className="space-y-5">
            <h3 className="text-sm font-medium text-gray-700">Actual</h3>

            <div>
              <label className="block text-sm text-gray-600">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              >
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="DONE">DONE</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition resize-y"
                rows={4}
                placeholder="Enter task description"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600">
                Actual Start
              </label>
              <input
                type="datetime-local"
                value={actualStart}
                onChange={(e) => setActualStart(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600">Actual End</label>
              <input
                type="datetime-local"
                value={actualEnd}
                onChange={(e) => setActualEnd(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600">
                Actual Duration (hours)
              </label>
              <input
                type="number"
                value={actualDuration}
                onChange={(e) => setActualDuration(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                readOnly
              />
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-4 px-8 py-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center gap-2"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
                Saving...
              </>
            ) : (
              "Save"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
