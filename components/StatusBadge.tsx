export default function StatusBadge({
  status,
}: {
  status: "TODO" | "IN_PROGRESS" | "DONE";
}) {
  const map: any = {
    DONE: "bg-green-100 text-green-800",
    IN_PROGRESS: "bg-amber-100 text-amber-800",
    TODO: "bg-gray-100 text-gray-800",
  };
  return (
    <span className={`px-2 py-1 text-xs rounded ${map[status]}`}>
      {status.replace("_", " ")}
    </span>
  );
}
