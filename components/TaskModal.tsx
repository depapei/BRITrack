"use client";
import { useState } from "react";
import { Dialog } from "@headlessui/react";
import dayjs from "dayjs";

type TaskModalProps = {
  task: any;
  onClose: () => void;
};

export default function TaskModal({ task, onClose }: TaskModalProps) {
  const [status, setStatus] = useState(task.status);
  const [actualStart, setActualStart] = useState(task.actualStart || "");
  const [actualEnd, setActualEnd] = useState(task.actualEnd || "");

  const handleSave = async () => {
    const actualDuration =
      actualStart && actualEnd
        ? dayjs(actualEnd).diff(dayjs(actualStart), "day")
        : null;

    const payload = {
      status,
      actualStart,
      actualEnd,
      actualDuration,
    };

    await fetch(`/api/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    onClose();
  };

  return (
    <Dialog open={true} onClose={onClose} className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30" />
      <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-xl p-6">
        <h2 className="text-xl font-semibold mb-4">{task.title}</h2>
        <div className="space-y-4">
          <div>
            <label>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border rounded p-2"
            >
              <option value="TODO">TODO</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="DONE">DONE</option>
            </select>
          </div>

          <div>
            <label>Actual Start</label>
            <input
              type="date"
              value={actualStart ? dayjs(actualStart).format("YYYY-MM-DD") : ""}
              onChange={(e) => setActualStart(e.target.value)}
              className="w-full border rounded p-2"
            />
          </div>

          <div>
            <label>Actual End</label>
            <input
              type="date"
              value={actualEnd ? dayjs(actualEnd).format("YYYY-MM-DD") : ""}
              onChange={(e) => setActualEnd(e.target.value)}
              className="w-full border rounded p-2"
            />
          </div>

          {actualStart && actualEnd && (
            <p className="text-sm text-gray-600">
              Actual Duration:{" "}
              {dayjs(actualEnd).diff(dayjs(actualStart), "day")} days
            </p>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button className="px-4 py-2 rounded bg-gray-200" onClick={onClose}>
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded bg-blue-600 text-white"
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      </div>
    </Dialog>
  );
}
