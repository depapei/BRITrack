"use client";
import { Dialog } from "@headlessui/react";
import { XMarkIcon, CalendarDaysIcon } from "@heroicons/react/24/outline";
import dayjs from "dayjs";

type ProjectPreviewModalProps = {
  isOpen: boolean;
  onClose: () => void;
  project: {
    id: number;
    name: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    members: { user: { id: number; name: string; email: string } }[];
  } | null;
};

export default function ProjectPreviewModal({
  isOpen,
  onClose,
  project,
}: ProjectPreviewModalProps) {
  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      />

      {/* Panel Wrapper */}
      <div className="fixed inset-0 flex items-center justify-center p-6">
        <Dialog.Panel
          className={`mx-auto w-full max-w-3xl rounded-2xl bg-white p-8 shadow-2xl relative transform transition-all duration-300 ${
            isOpen
              ? "scale-100 opacity-100 translate-y-0"
              : "scale-95 opacity-0 translate-y-4"
          }`}
        >
          {/* Tombol Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
          >
            <XMarkIcon className="h-7 w-7" />
          </button>

          {/* Title */}
          <Dialog.Title className="text-3xl font-bold text-blue-900 mb-6">
            {project?.name}
          </Dialog.Title>

          {/* Description */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-2">Description</h3>
            <p className="text-gray-600 leading-relaxed">
              {project?.description || "No description provided."}
            </p>
          </div>

          {/* Timeline */}
          <div className="mb-6 border-t border-b py-4 flex gap-10 text-gray-700">
            <div className="flex items-center gap-2">
              <CalendarDaysIcon className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">Start Date</p>
                <p className="font-medium">
                  {project?.startDate
                    ? dayjs(project.startDate).format("DD MMM YYYY")
                    : "-"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CalendarDaysIcon className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-500">End Date</p>
                <p className="font-medium">
                  {project?.endDate
                    ? dayjs(project.endDate).format("DD MMM YYYY")
                    : "-"}
                </p>
              </div>
            </div>
          </div>

          {/* Members */}
          <div>
            <h3 className="flex items-center gap-2 font-semibold text-gray-800 mb-3">
              PIC
            </h3>
            {project?.members?.length ? (
              <ul className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                {project.members.map((m) => (
                  <li
                    key={m.user.id}
                    className="px-3 py-2 bg-gray-50 rounded-md border text-gray-700 hover:shadow-md transition"
                  >
                    {m.user.name}
                    <p className="text-xs text-gray-500">{m.user.email}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No members assigned.</p>
            )}
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
