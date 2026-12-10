import api from "../services/api";
import { saveAnalysis } from "../services/analysis";
import { generatePatch } from "../services/patch";
import PatchPreview from "../components/PatchPreview";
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
const [aiLoading, setAiLoading] = useState(false);
const [aiError, setAiError] = useState("");
const [diagnosis, setDiagnosis] = useState(null);
const [patchData, setPatchData] = useState(null);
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

// Prioritize files whose exact paths are mentioned in the issue.
const issueText = `${issue?.title || ""} ${issue?.body || ""}`.toLowerCase();

const mentionedFiles = rankedFiles.filter((file) =>
  issueText.includes(file.path.toLowerCase())
);

// Add the highest-ranked remaining files, up to 20 files total.
const selectedFiles = [
  ...mentionedFiles,
  ...rankedFiles.filter(
    (file) =>
      !mentionedFiles.some(
        (mentioned) => mentioned.path === file.path
      )
  )
].slice(0, 20);

const results = await Promise.allSettled(
  selectedFiles.map(async (file) => ({
    path: file.path,
    content: await getFileContent(
      repo.owner.login,
      repo.name,
      file.path,
      repo.default_branch
    )
  }))
);

const successfulFiles = results
  .filter((result) => result.status === "fulfilled")
  .map((result) => result.value);

setSourceFiles(successfulFiles);

