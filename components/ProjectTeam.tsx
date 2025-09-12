interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function ProjectTeam({ members }: { members: Member[] }) {
  if (!members || members.length === 0) {
    return <p className="text-gray-500">No members assigned to this project</p>;
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-4">Project Team</h2>
      <ul className="divide-y divide-gray-200">
        {members.map((member) => (
          <li key={member.id} className="py-3 flex justify-between items-center">
            <div>
              <p className="font-medium">{member.name}</p>
              <p className="text-sm text-gray-500">{member.email}</p>
            </div>
            <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
              {member.role}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
