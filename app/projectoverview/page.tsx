"use client";
import { useEffect, useState } from "react";
import Calendar from "@/components/Calender";
import { Card, CardContent } from "@/components/ui/Card";
import TaskModal from "@/components/TaskModal";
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

export default function ProjectOverviewPage() {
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
        <Card>
          <CardContent className="p-4">
            <Calendar />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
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
                {/* Invisible offset */}
                <Bar dataKey="startOffset" stackId="a" fill="transparent" />
                {/* Duration bar */}
                <Bar dataKey="duration" stackId="a">
                  {ganttData.map((d, i) => (
                    <rect key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Project Directory */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-4">Project directory</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {projects.flatMap((p) =>
              p.members.map((m) => (
                <div
                  key={`${p.id}-${m.user.id}`}
                  className="flex flex-col items-center p-3 border rounded-lg"
                >
                  <img
                    src={`https://i.pravatar.cc/100?u=${m.user.email}`}
                    className="w-12 h-12 rounded-full mb-2"
                    alt={m.user.name}
                  />
                  <p className="font-medium">{m.user.name}</p>
                  <p className="text-xs text-gray-500">{m.user.email}</p>
                  <p className="text-xs mt-1 text-blue-600">{p.name}</p>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Task Board */}
      <div className="grid md:grid-cols-3 gap-6">
        {Object.entries(groupedTasks).map(([status, list]) => (
          <Card key={status}>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-4">{status}</h3>
              <div className="space-y-3">
                {list.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-lg border bg-white shadow-sm cursor-pointer hover:bg-gray-50"
                    onClick={() => setSelectedTask(task)}
                  >
                    <p className="font-medium">{task.title}</p>
                    <p className="text-xs text-gray-500">
                      Project: {task.project?.name}
                    </p>
                    <p className="text-xs text-gray-400">Due: {task.dueDate}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Task Modal */}
      {selectedTask && (
        <TaskModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </div>
  );
}
