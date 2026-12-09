
import { Link } from "react-router-dom";

function Landing() {
  const features = [
    {
      icon: "⌘",
      title: "GitHub Integration",
      description: "Connect repositories and explore their open issues."
    },
    {
      icon: "⚡",
      title: "Intelligent Analysis",
      description: "Identify bugs, investigate root causes and understand code."
    },
    {
      icon: "⌁",
      title: "Proposed Fixes",
      description: "Generate code patches and review suggested changes."
    }
  ];

  return (
    <div className="min-h-screen bg-[#080d1a] text-white">
      <nav className="flex items-center justify-between border-b border-slate-800 px-8 py-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3">⚙</div>
          <span className="text-xl font-bold">PatchPilot AI</span>
        </div>

        <Link
          to="/dashboard"
          className="rounded-lg bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
        >
          Dashboard
        </Link>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="mx-auto mb-7 w-fit rounded-full border border-blue-500/30 bg-blue-500/10 px-5 py-2 text-sm text-blue-300">
          ✦ Your Intelligent AI Code Debugging Agent
        </div>

        <h1 className="text-5xl font-extrabold leading-tight md:text-7xl">
          Debug Smarter.
          <br />
          <span className="text-blue-500">Fix Faster.</span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-slate-400">
          Connect your GitHub repository, investigate issues with AI,
          understand root causes, and generate validated code fixes.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            to="/repositories"
            className="rounded-xl bg-blue-600 px-7 py-4 font-semibold transition hover:bg-blue-500"
          >
            Explore Repositories →
          </Link>

          <Link
            to="/dashboard"
            className="rounded-xl border border-slate-700 px-7 py-4 font-semibold transition hover:bg-slate-800"
          >
            Open Dashboard
          </Link>
        </div>

        <div className="mt-24 grid gap-6 text-left md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-800 bg-[#111a2c] p-8 transition hover:-translate-y-1 hover:border-blue-500/50"
            >
              <div className="text-3xl text-blue-400">{feature.icon}</div>
              <h2 className="mt-6 text-xl font-bold">{feature.title}</h2>
              <p className="mt-3 leading-7 text-slate-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        © 2026 PatchPilot AI. Intelligent debugging, simplified.
      </footer>
    </div>
  );
}

export default Landing;
