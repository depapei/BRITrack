"use client";
import { useState, useEffect } from "react";

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Calendar logic
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();

  const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const dates: (number | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) dates.push(null);
  for (let i = 1; i <= daysInMonth; i++) dates.push(i);

  return (
    <div className="bg-white p-5 rounded-xl shadow">
      <h3 className="font-semibold mb-4">
        {currentDate.toLocaleString("en-US", {
          month: "long",
          year: "numeric",
        })}
      </h3>
      <div className="grid grid-cols-7 gap-2 text-center text-sm">
        {daysOfWeek.map((d, index) => (
          <div key={index} className="font-semibold text-gray-500">
            {d}
          </div>
        ))}
        {dates.map((date, i) => (
          <div
            key={i}
            className={`py-2 rounded-full ${
              date === today.getDate() &&
              month === today.getMonth() &&
              year === today.getFullYear()
                ? "bg-orange-500 text-white font-bold"
                : date
                ? "text-gray-700"
                : "text-transparent"
            }`}
          >
            {date || ""}
          </div>
        ))}
      </div>
    </div>
  );
}
