"use client";
import { useEffect, useState } from "react";
import Calendar from "@/components/Calender";
import Link from "next/link";
import { FolderIcon, EyeIcon } from "@heroicons/react/24/outline";
import { withAuth } from "../config/with-auth";
import ProjectPreviewModal from "@/components/ProjectPreviewModal";
import { Chart } from "react-google-charts";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

type Project = {
  id: number;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  members: { user: { id: number; name: string; email: string } }[];
};

type Task = {
  id: number;
  title: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  startDate: string;
  dueDate: string;
  project: { id: number; name: string };
};

const Dashboard = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const [isOpen, setIsOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const openPreview = (p: Project) => {
    setSelectedProject(p);
    setIsOpen(true);
  };
  const closePreview = () => {
    setIsOpen(false);
    setSelectedProject(null);
  };

  // 🔹 Periode Gantt: Jan–Jun / Jul–Des
  const [currentStartDate, setCurrentStartDate] = useState(
    dayjs().month() < 6
      ? dayjs().startOf("year")
      : dayjs().month(6).startOf("month"),
  );
  const currentEndDate = currentStartDate.add(5, "month").endOf("month");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resProjects = await fetch("/api/projects", { cache: "no-store" });
        setProjects(await resProjects.json());

        const resTasks = await fetch("/api/tasks", { cache: "no-store" });
        setTasks(await resTasks.json());
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p className="p-6 animate-pulse">Loading...</p>;

  // Filter project yang overlap periode 6 bulan
  const visibleProjects = projects.filter((p) => {
    if (!p.startDate || !p.endDate) return false;
    const projectStart = dayjs(p.startDate);
    const projectEnd = dayjs(p.endDate);
    return (
      projectEnd.isAfter(currentStartDate) &&
      projectStart.isBefore(currentEndDate)
    );
  });

  // 🔹 Siapkan data chart
  const chartData = [
    [
      { type: "string", label: "Project ID" },
      { type: "string", label: "Project Name" },
      { type: "date", label: "Start Date" },
      { type: "date", label: "End Date" },
      { type: "number", label: "Duration" },
      { type: "number", label: "Percent Complete" },
      { type: "string", label: "Dependencies" },
    ],
    ...(visibleProjects.length > 0
      ? visibleProjects.map((p) => {
          const projectTasks = tasks.filter((t) => t.project.id === p.id);
          const percentComplete =
            projectTasks.length === 0
              ? 0
              : (projectTasks.filter((t) => t.status === "DONE").length /
                  projectTasks.length) *
                100;

          const start = p.startDate
            ? dayjs(p.startDate).isBefore(currentStartDate)
              ? currentStartDate.toDate()
              : new Date(p.startDate)
            : currentStartDate.toDate();

          const end = p.endDate
            ? dayjs(p.endDate).isAfter(currentEndDate)
              ? currentEndDate.toDate()
              : new Date(p.endDate)
            : currentEndDate.toDate();

          return [
            String(p.id),
            p.name,
            start,
            end,
            null,
            percentComplete,
            null,
          ];
        })
      : [
          [
            "0",
            "No Project",
            currentStartDate.toDate(),
            currentEndDate.toDate(),
            null,
            0,
            null,
          ],
        ]),
  ];

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-900">
          Project overview / All Projects
        </h1>
      </header>

      {/* Calendar + Gantt Chart */}
      <div className="grid md:grid-cols-2 gap-6">
        <Calendar />

        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">Project progress</h3>

          {/* Navigation 6 bulan */}
          <div className="flex justify-between items-center mb-2">
            <button
              onClick={() =>
                setCurrentStartDate((prev) =>
                  prev.month() < 6
                    ? prev.subtract(1, "year").month(6)
                    : prev.month(0),
                )
              }
              className="px-3 py-1 bg-gray-200 rounded"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              {currentStartDate.format("MMM YYYY")} -{" "}
              {currentEndDate.format("MMM YYYY")}
            </span>
            <button
              onClick={() =>
                setCurrentStartDate((prev) =>
                  prev.month() < 6
                    ? prev.month(6)
                    : prev.add(1, "year").month(0),
                )
              }
              className="px-3 py-1 bg-gray-200 rounded"
            >
              Next
            </button>
          </div>

          <Chart
            chartType="Gantt"
            width="100%"
            height={Math.max(visibleProjects.length * 40 + 50, 100)}
            loader={<div>Loading Chart...</div>}
            data={chartData}
            options={{
              gantt: {
                trackHeight: 30,
                labelStyle: { fontSize: 14 },
                percentEnabled: true,
              },
            }}
          />
        </div>
      </div>

      {/* Project directory + Task board */}
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Project Directory */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">Project directory</h3>
          <ul className="space-y-3">
            {projects.length > 0 ? (
              projects.map((p) => (
                <li
                  key={p.id}
                  className="flex justify-between items-center border-b pb-2"
                >
                  <Link
                    href={`/projectoverview/${p.id}`}
                    className="flex items-center gap-2 hover:underline"
                  >
                    <FolderIcon className="w-5 h-5 text-gray-400" />
                    <span>{p.name}</span>
                  </Link>
                  <button
                    onClick={() => openPreview(p)}
                    className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
                  >
                    <EyeIcon className="w-4 h-4" />
                  </button>
                </li>
              ))
            ) : (
              <p className="text-gray-400 text-sm">No projects yet</p>
            )}
          </ul>
        </div>

        {/* Tasks Board */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* To Do */}
          <div className="bg-blue-700 rounded-xl shadow flex flex-col text-white">
            <div className="p-4 border-b border-white/20">
              <h3 className="font-semibold">To Do</h3>
            </div>
            <ul className="space-y-2 flex-1 overflow-y-auto p-4">
              {tasks
                .filter((t) => t.status === "TODO")
                .map((t) => (
                  <li
                    key={t.id}
                    className="p-2 rounded-md bg-white/20 backdrop-blur-sm text-sm"
                  >
                    {t.title}
                  </li>
                ))}
            </ul>
          </div>

          {/* In Progress */}
          <div className="bg-orange-500 rounded-xl shadow flex flex-col text-white">
            <div className="p-4 border-b border-white/20">
              <h3 className="font-semibold">In Progress</h3>
            </div>
            <ul className="space-y-2 flex-1 overflow-y-auto p-4">
              {tasks
                .filter((t) => t.status === "IN_PROGRESS")
                .map((t) => (
                  <li
                    key={t.id}
                    className="p-2 rounded-md bg-white/20 backdrop-blur-sm text-sm"
                  >
                    {t.title}
                  </li>
                ))}
            </ul>
          </div>

          {/* Done */}
          <div className="bg-green-600 rounded-xl shadow flex flex-col text-white">
            <div className="p-4 border-b border-white/20">
              <h3 className="font-semibold">Done</h3>
            </div>
            <ul className="space-y-2 flex-1 overflow-y-auto p-4">
              {tasks
                .filter((t) => t.status === "DONE")
                .map((t) => (
                  <li
                    key={t.id}
                    className="p-2 rounded-md bg-white/20 backdrop-blur-sm text-sm"
                  >
                    {t.title}
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Project Preview Modal */}
      <ProjectPreviewModal
        isOpen={isOpen}
        onClose={closePreview}
        project={selectedProject}
      />
    </div>
  );
};

export default withAuth(Dashboard);
