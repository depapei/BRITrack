"use client";

import { useState } from "react";
import TaskModal from "./TaskModal";

export default function TaskByUser({
  tasks,
  onTaskUpdated,
}: {
  tasks: any[];
  onTaskUpdated: () => void;
}) {
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);
  const [deleteTaskTitle, setDeleteTaskTitle] = useState<string>("");

  const handleDelete = async (taskId: number) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onTaskUpdated(); // Refresh data setelah hapus
      } else {
        console.error("Error deleting task:", await res.json());
        alert("Failed to delete task. Please try again.");
      }
    } catch (err) {
      console.error("Error deleting task:", err);
      alert("Failed to delete task. Please try again.");
    }
  };

  const openDeleteConfirm = (taskId: number, taskTitle: string) => {
    setDeleteTaskId(taskId);
    setDeleteTaskTitle(taskTitle);
  };

  const closeDeleteConfirm = () => {
    setDeleteTaskId(null);
    setDeleteTaskTitle("");
  };

  const confirmDelete = () => {
    if (deleteTaskId !== null) {
      handleDelete(deleteTaskId);
      closeDeleteConfirm();
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <h3 className="font-semibold mb-4 text-lg text-gray-900">Tasks</h3>
      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer flex justify-between items-center"
            onClick={() => setSelectedTask(task)}
          >
            <div>
              <p className="font-medium text-gray-800">{task.title}</p>
              <p className="text-sm text-gray-500">{task.status}</p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation(); // Mencegah modal edit terbuka saat klik delete
                openDeleteConfirm(task.id, task.title);
              }}
              className="text-red-500 hover:text-red-700 transition-colors p-2 rounded-full hover:bg-red-50"
              aria-label={`Delete task ${task.title}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5-4h4a1 1 0 011 1v1H9V4a1 1 0 011-1zm-7 4h18"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Modal Edit */}
      {selectedTask && (
        <TaskModal
          isOpen={!!selectedTask}
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onSave={onTaskUpdated}
        />
      )}

      {/* Modal Konfirmasi Hapus */}
      {/* Modal Konfirmasi Hapus */}
      {deleteTaskId !== null && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/60 transition-opacity duration-300"
            onClick={closeDeleteConfirm}
            aria-hidden="true"
          />

          {/* Modal Card */}
          <div
            className="fixed inset-0 z-50 flex items-center justify-center px-4 transition-opacity duration-300 opacity-100"
            role="dialog"
            aria-labelledby="delete-modal-title"
            aria-modal="true"
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10 transform transition-all duration-300 scale-100">
              {/* Header */}
              <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
                <h2
                  id="delete-modal-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  Confirm Delete
                </h2>
                <button
                  onClick={closeDeleteConfirm}
                  className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100"
                  aria-label="Close delete confirmation"
                >
                  ✕
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="text-gray-700">
                  Are you sure you want to delete the task{" "}
                  <span className="font-medium">
                    &quot;{deleteTaskTitle}&quot;
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
                <button
                  onClick={closeDeleteConfirm}
                  className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
