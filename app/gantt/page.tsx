"use client";
import { useEffect, useState } from "react";
import Gantt from "@/components/Gantt";

export default function GanttPage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    fetch("/api/tasks")
      .then((r) => r.json())
      .then(setItems);
  }, []);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Gantt Chart</h1>
      <Gantt items={items} />
    </div>
  );
}
