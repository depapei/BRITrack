"use client";
import { useEffect, useState } from "react";
import { LoadingSkeleton } from "./Loading";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function TeamDirectory() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users");
        const data = await res.json();
        if (res.ok) setUsers(data);
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="font-semibold mb-4">All Users</h2>

      <ul className="divide-y divide-gray-200">
        {loading ? (
          <LoadingSkeleton />
        ) : users.length > 0 ? (
          users.map((user) => (
            <li
              key={user.id}
              className="py-3 flex justify-between items-center"
            >
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
              <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                {user.role}
              </span>
            </li>
          ))
        ) : (
          <li className="py-3 text-gray-500">No users found.</li>
        )}
      </ul>
    </div>
  );
}