console.log(
  "Selected files:",
  selectedFiles.map((file) => file.path)
);
console.log("Successfully fetched:", successfulFiles.length);
console.log(
  "Failed files:",
  results.filter((result) => result.status === "rejected").length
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


const handleAnalyze = async () => {
    if (!sourceFiles.length) {
        setAiError("No source files available for analysis.");
        return;
    }

    setAiLoading(true);
    setAiError("");
    setDiagnosis(null);
    setPatchData(null);

    try {
        // Step 1: Investigate the GitHub issue
        const investigationResponse = await api.post(
            "/ai/investigate",
            {
                issue,
                sourceFiles
            }
        );

        if (!investigationResponse.data.success) {
            throw new Error(
                investigationResponse.data.message ||
                "AI investigation failed."
            );
        }

        const result = investigationResponse.data.diagnosis;
        setDiagnosis(result);

        // Step 2: Generate a patch using the diagnosis
        const patchResponse = await generatePatch(
            issue,
            result,
            sourceFiles
        );

        if (!patchResponse.success) {
            throw new Error(
                patchResponse.message || "Patch generation failed."
            );
        }

        setPatchData(patchResponse);

        // Step 3: Save the completed analysis
        await saveAnalysis({
            repository: {
                owner: repo.owner.login,
                name: repo.name
            },
            issue: {
                number: issue.number,
                title: issue.title,
                body: issue.body || "",
                url: issue.html_url || ""
            },
            diagnosis: result,
            patch: patchResponse.patch || null,
            validation: patchResponse.validation || null
        });

        console.log("Analysis saved to MongoDB!");

    } catch (error) {
        console.error("Analysis Error:", error);

        const status = error.response?.status;

        if (!error.response) {
            setAiError(
                "Unable to connect to the backend. Please check your internet connection and server."
            );
        } else if (status === 429) {
            setAiError(
                "AI request limit reached. Please wait before trying again."
            );
        } else if (status === 503) {
            setAiError(
                "Gemini AI is temporarily unavailable due to high demand. Your diagnosis, if already generated, has been preserved. Please try again later."
            );
        } else if (status >= 500) {
            setAiError(
                error.response.data?.message ||
                "A server error occurred. Please try again."
            );
        } else {
            setAiError(
                error.response.data?.message ||
                error.message ||
                "Something went wrong during AI analysis."
            );
        }
    } finally {
        setAiLoading(false);
    }
};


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
      {sourceFiles.length} files loaded
    </span>
  </div>
  <div className="mt-6 rounded-xl bg-yellow-500/10 p-4">
    <h2 className="font-bold text-yellow-400">
        Debug: Files sent to AI
    </h2>

    {sourceFiles.map((file) => (
        <p key={file.path} className="mt-2 break-all text-sm text-slate-300">
            {file.path}
        </p>
    ))}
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

          
<section className="mt-10 space-y-6">

    <div className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-6">
        <h2 className="text-xl font-semibold">
            AI Investigation & Patch Generation
        </h2>

        <p className="mt-2 text-slate-400">
            Let Gemini investigate this issue, identify its root cause
            and generate a proposed code fix.
        </p>

        <button
            onClick={handleAnalyze}
            disabled={aiLoading || sourceLoading || sourceFiles.length === 0}
            className="mt-5 rounded-lg bg-blue-600 px-6 py-3 font-medium transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
            {aiLoading ? "Analyzing Issue..." : "Analyze Issue & Generate Patch"}
        </button>

        {aiError && (
            <p className="mt-4 text-red-400">{aiError}</p>
        )}

        {aiLoading && (
            <p className="mt-4 text-sm text-blue-400">
                Gemini is investigating the issue and generating a proposed fix...
            </p>
        )}
    </div>

    {diagnosis && (
        <div className="rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
            <h2 className="text-xl font-semibold">
                AI Diagnosis
            </h2>

            <div className="mt-4 space-y-4">
                <div>
                    <h3 className="font-medium text-blue-400">Summary</h3>
                    <p className="mt-1 text-slate-300">
                        {diagnosis.summary}
                    </p>
                </div>

                <div>
                    <h3 className="font-medium text-blue-400">Root Cause</h3>
                    <p className="mt-1 text-slate-300">
                        {diagnosis.rootCause}
                    </p>
                </div>

                <div>
                    <h3 className="font-medium text-blue-400">Confidence</h3>
                    <p className="mt-1 text-slate-300">
                        {diagnosis.confidence}
                    </p>
                </div>

                <div>
                    <h3 className="font-medium text-blue-400">Affected Files</h3>
                    <ul className="mt-2 list-inside list-disc space-y-2 text-slate-300">
                        {diagnosis.affectedFiles?.map((file, index) => (
                            <li key={index}>
                                <span className="font-medium">{file.path}</span>
                                {" — "}
                                {file.reason}
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3 className="font-medium text-blue-400">Next Steps</h3>
                    <ul className="mt-2 list-inside list-disc space-y-1 text-slate-300">
                        {diagnosis.nextSteps?.map((step, index) => (
                            <li key={index}>{step}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    )}

    {patchData && (
        <>
            <div className="rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold">
                        Generated Patch
                    </h2>

                    <span className={`rounded-full px-3 py-1 text-sm ${
                        patchData.validation?.valid
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                    }`}>
                        {patchData.validation?.valid
                            ? "Validation Passed"
                            : "Validation Failed"}
                    </span>
                </div>

                <p className="mt-3 text-slate-300">
                    {patchData.patch?.summary}
                </p>

                {patchData.validation?.errors?.length > 0 && (
                    <ul className="mt-4 list-inside list-disc text-sm text-red-400">
                        {patchData.validation.errors.map((error, index) => (
                            <li key={index}>{error}</li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
                <PatchPreview
                    patches={patchData.patch?.patches || []}
                    tests={patchData.patch?.tests || []}
                />
            </div>

            {patchData.patch?.prDescription && (
                <div className="rounded-2xl border border-slate-800 bg-[#111a2c] p-6">
                    <h2 className="text-xl font-semibold">
                        Pull Request Description
                    </h2>

                    <h3 className="mt-4 font-medium text-blue-400">
                        {patchData.patch.prDescription.title}
                    </h3>

                    <p className="mt-2 whitespace-pre-wrap text-slate-300">
                        {patchData.patch.prDescription.body}
                    </p>
                </div>
            )}
        </>
    )}

</section>

        </div>
      </main>
    </div>
  );
}

export default IssueDetails;
