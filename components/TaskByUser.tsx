export default function TaskByUser({ tasks = [] }: { tasks: any[] }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow">
      <h3 className="font-semibold mb-4">Tasks</h3>
      <ul className="space-y-3">
        {tasks.map((t) => (
          <li key={t.id} className="border-b pb-2 flex justify-between">
            <span>{t.title}</span>
            <span className="text-xs text-gray-500">{t.status}</span>
          </li>
        ))}
        {tasks.length === 0 && (
          <p className="text-gray-400 text-sm">No tasks yet</p>
        )}
      </ul>
    </div>
  );
}
