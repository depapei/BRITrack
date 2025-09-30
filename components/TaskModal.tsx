"use client";

import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import toast from "react-hot-toast";

interface TaskModalProps {
  isOpen: boolean;
  task: any;
  onClose: () => void;
  onSave: () => void;
}

// 🔹 Helper format ms → HH.MM.SS
function formatDuration(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(
    2,
    "0"
  );
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${hours}.${minutes}.${seconds}`;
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
  const [description, setDescription] = useState(task?.description || "");
  const [isLoading, setIsLoading] = useState(false);

  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");

  const actualDuration = [hours, minutes, seconds]
    .map((val) => val.padStart(2, "0"))
    .join(".");

  const isValidDuration = () => {
    const hh = parseInt(hours || "0", 10);
    const mm = parseInt(minutes || "0", 10);
    const ss = parseInt(seconds || "0", 10);
    return hh >= 0 && mm >= 0 && mm < 60 && ss >= 0 && ss < 60;
  };

  if (!isOpen || !task) return null;

  const handleSave = async () => {
    if (!status) {
      toast.error("Status wajib diisi.");
      return;
    }

    if (!description.trim()) {
      toast.error("Description wajib diisi.");
      return;
    }

    if (!actualStart) {
      toast.error("Actual Start wajib diisi.");
      return;
    }

    if (!actualEnd) {
      toast.error("Actual End wajib diisi.");
      return;
    }

    const startDate = new Date(actualStart);
    const endDate = new Date(actualEnd);
    if (endDate < startDate) {
      toast.error("Actual End tidak boleh lebih awal dari Actual Start.");
      return;
    }

    // ✅ Wajib isi lengkap HH, MM, SS
    if (!hours || !minutes || !seconds) {
      toast.error("Actual Duration wajib diisi lengkap (HH, MM, SS).");
      return;
    }

    // ✅ Validasi nilai
    if (!isValidDuration()) {
      toast.error(
        "Actual Duration harus format valid (HH 00+, MM 0-59, SS 0-59)."
      );
      return;
    }

    const durationInMinutes =
      parseInt(hours || "0", 10) * 60 +
      parseInt(minutes || "0", 10) +
      Math.floor(parseInt(seconds || "0", 10) / 60);

    setIsLoading(true);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...task,
          status,
          description,
          actualStart: new Date(actualStart),
          actualEnd: new Date(actualEnd),
          actualDuration: durationInMinutes,
        }),
      });

      if (!res.ok) throw new Error("Gagal menyimpan task");

      toast.success("Task berhasil diperbarui ✅");
      onSave();
      onClose();
    } catch (err) {
      console.error("Error updating task:", err);
      toast.error("Gagal menyimpan task ❌");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 transition-opacity duration-300"
        aria-hidden="true"
      />

      {/* Modal wrapper */}
      <div className="fixed inset-0 flex items-center justify-center px-4">
        <DialogPanel className="w-full max-w-2xl sm:max-w-3xl lg:max-w-4xl mx-auto rounded-2xl bg-white shadow-2xl transform transition-all duration-300 p-0">
          {/* Header */}
          <div className="flex justify-between items-center px-8 py-5 border-b border-gray-200">
            <DialogTitle className="text-xl font-semibold text-gray-900">
              Edit Task
            </DialogTitle>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100"
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-8 max-h-[70vh] overflow-y-auto">
            {/* Estimasi (read-only) */}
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
                  className="w-full border border-gray-200 rounded-lg p-3 bg-gray-50 text-gray-500 cursor-not-allowed"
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
                  className="w-full border border-gray-200 rounded-lg p-3 bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600">
                  Estimasi Duration (HH.MM.SS)
                </label>
                <input
                  type="text"
                  value={
                    task.startDate && task.dueDate
                      ? formatDuration(
                          new Date(task.dueDate).getTime() -
                            new Date(task.startDate).getTime()
                        )
                      : ""
                  }
                  disabled
                  className="w-full border border-gray-200 rounded-lg p-3 bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Actual (editable) */}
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
                <label className="block text-sm text-gray-600">
                  Description
                </label>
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
                <label className="block text-sm text-gray-600">
                  Actual End
                </label>
                <input
                  type="datetime-local"
                  value={actualEnd}
                  onChange={(e) => setActualEnd(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
              </div>

              {/* 🔹 Input HH MM SS pisah */}
              <div>
                <label className="block text-sm text-gray-600">
                  Actual Duration
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="HH"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="w-1/3 border border-gray-300 rounded-lg p-3 text-center"
                  />
                  <input
                    type="number"
                    placeholder="MM"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="w-1/3 border border-gray-300 rounded-lg p-3 text-center"
                  />
                  <input
                    type="number"
                    placeholder="SS"
                    value={seconds}
                    onChange={(e) => setSeconds(e.target.value)}
                    className="w-1/3 border border-gray-300 rounded-lg p-3 text-center"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Format: HH.MM.SS → {actualDuration}
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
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
        </DialogPanel>
      </div>
    </Dialog>
  );
}
