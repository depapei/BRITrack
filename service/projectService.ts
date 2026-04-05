import { useQuery } from "@tanstack/react-query";

const fetchProjects = async (): Promise<any[]> => {
  const data = await fetch("/api/projects").then((r) => r.json());
  return data;
};

export const useProjects = () => {
  return useQuery({
    queryFn: fetchProjects,
    queryKey: ["projects"],
    staleTime: 3000,
    retry: 1,
    enabled: true,
  });
};
