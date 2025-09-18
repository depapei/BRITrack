import { useEffect, useState } from "react";

type TUser = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "MEMBER";
};

export function useGetMe() {
  const [data, setData] = useState<TUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch("/api/users/me");
        const json = await res.json() as TUser;
        setData(json);
      } catch (err: any) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, []);

  return { data, loading, error };
}
