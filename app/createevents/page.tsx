"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { withAuth } from "../config/with-auth";

const Dashboard = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  async function fetchData() {
    const tasksRes = await fetch("/api/tasks");
    const projectsRes = await fetch("/api/projects");
    const tasksData = await tasksRes.json();
    const projectsData = await projectsRes.json();
    setTasks(tasksData);
    setProjects(projectsData);
  }
  const load = async () => {
    setProjects(await (await fetch("/api/projects")).json());
    setTasks(await (await fetch("/api/tasks")).json());
  };

  useEffect(() => {
    load();
    fetchData();

    // polling tiap 5 detik
    const interval = setInterval(fetchData, 5000);

    return () => clearInterval(interval);
  }, []);

  const totalproject = projects.length;
  const totaltask = tasks.length;
   return (
     <div className="min-h-screen bg-gray-50 p-8 space-y-8">
       <div className="flex justify-between items-center">
         <div>
           <h1 className="text-2xl font-bold">Create the Events!</h1>
           <p className="text-gray-500">
             Choose the appropriate options below:
           </p>
         </div>
         <div className="flex items-center gap-3">
           {/* <img
             src="https://i.pravatar.cc/100"
             alt="User"
             className="w-10 h-10 rounded-full object-cover"
           /> */}
         </div>
       </div>

       {/* Cards */}
       <div className="grid lg:grid-cols-2 gap-8">
         {/* Project Card (Biru BRI) */}
         <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition-all duration-200">
           <h3 className="font-semibold mb-2 text-gray-700">Total Project</h3>
           <div className="text-4xl font-extrabold text-[#00529C]">
             {totalproject}
           </div>
           <Link href="/createprojects">
             <button
               className="mt-4 w-full rounded-xl py-2.5 text-sm font-medium 
              bg-[#00529C] text-white shadow-md 
              hover:bg-[#003d73] hover:shadow-lg hover:scale-[1.02] 
              active:scale-[0.98] transition-all duration-200"
             >
               Create New Project
             </button>
           </Link>
         </div>

         {/* Task Card (Kuning BRI) */}
         <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition-all duration-200">
           <h3 className="font-semibold mb-2 text-gray-700">Total Task</h3>
           <div className="text-4xl font-extrabold text-[#F9A825]">
             {totaltask}
           </div>
           <Link href="/task">
             <button
               className="mt-4 w-full rounded-xl py-2.5 text-sm font-medium 
              bg-[#F9A825] text-white shadow-md 
              hover:bg-[#d48806] hover:shadow-lg hover:scale-[1.02] 
              active:scale-[0.98] transition-all duration-200"
             >
               Create New Task
             </button>
           </Link>
         </div>
       </div>
     </div>
   );
}

export default withAuth(Dashboard); 
