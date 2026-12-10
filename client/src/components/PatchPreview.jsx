
import { useState } from "react";
import ReactDiffViewer from "react-diff-viewer-continued";
import {
    FileCode2,
    Copy,
    Check,
    ChevronDown,
    ChevronUp,
    GitBranch,
    Plus,
    Minus,
    FlaskConical,
    Code2
} from "lucide-react";

function getChangeCounts(diff = "") {
    const lines = diff.split("\n");

    return {
        added: lines.filter(
            line => line.startsWith("+") && !line.startsWith("+++")
        ).length,
        removed: lines.filter(
            line => line.startsWith("-") && !line.startsWith("---")
        ).length
    };
}

function PatchPreview({ patches = [], tests = [] }) {
    const [selected, setSelected] = useState(0);
    const [showTests, setShowTests] = useState(true);
    const [copied, setCopied] = useState("");

    if (!patches.length) {
        return (
            <div className="rounded-2xl border border-slate-700 bg-[#0b1220] p-8 text-center">
                <Code2 size={36} className="mx-auto text-slate-500" />
                <h3 className="mt-4 text-lg font-semibold text-white">
                    No code changes available
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                    Gemini could not generate a patch for this issue.
                    Try providing more relevant source code.
                </p>
            </div>
        );
    }

    const activeIndex = selected < patches.length ? selected : 0;
    const current = patches[activeIndex];
    const counts = getChangeCounts(current.diff);

    const handleCopy = async (text, type) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(type);

            setTimeout(() => {
                setCopied("");
            }, 2000);
        } catch {
            setCopied("error");
        }
    };

    return (
        <div className="space-y-5 text-white">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <GitBranch size={20} className="text-blue-400" />
                        <h2 className="text-xl font-bold">
                            Code Changes
                        </h2>
                    </div>

                    <p className="mt-1 text-sm text-slate-400">
                        Review the AI-generated modifications before applying them.
                    </p>
                </div>

                <span className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-sm text-blue-400">
                    {patches.length} {patches.length === 1 ? "file" : "files"} changed
                </span>
            </div>

            {/* Change statistics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
                    <p className="text-xs text-slate-400">Files changed</p>
                    <p className="mt-2 text-2xl font-bold">
                        {patches.length}
                    </p>
                </div>

                <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
                    <div className="flex items-center gap-2 text-green-400">
                        <Plus size={16} />
                        <p className="text-xs">Additions</p>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-green-400">
                        {patches.reduce(
                            (total, patch) =>
                                total + getChangeCounts(patch.diff).added,
                            0
                        )}
                    </p>
                </div>

                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                    <div className="flex items-center gap-2 text-red-400">
                        <Minus size={16} />
                        <p className="text-xs">Deletions</p>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-red-400">
                        {patches.reduce(
                            (total, patch) =>
                                total + getChangeCounts(patch.diff).removed,
                            0
                        )}
                    </p>
                </div>
            </div>

            {/* File explorer and diff */}
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1220]">

                <div className="border-b border-slate-800 px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FileCode2 size={17} className="text-blue-400" />
                            <span className="text-sm font-semibold">
                                Modified Files
                            </span>
                        </div>

                        <span className="text-xs text-slate-500">
                            Select a file to review
                        </span>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row">

                    {/* File list */}
                    <div className="w-full border-b border-slate-800 md:w-64 md:shrink-0 md:border-b-0 md:border-r">
                        {patches.map((patch, index) => {
                            const fileCounts = getChangeCounts(patch.diff);
                            const active = activeIndex === index;

                            return (
                                <button
                                    key={patch.filePath}
                                    onClick={() => setSelected(index)}
                                    className={`w-full border-b border-slate-800/70 px-4 py-4 text-left transition ${
                                        active
                                            ? "border-l-2 border-l-blue-500 bg-blue-500/10"
                                            : "border-l-2 border-l-transparent hover:bg-slate-800/60"
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <FileCode2
                                            size={17}
                                            className="mt-0.5 shrink-0 text-blue-400"
                                        />

                                        <div className="min-w-0 flex-1">
                                            <p className="break-all text-sm font-medium text-slate-200">
                                                {patch.filePath.split("/").pop()}
                                            </p>

                                            <p className="mt-1 break-all text-xs text-slate-500">
                                                {patch.filePath}
                                            </p>

                                            <div className="mt-2 flex gap-3 text-xs">
                                                <span className="text-green-400">
                                                    +{fileCounts.added}
                                                </span>
                                                <span className="text-red-400">
                                                    -{fileCounts.removed}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Diff viewer */}
                    <div className="min-w-0 flex-1">

                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#111827] px-4 py-3">
                            <div className="flex min-w-0 items-center gap-2">
                                <FileCode2
                                    size={16}
                                    className="shrink-0 text-blue-400"
                                />
                                <span className="break-all text-sm font-medium text-slate-200">
                                    {current.filePath}
                                </span>
                            </div>

                            <button
                                onClick={() =>
                                    handleCopy(current.updatedContent || "", "code")
                                }
                                className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-700"
                            >
                                {copied === "code" ? (
                                    <Check size={14} className="text-green-400" />
                                ) : (
                                    <Copy size={14} />
                                )}
                                {copied === "code" ? "Copied" : "Copy proposed code"}
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <ReactDiffViewer
                                oldValue={current.originalContent || ""}
                                newValue={current.updatedContent || ""}
                                splitView={true}
                                useDarkTheme={true}
                                leftTitle="Original"
                                rightTitle="Proposed"
                                showDiffOnly={false}
                                styles={{
                                    variables: {
                                        dark: {
                                            diffViewerBackground: "#0b1220",
                                            diffViewerColor: "#cbd5e1",
                                            addedBackground: "#123328",
                                            addedColor: "#86efac",
                                            removedBackground: "#3b1d28",
                                            removedColor: "#fca5a5",
                                            wordAddedBackground: "#166534",
                                            wordRemovedBackground: "#991b1b",
                                            addedGutterBackground: "#164e3b",
                                            removedGutterBackground: "#7f1d1d",
                                            gutterBackground: "#111827",
                                            gutterColor: "#94a3b8",
                                            highlightBackground: "#1e293b",
                                            highlightGutterBackground: "#334155",
                                            codeFoldGutterBackground: "#1f2937",
                                            codeFoldBackground: "#0f172a",
                                            emptyLineBackground: "#0b1220"
                                        }
                                    },
                                    contentText: {
                                        fontSize: "12px",
                                        fontFamily: "monospace"
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Explanation */}
            <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5">
                <div className="flex items-center gap-2">
                    <Code2 size={18} className="text-blue-400" />
                    <h3 className="font-semibold">
                        Why this change?
                    </h3>
                </div>

                <p className="mt-3 text-sm leading-7 text-slate-300">
                    {current.explanation || "No explanation provided."}
                </p>
            </div>

            {/* Suggested tests */}
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1220]">
                <button
                    onClick={() => setShowTests(!showTests)}
                    className="flex w-full items-center justify-between p-5 text-left transition hover:bg-slate-800/40"
                >
                    <div className="flex items-center gap-3">
                        <FlaskConical
                            size={19}
                            className="text-purple-400"
                        />
                        <div>
                            <h3 className="font-semibold">
                                Suggested Regression Tests
                            </h3>
                            <p className="mt-1 text-xs text-slate-400">
                                {tests.length} test suggestions
                            </p>
                        </div>
                    </div>

                    {showTests ? (
                        <ChevronUp size={19} className="text-slate-400" />
                    ) : (
                        <ChevronDown size={19} className="text-slate-400" />
                    )}
                </button>

                {showTests && (
                    <div className="space-y-3 border-t border-slate-800 p-5">
                        {tests.length > 0 ? (
                            tests.map((test, index) => (
                                <div
                                    key={index}
                                    className="flex gap-3 rounded-xl border border-slate-800 bg-[#111827] p-4"
                                >
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-xs font-semibold text-purple-400">
                                        {index + 1}
                                    </span>

                                    <div>
                                        <p className="text-sm font-medium text-slate-200">
                                            {test.name}
                                        </p>
                                        <p className="mt-1 text-sm leading-6 text-slate-400">
                                            {test.description}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-slate-400">
                                No test suggestions available.
                            </p>
                        )}
                    </div>
                )}
            </div>

            {copied === "error" && (
                <p className="text-sm text-red-400">
                    Unable to copy. Please try again.
                </p>
            )}

            <p className="text-center text-xs text-slate-500">
                AI-generated proposal · Changes have not been applied to your repository.
            </p>
        </div>
    );
}

export default PatchPreview;
