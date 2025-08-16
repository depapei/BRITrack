type Item = { id: number; title: string; start_date: string; due_date: string };

function toDay(s: string) {
  return new Date(s).getTime() / (1000 * 60 * 60 * 24);
}

export default function Gantt({ items }: { items: Item[] }) {
  if (!items.length)
    return <p className="text-sm text-gray-500">Belum ada tugas.</p>;
  const min = Math.min(...items.map((i) => toDay(i.start_date)));
  const max = Math.max(...items.map((i) => toDay(i.due_date)));
  const span = Math.max(1, Math.ceil(max - min) + 1);

  return (
    <div className="border rounded bg-white p-4">
      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${span}, 1fr)` }}
      >
        {Array.from({ length: span }).map((_, i) => (
          <div
            key={i}
            className="text-[10px] text-center text-gray-500 border-r"
          >
            {i + 1}
          </div>
        ))}
      </div>
      <div className="space-y-2 mt-2">
        {items.map((t) => {
          const s = Math.floor(toDay(t.start_date) - min);
          const w = Math.max(
            1,
            Math.floor(toDay(t.due_date) - toDay(t.start_date)) + 1
          );
          return (
            <div key={t.id} className="relative border rounded p-2">
              <div className="text-xs mb-1">
                {t.title}{" "}
                <span className="text-gray-500">
                  ({t.start_date} → {t.due_date})
                </span>
              </div>
              <div
                className="grid"
                style={{ gridTemplateColumns: `repeat(${span}, 1fr)` }}
              >
                <div
                  style={{ gridColumn: `${s + 1} / span ${w}` }}
                  className="h-3 rounded bg-blue-500"
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
