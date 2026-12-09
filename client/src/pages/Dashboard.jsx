
import { useEffect, useState } from "react";
import { FolderGit2, Bug, Activity, ArrowUpRight } from "lucide-react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

function Dashboard() {
  const [status, setStatus] = useState("Checking...");

  useEffect(() => {
    api.get("/health")
      .then(() => setStatus("Connected"))
      .catch(() => setStatus("Offline"));
  }, []);

  return (
    <div className="flex min-h-screen bg-[#080d1a] text-white">
      <Sidebar />

      <main className="flex-1 p-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-2 text-slate-400">
          Welcome to your intelligent debugging workspace.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { title: "Repositories", value: "0", icon: FolderGit2 },
            { title: "Open Issues", value: "0", icon: Bug },
            { title: "Analyses", value: "0", icon: Activity }
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="rounded-xl border border-slate-800 bg-[#111a2c] p-6">
                <Icon className="text-blue-400" size={24} />
                <p className="mt-4 text-sm text-slate-400">{item.title}</p>
                <h2 className="mt-2 text-3xl font-bold">{item.value}</h2>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-xl border border-slate-800 bg-[#111a2c] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Analysis</h2>
            <span className="text-sm text-slate-400">No activity yet</span>
          </div>
          <p className="mt-4 text-sm text-slate-400">
            Connect a GitHub repository to start investigating issues.
          </p>
        </div>

        <div className="mt-6 flex items-center gap-3 text-sm text-slate-400">
          <ArrowUpRight size={18} />
          Backend status: <span className={status === "Connected" ? "text-green-400" : "text-yellow-400"}>{status}</span>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
