
import { NavLink } from "react-router-dom";

function Sidebar() {
  const links = [
    { name: "Overview", path: "/dashboard", icon: "⌂" },
    { name: "Repositories", path: "/repositories", icon: "▣" },
    { name: "Issues", path: "/issues", icon: "⚑" },
    { name: "Analysis History", path: "/history", icon: "◷" },
    { name: "Settings", path: "/settings", icon: "⚙" }
  ];

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-800 bg-[#0c1424] p-5">
      <div className="mb-10 flex items-center gap-3">
        <div className="rounded-lg bg-blue-600 p-2 text-xl">⚙</div>
        <div>
          <h2 className="text-lg font-bold">PatchPilot AI</h2>
          <p className="text-xs text-slate-400">Intelligent Debugging</p>
        </div>
      </div>

      <p className="mb-4 text-xs uppercase tracking-wider text-slate-500">
        Workspace
      </p>

      <nav className="space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <span className="w-5 text-center">{link.icon}</span>
            {link.name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-slate-800 bg-[#111a2c] p-4">
        <p className="text-sm font-semibold">PatchPilot Agent</p>
        <p className="mt-1 text-xs text-slate-400">
          Ready to investigate your code.
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
