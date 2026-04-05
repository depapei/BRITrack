import { useQuery } from "@tanstack/react-query";

export interface User {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "MEMBER";
  [key: string]: any;
}

const fetchUserMe = async (): Promise<User> => {
  const data = await fetch("/api/users/me").then((r) => r.json());
  return data;
};

export const useUserMe = () => {
  return useQuery({
    queryFn: fetchUserMe,
    queryKey: ["user-me"],
  });
};

const fetchUsers = async (): Promise<User> => {
  const data = await fetch("/api/users").then((r) => r.json());
  return data;
};

export const useUsers = () => {
  return useQuery({
    queryFn: fetchUsers,
    queryKey: ["users"],
  });
};
