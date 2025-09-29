"use client";
import { useEffect, useMemo, useState, useRef } from "react";
import {
  addDays,
  addMonths,
  differenceInMinutes,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { toZonedTime, formatInTimeZone } from "date-fns-tz";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { withAuth } from "../config/with-auth";
dayjs.extend(utc);
dayjs.extend(timezone);


const TZ = "Asia/Jakarta"; // WIB
const HOUR_START = 9;
const HOUR_END = 18;
const HOUR_HEIGHT = 64;
const MINUTE_PX = HOUR_HEIGHT / 60;

type Event = {
  id: number;
  title: string;
  start: string;
  end: string;
  color?: string;
};

const dayLabels = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const hours = Array.from(
  { length: HOUR_END - HOUR_START + 1 },
  (_, i) => HOUR_START + i
);

const Dashboard = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"Day" | "Week" | "Month">("Week");
  const [nowPos, setNowPos] = useState(0);
  const requestRef = useRef<number | null>(null);

  // Fetch events
  async function fetchTasks() {
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      console.log("Raw API response:", data); // Debug: Log raw data

     const mapped = data.map((t: any) => {
       const start = dayjs(t.startDate.replace(" WIB", ""))
         .tz("Asia/Jakarta")
         .toDate()
         .toISOString();
       const end = dayjs(t.dueDate.replace(" WIB", ""))
         .tz("Asia/Jakarta")
         .toDate()
         .toISOString();
       return {
         id: t.id,
         title: `${t.title} (${t.project?.name || "No Project"})`,
         start,
         end,
         color:
           t.status === "TODO"
             ? "#d1d5db"
             : t.status === "IN_PROGRESS"
             ? "#3b82f6"
             : "#22c55e",
       };
     });
      console.log("Mapped events:", mapped); // Debug: Log mapped events
      setEvents(mapped);
    } catch (err: any) {
      console.error("Failed to fetch tasks:", err.message);
    }
  }

  // Run fetch first time + auto refresh every 10 seconds
  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 10000);
    return () => clearInterval(interval);
  }, []);

  const jakartaNow = useMemo(() => toZonedTime(currentDate, TZ), [currentDate]);
  const headerDate = formatInTimeZone(jakartaNow, TZ, "MMMM yyyy");

  const weekStart = useMemo(
    () => startOfWeek(jakartaNow, { weekStartsOn: 1 }),
    [jakartaNow]
  );
  const weekDays = useMemo(
    () => Array.from({ length: 5 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const monthDays = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfMonth(jakartaNow),
        end: endOfMonth(jakartaNow),
      }),
    [jakartaNow]
  );

  // Navigation handlers
  const handlePrev = () => {
    if (view === "Day") setCurrentDate(addDays(currentDate, -1));
    if (view === "Week") setCurrentDate(addDays(currentDate, -7));
    if (view === "Month") setCurrentDate(addMonths(currentDate, -1));
  };
  const handleNext = () => {
    if (view === "Day") setCurrentDate(addDays(currentDate, 1));
    if (view === "Week") setCurrentDate(addDays(currentDate, 7));
    if (view === "Month") setCurrentDate(addMonths(currentDate, 1));
  };
  const handleToday = () => setCurrentDate(new Date());

  // Event block position (Week/Day view)
  function getBlockStyle(startUtcISO: string, endUtcISO: string, day: Date) {
    const startJakarta = toZonedTime(new Date(startUtcISO), TZ);
    const endJakarta = toZonedTime(new Date(endUtcISO), TZ);

    const dayStartJakarta = new Date(day);
    dayStartJakarta.setHours(HOUR_START, 0, 0, 0);
    const dayEndJakarta = new Date(day);
    dayEndJakarta.setHours(HOUR_END, 0, 0, 0);

    const clampedStart =
      startJakarta < dayStartJakarta ? dayStartJakarta : startJakarta;
    const clampedEnd = endJakarta > dayEndJakarta ? dayEndJakarta : endJakarta;

    const minutesFromGridTop = Math.max(
      0,
      differenceInMinutes(clampedStart, dayStartJakarta)
    );
    const durationMinutes = Math.max(
      15,
      differenceInMinutes(clampedEnd, clampedStart)
    );

    return {
      top: minutesFromGridTop * MINUTE_PX,
      height: durationMinutes * MINUTE_PX,
    };
  }

  // Real-time line (Day + Week view)
  useEffect(() => {
    if (view === "Month") return;

    const updateNow = () => {
      const now = toZonedTime(new Date(), TZ);
      const dayStart = new Date(currentDate);
      dayStart.setHours(HOUR_START, 0, 0, 0);
      const diffMinutes = differenceInMinutes(now, dayStart);
      const pos = Math.max(0, diffMinutes * MINUTE_PX);
      setNowPos(pos);
      requestRef.current = requestAnimationFrame(updateNow);
    };
    requestRef.current = requestAnimationFrame(updateNow);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [currentDate, view]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold">Calendar</h1>
          <p className="text-gray-500">{headerDate}</p>
        </div>

        <div className="flex items-center gap-6">
          {/* Navigation */}
          <div className="flex gap-2">
            <button
              onClick={handlePrev}
              className="px-3 py-1.5 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Prev
            </button>
            <button
              onClick={handleToday}
              className="px-3 py-1.5 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Today
            </button>
            <button
              onClick={handleNext}
              className="px-3 py-1.5 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Next
            </button>
          </div>

          {/* View Switcher */}
          <div className="bg-gray-100 rounded-xl p-1 flex">
            {["Day", "Week", "Month"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v as any)}
                className={`px-3 py-1.5 rounded-lg text-sm ${
                  view === v ? "bg-white shadow" : "text-gray-500"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          {/* <img
            src="https://i.pravatar.cc/40"
            alt="User"
            className="w-10 h-10 rounded-full"
          /> */}
        </div>
      </div>

      {/* Week View */}
      {view === "Week" && (
        <div className="rounded-2xl border bg-white relative">
          {/* Header bar */}
          <div className="grid grid-cols-[96px_repeat(5,1fr)] border-b">
            <div />
            {weekDays.map((d, idx) => (
              <div key={idx} className="py-4 text-center">
                <div className="text-lg font-semibold">{dayLabels[idx]}</div>
                <div className="text-slate-500">{format(d, "d")}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[96px_repeat(5,1fr)] relative">
            {/* Hours */}
            <div className="border-r">
              {hours.map((h) => (
                <div
                  key={h}
                  className="h-16 relative border-b text-sm text-slate-500"
                >
                  <div className="absolute -top-2 right-2">{`${String(
                    h
                  ).padStart(2, "0")}:00`}</div>
                </div>
              ))}
            </div>

            {/* Days */}
            {weekDays.map((day, dayIdx) => (
              <div key={dayIdx} className="relative">
                {hours.map((_, i) => (
                  <div key={i} className="h-16 border-b" />
                ))}

                {/* Real-time line only for today */}
                {isSameDay(day, toZonedTime(new Date(), TZ)) && (
                  <div
                    className="absolute left-0 right-0 h-[2px] bg-red-500 animate-pulse"
                    style={{ top: nowPos }}
                  />
                )}

                {events
                  .filter((e) =>
                    isSameDay(toZonedTime(new Date(e.start), TZ), day)
                  )
                  .map((e) => {
                    const style = getBlockStyle(e.start, e.end, day);
                    return (
                      <div
                        key={e.id}
                        className="absolute left-1 right-1 rounded-xl p-2 text-sm text-black shadow"
                        style={{
                          top: style.top,
                          height: style.height,
                          backgroundColor: e.color || "#bfdbfe",
                        }}
                        title={`${e.title} • ${formatInTimeZone(
                          new Date(e.start),
                          TZ,
                          "HH:mm"
                        )}–${formatInTimeZone(
                          new Date(e.end),
                          TZ,
                          "HH:mm"
                        )} WIB`}
                      >
                        {e.title}
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Month View */}
      {view === "Month" && (
        <div className="rounded-2xl border bg-white p-4 grid grid-cols-7 gap-1 text-center">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} className="font-semibold text-sm text-slate-600 py-2">
              {d}
            </div>
          ))}
          {monthDays.map((d, idx) => (
            <div
              key={idx}
              className="border rounded-lg min-h-[100px] p-1 text-sm relative"
            >
              <div className="text-right pr-1 text-xs text-slate-500">
                {format(d, "d")}
              </div>
              <div className="space-y-1">
                {events
                  .filter((e) =>
                    isSameDay(toZonedTime(new Date(e.start), TZ), d)
                  )
                  .map((e) => (
                    <div
                      key={e.id}
                      className="truncate rounded bg-blue-100 text-blue-800 px-1 text-xs"
                      title={e.title}
                    >
                      {e.title}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Day View */}
      {view === "Day" && (
        <div className="rounded-2xl border bg-white relative">
          {/* Header bar */}
          <div className="grid grid-cols-[96px_1fr] border-b">
            <div />
            <div className="py-4 text-center">
              <div className="text-lg font-semibold">
                {format(currentDate, "EEEE")}
              </div>
              <div className="text-slate-500">
                {format(currentDate, "d MMM yyyy")}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-[96px_1fr] relative">
            {/* Hours */}
            <div className="border-r">
              {hours.map((h) => (
                <div
                  key={h}
                  className="h-16 relative border-b text-sm text-slate-500"
                >
                  <div className="absolute -top-2 right-2">{`${String(
                    h
                  ).padStart(2, "0")}:00`}</div>
                </div>
              ))}
            </div>

            {/* Events */}
            <div className="relative">
              {hours.map((_, i) => (
                <div key={i} className="h-16 border-b" />
              ))}

              {/* Real-time red line */}
              <div
                className="absolute left-0 right-0 h-[2px] bg-red-500 animate-pulse"
                style={{ top: nowPos }}
              />

              {events
                .filter((e) =>
                  isSameDay(toZonedTime(new Date(e.start), TZ), currentDate)
                )
                .map((e) => {
                  const style = getBlockStyle(e.start, e.end, currentDate);
                  return (
                    <div
                      key={e.id}
                      className="absolute left-1 right-1 rounded-xl p-2 text-sm text-black shadow"
                      style={{
                        top: style.top,
                        height: style.height,
                        backgroundColor: e.color || "#bfdbfe",
                      }}
                      title={`${e.title} • ${formatInTimeZone(
                        new Date(e.start),
                        TZ,
                        "HH:mm"
                      )}–${formatInTimeZone(new Date(e.end), TZ, "HH:mm")} WIB`}
                    >
                      {e.title}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      <p className="mt-3 text-xs text-slate-500">
        Zona waktu: <b>WIB (Asia/Jakarta)</b>. Semua event dikonversi dari UTC →
        WIB untuk tampilan.
      </p>
    </div>
  );
}

export default withAuth(Dashboard);
