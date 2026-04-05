"use client";

import { withAuth } from "@/app/config/with-auth";
import { Card, CardContent } from "@/components/ui/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { useReports } from "@/service/reportService";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Download, FolderKanban } from "lucide-react";
import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { LoadingGrid } from "../Loading";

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

export interface Report {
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
}

type FlatRow = {
  project: Report;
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
    "0",
  )}:${String(secs).padStart(2, "0")}`;
}

const ReportPage = () => {
  const {
    data: projects,
    isPending: loading,
    isError: reportError,
  } = useReports();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "DONE" | "IN_PROGRESS" | "TODO"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const isProjectsAvailable = projects && projects.length > 0;

  // flatten project + task
  const flatData: FlatRow[] = useMemo(() => {
    if (isProjectsAvailable) {
      return projects.flatMap((project) =>
        project.tasks.length > 0
          ? project.tasks.map(
              (task): FlatRow => ({
                project,
                task,
                taskCount: project.tasks.length,
              }),
            )
          : [
              {
                project,
                task: null,
                taskCount: 1,
              },
            ],
      );
    }
    return [];
  }, [projects]);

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
      const lower = searchQuery;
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
    page * pageSize,
  );

  // ====== Data untuk radial chart ======
  const totalTasks = useMemo(() => {
    if (isProjectsAvailable) {
      return projects.reduce((acc, p) => acc + p.tasks.length, 0);
    }
    return 0;
  }, [projects]);

  const doneTasks = useMemo(() => {
    if (isProjectsAvailable) {
      return projects.reduce(
        (acc, p) => acc + p.tasks.filter((t) => t.status === "DONE").length,
        0,
      );
    }
    return 0;
  }, [projects]);

  const inProgressTasks = useMemo(() => {
    if (isProjectsAvailable) {
      return projects.reduce(
        (acc, p) =>
          acc + p.tasks.filter((t) => t.status === "IN_PROGRESS").length,
        0,
      );
    }
    return 0;
  }, [projects]);

  const todoTasks = useMemo(() => {
    if (isProjectsAvailable) {
      return projects.reduce(
        (acc, p) => acc + p.tasks.filter((t) => t.status === "TODO").length,
        0,
      );
    }
    return 0;
  }, [projects]);

  const chartData = [
    { name: "To Do", value: todoTasks, color: "#1d4ed8" },
    { name: "In Progress", value: inProgressTasks, color: "#f97316" },
    { name: "Done", value: doneTasks, color: "#16a34a" },
  ];

  // === Download PDF ===
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Project & Task Report", 14, 15);

    autoTable(doc, {
      head: [
        [
          "No",
          "Project",
          "PIC",
          "Task",
          "Est Start",
          "Est End",
          "Est Dur",
          "Actual Start",
          "Actual End",
          "Actual Dur",
          "Status",
        ],
      ],
      body: currentData.map((row, idx) => [
        (page - 1) * pageSize + idx + 1,
        row.project.name,
        row.project.members.length > 0
          ? row.project.members.map((m) => m.user.name).join(", ")
          : row.project.owner?.name,
        row.task?.title ?? "-",
        row.task ? formatDateTime(row.task.startDate) : "-",
        row.task ? formatDateTime(row.task.dueDate) : "-",
        row.task ? formatDuration(row.task.estDuration) : "-",
        row.task?.actualStart ? formatDateTime(row.task.actualStart) : "-",
        row.task?.actualEnd ? formatDateTime(row.task.actualEnd) : "-",
        row.task?.actualDuration
          ? formatDuration(row.task.actualDuration)
          : "-",
        row.task?.status ?? "-",
      ]),
      startY: 25,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [24, 33, 58] },
    });

    // 🔹 Ambil tanggal hari ini
    const today = new Date();
    const formattedDate = today.toISOString().split("T")[0]; // hasil: YYYY-MM-DD

    // 🔹 Simpan PDF dengan nama pakai tanggal
    doc.save(`report-${formattedDate}.pdf`);
  };

  if (loading) return <LoadingGrid />;
  if (reportError || projects === undefined) return;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Report Page</h1>
          <p className="text-gray-500">See the report details below:</p>
        </div>
      </div>

      {/* === Summary Section === */}
      <div className="flex justify-center w-full">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 w-full max-w-6xl">
          {/* Projects */}
          <Card className="rounded-2xl shadow-md flex flex-col items-center justify-center h-60">
            <CardContent className="p-6 flex flex-col items-center justify-center h-full">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 mb-2">
                <FolderKanban size={28} />
              </div>
              <h2 className="text-sm font-medium text-gray-500 text-center">
                Total Projects
              </h2>
              <p className="text-3xl font-bold text-gray-900">
                {projects.length}
              </p>
            </CardContent>
          </Card>

          {/* Tasks Radial (span 2 col) */}
          <Card className="rounded-2xl shadow-md flex flex-col items-center justify-center h-60 lg:col-span-2">
            <CardContent className="p-6 flex flex-row items-center justify-center gap-6 h-full w-full">
              <h2 className="text-sm font-medium text-gray-500 w-1/5 text-center">
                Tasks Overview
              </h2>
              <div className="w-1/2 h-44 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      innerRadius={50}
                      outerRadius={80}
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
              <div className="w-1/3 h-40 flex flex-col justify-center space-y-2 text-sm">
                {chartData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    <span>{`${d.name} (${d.value})`}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Deadlines */}
          {/* Top Projects (Progress Bar) */}
          <Card className="rounded-2xl shadow-md h-60 flex flex-col">
            <CardContent className="p-6 flex flex-col h-full">
              <h2 className="text-sm font-medium text-gray-500 mb-4">
                Top Projects
              </h2>
              <div className="flex-1 overflow-y-auto space-y-3">
                {projects.length > 0 ? (
                  projects
                    .slice(0, 5) // ambil 5 project teratas
                    .map((project) => {
                      // Hitung progress dari tasks
                      const totalTasks = project.tasks?.length || 0;
                      const completedTasks =
                        project.tasks?.filter((t) => t.status === "DONE")
                          .length || 0;
                      const progress =
                        totalTasks > 0
                          ? Math.round((completedTasks / totalTasks) * 100)
                          : 0;

                      return (
                        <div key={project.id}>
                          <div className="flex justify-between mb-1 text-sm">
                            <span className="font-medium text-gray-700">
                              {project.name}
                            </span>
                            <span className="text-gray-500">{progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-500 ${
                                progress < 40
                                  ? "bg-red-500"
                                  : progress < 80
                                    ? "bg-yellow-500"
                                    : "bg-green-500"
                              }`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <p className="text-gray-400 italic text-center">
                    No projects available
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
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

              {/* Dropdown page size + Download button */}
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

                {/* Button Download PDF */}
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center justify-center p-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition"
                >
                  <Download className="w-4 h-4" />
                </button>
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
};

export default withAuth(ReportPage);
