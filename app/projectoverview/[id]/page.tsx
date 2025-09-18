"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProjectTeam from "@/components/ProjectTeam";
import TaskByUser from "@/components/TaskByUser";
import Progress from "@/components/Progress";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

export default function ProjectOverview() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 🟢 Pindahkan fetchData ke scope atas
  const fetchData = async () => {
    if (!id) return;
    try {
      const res = await fetch(`/api/projects/${id}`);
      const data = await res.json();
      if (res.ok) {
        setProject(data);
      } else {
        console.error("Error:", data.error);
      }
    } catch (err) {
      console.error("Error fetching project:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (loading) return <p className="p-6">Loading...</p>;
  if (!project) return <p className="p-6 text-red-500">Project not found</p>;

  // ====== Hitung progress berdasarkan task ======
  const totalTasks = project.tasks.length;
  const doneTasks = project.tasks.filter(
    (t: any) => t.status === "DONE"
  ).length;
  const inProgressTasks = project.tasks.filter(
    (t: any) => t.status === "IN_PROGRESS"
  ).length;
  const todoTasks = project.tasks.filter(
    (t: any) => t.status === "TODO"
  ).length;

  const progressValue =
    totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // ====== Data untuk chart tasks ======
 const chartData = [
   { name: "To Do", value: todoTasks, color: "#1d4ed8" }, // biru bg-blue-700
   { name: "In Progress", value: inProgressTasks, color: "#f97316" }, // oranye bg-orange-500
   { name: "Done", value: doneTasks, color: "#16a34a" }, // hijau bg-green-600
 ];

  return (
    <div className="space-y-10 p-6">
      {/* Header */}
      <header className="flex justify-between items-center">
        <div>
          <p className="text-gray-500 text-lg">Project overview /</p>
          <h1 className="text-3xl font-bold text-blue-900">{project.name}</h1>
        </div>
        <img
          src="https://i.pravatar.cc/40"
          className="w-10 h-10 rounded-full object-cover"
          alt="User"
        />
      </header>

      {/* Progress + Chart */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 🟢 Pass project.description */}
        <Progress
          projectId={id}
          progress={progressValue}
          description={project.description}
        />

        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">Tasks Overview</h3>
          <div className="w-full h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={chartData}
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-around mt-4 text-sm">
            {chartData.map((d) => (
              <div key={d.name} className="flex items-center gap-2">
                <span
                  className="inline-block w-3 h-3 rounded-full"
                  style={{ backgroundColor: d.color }}
                />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team + Tasks */}
      <div className="grid md:grid-cols-2 gap-6">
        <ProjectTeam members={project.members} />
        {/* 🟢 kirim fetchData ke TaskByUser */}
        <TaskByUser tasks={project.tasks} onTaskUpdated={fetchData} />
      </div>
    </div>
  );
}
