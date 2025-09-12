export default function Progress({
  progress = 0,
  projectId,
}: {
  progress?: number;
  projectId?: string;
}) {
  return (
    <div className="bg-white p-5 rounded-xl shadow">
      <h3 className="font-semibold mb-4">Progress (Project {projectId})</h3>
      <div className="w-full bg-gray-200 rounded-full h-4">
        <div
          className="bg-blue-500 h-4 rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-gray-600">{progress}% completed</p>
    </div>
  );
}
