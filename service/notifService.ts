import { useQuery } from "@tanstack/react-query";

const fetchNotifications = async (): Promise<any[]> => {
  const data = await fetch("/api/notifications").then((r) => r.json());
  return data;
};

export const useNotifs = () => {
  return useQuery({
    queryFn: fetchNotifications,
    queryKey: ["notifications"],
  });
};
