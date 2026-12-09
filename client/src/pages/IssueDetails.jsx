import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Sidebar from "../components/Sidebar";
import {
  getRepositoryTree,
  rankRelevantFiles,
  getFileContent
} from "../services/github";
function IssueDetails() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
const [filesLoading, setFilesLoading] = useState(false);
const [fileError, setFileError] = useState("");
const [sourceFiles, setSourceFiles] = useState([]);
const [sourceLoading, setSourceLoading] = useState(false);
  const issue = state?.issue;
  const repo = state?.repo;
  useEffect(() => {
  if (!repo) return;

  const fetchFiles = async () => {
    setFilesLoading(true);
    setFileError("");
    setFiles([]);
setSourceFiles([]);
setSourceLoading(false);

    try {
      const tree = await getRepositoryTree(
        repo.owner.login,
        repo.name,
        repo.default_branch
      );
      const rankedFiles = rankRelevantFiles(tree, issue);

setFiles(rankedFiles);

setSourceLoading(true);

const topFiles = rankedFiles.slice(0, 5);

const results = await Promise.allSettled(
  topFiles.map(async (file) => ({
    path: file.path,
    content: await getFileContent(
      repo.owner.login,
      repo.name,
      file.path,
      repo.default_branch
    )
  }))
);

setSourceFiles(
  results
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value)
);

setSourceLoading(false);
    } catch (err) {
      setFileError(
        err.response?.data?.message || "Unable to fetch repository files."
      );
    } finally {
      setFilesLoading(false);
      setSourceLoading(false);
    }
  };

  fetchFiles();
}, [repo,issue]);
  if (!issue || !repo) {
    return (
      <div className="flex min-h-screen bg-[#080d1a] text-white">
        <Sidebar />
        <main className="flex-1 p-8">
          <h1 className="text-2xl font-bold">Issue not found</h1>
          <button
            onClick={() => navigate("/repositories")}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-3"
          >
            Back to Repositories
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#080d1a] text-white">
      <Sidebar />

      <main className="flex-1 p-8">
        <button
          onClick={() => navigate("/repositories")}
          className="mb-8 text-blue-400 hover:text-blue-300"
        >
          ← Back to Repositories
        </button>

        <div className="mx-auto max-w-5xl">
          <p className="text-sm text-slate-400">{repo.full_name}</p>

          <h1 className="mt-3 text-3xl font-bold">{issue.title}</h1>

          <p className="mt-3 text-slate-400">
            Issue #{issue.number} · {issue.state}
          </p>

          <section className="mt-8 rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
            <h2 className="text-lg font-semibold">Issue Description</h2>
            <ReactMarkdown
  remarkPlugins={[remarkGfm]}
  components={{
    h1: ({ children }) => (
      <h1 className="mb-4 mt-6 text-2xl font-bold">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="mb-3 mt-6 text-xl font-semibold">{children}</h2>
    ),
    p: ({ children }) => (
      <p className="mb-4 leading-7 text-slate-300">{children}</p>
    ),
    code: ({ children, className }) => (
      <code className="rounded bg-slate-800 px-2 py-1 text-blue-300">
        {children}
      </code>
    ),
    pre: ({ children }) => (
      <pre className="my-4 overflow-x-auto rounded-lg bg-[#080d1a] p-4">
        {children}
      </pre>
    )
  }}
>
  {issue.body || "No description provided."}
</ReactMarkdown>
          </section>

          <section className="mt-6 rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
            <h2 className="text-lg font-semibold">Labels</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {issue.labels.length === 0 ? (
                <p className="text-slate-400">No labels</p>
              ) : (
                issue.labels.map((label) => (
                  <span
                    key={label.id}
                    className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300"
                  >
                    {label.name}
                  </span>
                ))
              )}
            </div>
          </section>
          <section className="mt-6 rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
  <div className="flex items-center justify-between">
    <h2 className="text-lg font-semibold">Repository Source Files</h2>

    {!filesLoading && !fileError && (
      <span className="text-sm text-blue-400">
        {files.length} files
      </span>
    )}
  </div>

  {filesLoading && (
    <p className="mt-4 text-slate-400">Fetching repository files...</p>
  )}

  {fileError && (
    <p className="mt-4 text-red-400">{fileError}</p>
  )}

  {!filesLoading && !fileError && (
    <div className="mt-4 max-h-96 space-y-2 overflow-y-auto">
      {files.slice(0, 50).map((file) => (
        <div
  key={file.path}
  className="flex items-center justify-between gap-4 rounded-lg bg-[#080d1a] p-3 text-sm"
>
  <div className="flex min-w-0 items-center gap-3">
    <span className="text-blue-400">📄</span>
    <span className="break-all text-slate-300">
      {file.path}
    </span>
  </div>

  <span className="shrink-0 rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
    Score: {file.relevanceScore}
  </span>
</div>
      ))}

      {files.length > 50 && (
        <p className="pt-2 text-sm text-slate-500">
          Showing first 50 of {files.length} files.
        </p>
      )}
    </div>
  )}
</section>

<section className="mt-6 rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
  <div className="flex items-center justify-between">
    <h2 className="text-lg font-semibold">Source Code Preview</h2>
    <span className="text-sm text-blue-400">
      Top 5 relevant files
    </span>
  </div>

  {sourceLoading && (
    <p className="mt-4 text-slate-400">
      Fetching source code...
    </p>
  )}

  {!sourceLoading && sourceFiles.length === 0 && (
    <p className="mt-4 text-slate-400">
      No source files available to preview.
    </p>
  )}

  <div className="mt-5 space-y-6">
    {sourceFiles.map((file) => (
      <div
        key={file.path}
        className="overflow-hidden rounded-xl border border-slate-800"
      >
        <div className="border-b border-slate-800 bg-[#080d1a] px-4 py-3">
          <p className="break-all text-sm font-medium text-blue-400">
            {file.path}
          </p>
        </div>

        <pre className="max-h-[500px] overflow-auto bg-[#080d1a] p-4 text-sm leading-6 text-slate-300">
          <code>{file.content}</code>
        </pre>
      </div>
    ))}
  </div>
</section>

          <a
            href={issue.html_url}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block text-blue-400 hover:text-blue-300"
          >
            View original issue on GitHub →
          </a>

          <div className="mt-10 rounded-2xl border border-blue-500/30 bg-blue-500/5 p-6">
            <h2 className="text-xl font-semibold">AI Investigation</h2>
            <p className="mt-2 text-slate-400">
              The selected issue is ready for source-code investigation.
              AI-powered diagnosis will be added in the upcoming phases.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default IssueDetails;
