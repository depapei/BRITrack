import { useQuery } from "@tanstack/react-query";

const fetchTasks = async (): Promise<any[]> => {
  const data = await fetch("/api/tasks").then((r) => r.json());
  return data;
};

export const useTasks = () => {
  return useQuery({
    queryFn: fetchTasks,
    queryKey: ["tasks"],
  });
};
