"use client";
import { useEffect, useState } from "react";
import Calendar from "@/components/Calender";
import { Card, CardContent } from "@/components/ui/Card";
import TaskModal from "@/components/TaskModal";
import Link from "next/link"; // ⬅️ buat routing
import { FolderIcon } from "@heroicons/react/24/outline"; // ⬅️ buat icon folder
import { withAuth } from "../config/with-auth";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);
const TZ = "Asia/Jakarta";

type Project = {
  id: number;
  name: string;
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
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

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

  if (loading) return <p className="p-6">Loading...</p>;

  const groupedTasks: Record<string, Task[]> = {
    TODO: tasks.filter((t) => t.status === "TODO"),
    IN_PROGRESS: tasks.filter((t) => t.status === "IN_PROGRESS"),
    DONE: tasks.filter((t) => t.status === "DONE"),
  };

  const colors: Record<string, string> = {
    TODO: "#fbbf24", // kuning
    IN_PROGRESS: "#3b82f6", // biru
    DONE: "#22c55e", // hijau
  };

  // 🔹 Data Gantt Chart
  const ganttData = tasks
    .filter((t) => t.startDate && t.dueDate)
    .map((t) => {
      const start = dayjs(t.startDate.replace(" WIB", "")).tz(TZ);
      const end = dayjs(t.dueDate.replace(" WIB", "")).tz(TZ);

      const startMonth = start.month(); // 0–11
      const endMonth = end.month(); // 0–11
      const duration = Math.max(1, endMonth - startMonth + 1);

      return {
        name: t.title,
        project: t.project?.name || "No Project",
        startOffset: startMonth,
        duration,
        color: colors[t.status],
      };
    });

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-2 rounded shadow text-xs">
          <p className="font-semibold">{data.name}</p>
          <p className="text-slate-500">{data.project}</p>
          <p>Start: {dayjs().month(data.startOffset).format("MMMM")}</p>
          <p>Duration: {data.duration} month(s)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-900">
          Project overview / All Projects
        </h1>
        <img
          src="https://i.pravatar.cc/40"
          className="w-10 h-10 rounded-full"
          alt="user"
        />
      </header>

      {/* Calendar + Progress */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Calendar */}
        <div className="bg-white p-5 rounded-xl shadow h-full flex">
          <CardContent className="p-4 w-full">
            <Calendar />
          </CardContent>
        </div>

        {/* Project progress */}
        <div className="bg-white p-5 rounded-xl shadow h-full flex">
          <CardContent className="p-4 w-full">
            <h3 className="font-semibold mb-4">Project progress</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={ganttData}
                layout="vertical"
                margin={{ left: 80 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  domain={[0, 11]}
                  ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]}
                  tickFormatter={(m) =>
                    [
                      "Jan",
                      "Feb",
                      "Mar",
                      "Apr",
                      "May",
                      "Jun",
                      "Jul",
                      "Aug",
                      "Sep",
                      "Oct",
                      "Nov",
                      "Dec",
                    ][m]
                  }
                />
                <YAxis dataKey="name" type="category" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="startOffset" stackId="a" fill="transparent" />
                <Bar dataKey="duration" stackId="a">
                  {ganttData.map((d, i) => (
                    <rect key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </div>
      </div>

      {/* Row 2: Project directory + Tasks Board */}
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Project Directory */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">Project directory</h3>
          <ul className="space-y-3">
            {loading ? (
              <p className="text-gray-400 text-sm">Loading projects...</p>
            ) : projects.length > 0 ? (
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
                </li>
              ))
            ) : (
              <p className="text-gray-400 text-sm">No projects yet</p>
            )}
          </ul>
        </div>

        {/* Tasks Board (To Do, In Progress, Done) */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* To Do */}
          <div className="bg-white p-5 rounded-xl shadow flex flex-col">
            <h3 className="font-semibold mb-4 text-gray-700">To Do</h3>
            <ul className="space-y-2 flex-1 overflow-y-auto">
              {tasks
                .filter((t) => t.status === "TODO")
                .map((t) => (
                  <li
                    key={t.id}
                    className="p-2 rounded-md bg-gray-100 text-sm text-gray-700"
                  >
                    {t.title}
                  </li>
                ))}
            </ul>
          </div>

          {/* In Progress */}
          <div className="bg-white p-5 rounded-xl shadow flex flex-col">
            <h3 className="font-semibold mb-4 text-yellow-600">In Progress</h3>
            <ul className="space-y-2 flex-1 overflow-y-auto">
              {tasks
                .filter((t) => t.status === "IN_PROGRESS")
                .map((t) => (
                  <li
                    key={t.id}
                    className="p-2 rounded-md bg-yellow-50 text-sm text-yellow-700"
                  >
                    {t.title}
                  </li>
                ))}
            </ul>
          </div>

          {/* Done */}
          <div className="bg-white p-5 rounded-xl shadow flex flex-col">
            <h3 className="font-semibold mb-4 text-green-600">Done</h3>
            <ul className="space-y-2 flex-1 overflow-y-auto">
              {tasks
                .filter((t) => t.status === "DONE")
                .map((t) => (
                  <li
                    key={t.id}
                    className="p-2 rounded-md bg-green-50 text-sm text-green-700"
                  >
                    {t.title}
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {selectedTask && (
        <TaskModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </div>
  );
}

export default withAuth(Dashboard); 
