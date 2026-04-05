import { cn } from "@/lib/utils";
import Image from "next/image";

export const Loading = () => {
  return (
    <div className="p-6 gap-4 text-2xl min-h-screen flex flex-col justify-center items-center animate-pulse">
      <Image width={250} height={250} src="/bri-l.png" alt="Logo" />
      <p className="text-xl font-semibold">BRI EOM DASHBOARD</p>
    </div>
  );
};

export const LoadingSkeleton = () => {
  return (
    <div className="animate-pulse space-y-4 p-4">
      {/* Mewakili Judul/Header */}
      <div className="h-6 w-3/4 rounded bg-gray-200"></div>

      {/* Mewakili Baris Teks atau Item List */}
      <div className="space-y-2">
        <div className="h-4 w-full rounded bg-gray-200"></div>
        <div className="h-4 w-5/6 rounded bg-gray-200"></div>
        <div className="h-4 w-4/6 rounded bg-gray-200"></div>
      </div>

      {/* Mewakili Gambar atau Kotak Besar */}
      <div className="h-32 w-full rounded-lg bg-gray-200"></div>
    </div>
  );
};

export const LoadingGrid = () => {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`
              rounded-xl p-4 space-y-3 bg-white
              ${i === 1 ? "col-span-2" : ""}
            `}
          >
            {/* Image */}
            <div className="h-32 w-full bg-gray-200 rounded-lg animate-pulse" />

            {/* Title */}
            <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />

            {/* Subtitle */}
            <div className="h-3 w-1/2 bg-gray-200 rounded animate-pulse" />

            {/* Meta */}
            <div className="flex justify-between items-center">
              <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-12 bg-gray-200 rounded-full animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Loading;
