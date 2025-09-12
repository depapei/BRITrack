"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProjectTeam from "@/components/ProjectTeam";
import TaskByUser from "@/components/TaskByUser";
import Progress from "@/components/Progress";

export default function ProjectOverview() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const fetchData = async () => {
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
      fetchData();
    }
  }, [id]);

  if (loading) return <p className="p-6">Loading...</p>;
  if (!project) return <p className="p-6 text-red-500">Project not found</p>;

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

      {/* Progress */}
      <div className="grid md:grid-cols-2 gap-6">
        <Progress projectId={id} progress={project.progress} />
      </div>

      {/* Team + Tasks */}
      <div className="grid md:grid-cols-2 gap-6">
        <ProjectTeam members={project.members} />
        <TaskByUser tasks={project.tasks} />
      </div>
    </div>
  );
}
