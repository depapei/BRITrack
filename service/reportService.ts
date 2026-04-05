import { Report } from "@/components/page/report";
import { useQuery } from "@tanstack/react-query";

const fetchReports = async (): Promise<Report[]> => {
  const data = await fetch("/api/report").then((r) => r.json());
  return data;
};

export const useReports = () => {
  return useQuery({
    queryFn: fetchReports,
    queryKey: ["reports"],
    staleTime: 3000,
    retry: 1,
    enabled: true,
  });
};
