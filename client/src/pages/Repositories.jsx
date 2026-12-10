
import { useState } from "react";
import {
  Search,
  Star,
  GitFork,
  ExternalLink,
  AlertCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import {
  parseRepoUrl,
  getRepoDetails,
  getRepoIssues
} from "../services/github.js";

function Repositories() {
  const [url, setUrl] = useState("");
  const [repo, setRepo] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setRepo(null);
    setIssues([]);

    try {
      const { owner, repo: name } = parseRepoUrl(url);
      const details = await getRepoDetails(owner, name);
      const openIssues = await getRepoIssues(owner, name);

      setRepo(details);
      setIssues(openIssues);
    } catch (err) {
      setError(
        err.response?.status === 404
          ? "Repository not found or inaccessible."
          : err.message || "Unable to fetch repository."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#080d1a] text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold">Repositories</h1>

          <p className="mt-2 text-slate-400">
            Connect a public GitHub repository to investigate its issues.
          </p>

          <form onSubmit={handleSearch} className="mt-8 flex gap-3">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/owner/repository"
              className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-[#111a2c] px-4 py-3 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              <Search size={18} />
              {loading ? "Searching..." : "Analyze"}
            </button>
          </form>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {repo && (
            <section className="mt-8 rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">GH</span>
                    <h2 className="text-xl font-semibold">
                      {repo.full_name}
                    </h2>
                  </div>

                  <p className="mt-2 text-slate-400">
                    {repo.description || "No description available."}
                  </p>
                </div>

                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-blue-400 hover:text-blue-300"
                >
                  View on GitHub <ExternalLink size={16} />
                </a>
              </div>

              <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-300">
                <span className="flex items-center gap-2">
                  <Star size={16} /> {repo.stargazers_count} Stars
                </span>

                <span className="flex items-center gap-2">
                  <GitFork size={16} /> {repo.forks_count} Forks
                </span>

                <span>Branch: {repo.default_branch}</span>
                <span>Language: {repo.language || "Not specified"}</span>
              </div>
            </section>
          )}

          {repo && (
            <section className="mt-8">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Open Issues</h2>

                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm text-blue-300">
                  {issues.length} issues
                </span>
              </div>

              {issues.length === 0 ? (
                <div className="rounded-xl border border-slate-800 p-8 text-center text-slate-400">
                  No open issues found in this repository.
                </div>
              ) : (
                <div className="space-y-3">
                  {issues.map((issue) => (
                    <button
                      key={issue.id}
                      onClick={() =>
                        navigate(
                          `/repositories/${repo.owner.login}/${repo.name}/issues/${issue.number}`,
                          { state: { issue, repo } }
                        )
                      }
                      className="w-full rounded-xl border border-slate-800 bg-[#111a2c] p-5 text-left transition hover:border-blue-500/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-medium">{issue.title}</h3>

                        <span className="text-sm text-slate-500">
                          #{issue.number}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                        {issue.body || "No description provided."}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {issue.labels.map((label) => (
                          <span
                            key={label.id}
                            className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300"
                          >
                            {label.name}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default Repositories;
