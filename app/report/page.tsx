"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { Users, Bell, FolderKanban } from "lucide-react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/Table";
import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

type Task = {
  id: number;
  title: string;
  startDate: string;
  status: "DONE" | "IN_PROGRESS" | "TODO";
  dueDate: string;
  estDuration: string; // in minutes
  actualDuration: string;
  actualStart: string;
  actualEnd: string;
  assignee?: {
    name: string;
  } | null;
};

type Project = {
  id: number;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  owner: {
    name: string;
    email: string;
  };
  tasks: Task[];
  members: {
    user: {
      id: number;
      name: string;
      email: string;
    };
  }[];
};

type FlatRow = {
  project: Project;
  task: Task | null;
  taskCount: number;
};

// === Helper functions ===
function formatDateTime(dateStr?: string) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatDuration(minutesStr?: string) {
  if (!minutesStr) return "-";
  const minutes = parseInt(minutesStr, 10);
  if (isNaN(minutes)) return "-";

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const secs = 0;

  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(
    2,
    "0"
  )}:${String(secs).padStart(2, "0")} jam`;
}

export default function ReportPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "DONE" | "IN_PROGRESS" | "TODO"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      const res = await fetch("/api/report");
      const data = await res.json();
      if (isMounted) setProjects(data);
    }

    fetchData();
    const interval = setInterval(fetchData, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // flatten project + task
  const flatData: FlatRow[] = projects.flatMap((project) =>
    project.tasks.length > 0
      ? project.tasks.map(
          (task): FlatRow => ({
            project,
            task,
            taskCount: project.tasks.length,
          })
        )
      : [
          {
            project,
            task: null,
            taskCount: 1,
          },
        ]
  );

  // filter berdasarkan status
  let filteredData =
    statusFilter === "ALL"
      ? flatData
      : flatData.filter((row) => row.task?.status === statusFilter);

  // filter berdasarkan search
  if (searchQuery.trim() !== "") {
    const lower = searchQuery.toLowerCase();
    filteredData = filteredData.filter((row) => {
      const projectName = row.project.name.toLowerCase();
      const projectId = String(row.project.id);
      const taskTitle = row.task?.title?.toLowerCase() ?? "";
      const members = row.project.members
        .map((m) => m.user.name.toLowerCase())
        .join(", ");
      return (
        projectName.includes(lower) ||
        projectId.includes(lower) ||
        taskTitle.includes(lower) ||
        members.includes(lower)
      );
    });
  }

  const totalPages = Math.ceil(filteredData.length / pageSize);
  const currentData = filteredData.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  // ====== Data untuk radial chart ======
  const totalTasks = projects.reduce((acc, p) => acc + p.tasks.length, 0);
  const doneTasks = projects.reduce(
    (acc, p) => acc + p.tasks.filter((t) => t.status === "DONE").length,
    0
  );
  const inProgressTasks = projects.reduce(
    (acc, p) => acc + p.tasks.filter((t) => t.status === "IN_PROGRESS").length,
    0
  );
  const todoTasks = projects.reduce(
    (acc, p) => acc + p.tasks.filter((t) => t.status === "TODO").length,
    0
  );

  const chartData = [
    { name: "Done", value: doneTasks, color: "#22c55e" },
    { name: "In Progress", value: inProgressTasks, color: "#eab308" },
    { name: "Todo", value: todoTasks, color: "#6b7280" },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Report Page</h1>
          <p className="text-gray-500">See the report details below:</p>
        </div>
        <div className="flex items-center gap-3">
          <img
            src="https://i.pravatar.cc/100"
            alt="User"
            className="w-10 h-10 rounded-full object-cover"
          />
        </div>
      </div>

      {/* === Summary with Radial === */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Projects */}
        <Card className="rounded-2xl shadow-md flex flex-col items-center justify-center">
          <CardContent className="p-6 flex flex-col items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mb-2">
              <FolderKanban size={28} />
            </div>
            <h2 className="text-sm font-medium text-gray-500">
              Total Projects
            </h2>
            <p className="text-3xl font-bold text-gray-900">
              {projects.length}
            </p>
          </CardContent>
        </Card>

        {/* Tasks Radial */}
        <Card className="rounded-2xl shadow-md">
          <CardContent className="p-6">
            <h2 className="text-sm font-medium text-gray-500 mb-2">
              Tasks Overview
            </h2>
            <div className="w-full h-40">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={chartData}
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-around mt-2 text-sm">
              {chartData.map((d) => (
                <div key={d.name} className="flex items-center gap-1">
                  <span
                    className="inline-block w-3 h-3 rounded-full"
                    style={{ backgroundColor: d.color }}
                  />
                  {d.name} ({d.value})
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Team */}
        <Card className="rounded-2xl shadow-md flex flex-col items-center justify-center">
          <CardContent className="p-6 flex flex-col items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mb-2">
              <Users size={28} />
            </div>
            <h2 className="text-sm font-medium text-gray-500">Team Size</h2>
            <p className="text-3xl font-bold text-gray-900">14</p>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="rounded-2xl shadow-md flex flex-col items-center justify-center">
          <CardContent className="p-6 flex flex-col items-center">
            <div className="p-3 rounded-full bg-red-100 text-red-600 mb-2">
              <Bell size={28} />
            </div>
            <h2 className="text-sm font-medium text-gray-500">Notifications</h2>
            <p className="text-3xl font-bold text-gray-900">5</p>
          </CardContent>
        </Card>
      </div>

      {/* Table Section */}
      <Card className="rounded-2xl shadow-md">
        <CardContent className="p-4">
          {/* Filter, search, dan page size */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
            <h2 className="text-lg font-bold">Project & Task Report</h2>
            <div className="flex flex-wrap items-center gap-4">
              {/* Search */}
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search project, ID, task, or member..."
                className="border rounded-md px-3 py-1 text-sm w-64"
              />
              {/* Filter status */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as any);
                    setPage(1);
                  }}
                  className="border rounded-md px-2 py-1 text-sm"
                >
                  <option value="ALL">All</option>
                  <option value="DONE">Done</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="TODO">Todo</option>
                </select>
              </div>
              {/* Dropdown page size */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Rows per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="border rounded-md px-2 py-1 text-sm"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table className="min-w-full border-collapse">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center whitespace-nowrap">
                    No
                  </TableHead>
                 
                  <TableHead className="whitespace-nowrap">Project</TableHead>
                  <TableHead className="whitespace-nowrap">PIC</TableHead>
                  <TableHead className="whitespace-nowrap">Task</TableHead>
                  <TableHead className="whitespace-nowrap">
                    Estimation Start
                  </TableHead>
                  <TableHead className="whitespace-nowrap">
                    Estimation End
                  </TableHead>
                  <TableHead className="w-28 text-center whitespace-nowrap">
                    Estimation Duration
                  </TableHead>
                  <TableHead className="whitespace-nowrap">
                    Actual Start
                  </TableHead>
                  <TableHead className="whitespace-nowrap">
                    Actual End
                  </TableHead>
                  <TableHead className="w-28 text-center whitespace-nowrap">
                    Actual Duration
                  </TableHead>
                  <TableHead className="whitespace-nowrap">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.map((row, idx) => (
                  <TableRow
                    key={`row-${row.project.id}-${row.task?.id ?? "empty"}`}
                  >
                    {/* Nomor urut (berdasarkan pagination) */}
                    <TableCell className="text-center">
                      {(page - 1) * pageSize + idx + 1}
                    </TableCell>
                   
                    <TableCell className="font-semibold">
                      {row.project.name}
                    </TableCell>
                    <TableCell>
                      {row.project.members.length > 0
                        ? row.project.members.map((m) => m.user.name).join(", ")
                        : row.project.owner?.name}
                    </TableCell>

                    {row.task ? (
                      <>
                        <TableCell>{row.task.title}</TableCell>
                        <TableCell>
                          {formatDateTime(row.task.startDate)}
                        </TableCell>
                        <TableCell>
                          {formatDateTime(row.task.dueDate)}
                        </TableCell>
                        <TableCell className="text-center">
                          {formatDuration(row.task.estDuration)}
                        </TableCell>
                        <TableCell>
                          {row.task.actualStart &&
                          row.task.actualStart !== "1/1/1970"
                            ? formatDateTime(row.task.actualStart)
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {row.task.actualEnd &&
                          row.task.actualEnd !== "1/1/1970"
                            ? formatDateTime(row.task.actualEnd)
                            : "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          {row.task.actualDuration &&
                          row.task.actualDuration !== "1/1/1970"
                            ? formatDuration(row.task.actualDuration)
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold ${
                              row.task.status === "DONE"
                                ? "bg-green-100 text-green-700"
                                : row.task.status === "IN_PROGRESS"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {row.task.status}
                          </span>
                        </TableCell>
                      </>
                    ) : (
                      <TableCell
                        colSpan={9}
                        className="text-center text-gray-500 italic"
                      >
                        No tasks
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-4 gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded-md text-sm font-medium border transition ${
                    page === p
                      ? "bg-[#18213A] text-white"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
