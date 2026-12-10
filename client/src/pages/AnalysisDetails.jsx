
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import PatchPreview from "../components/PatchPreview";

function formatLabel(value) {
    return value
        .replace(/([A-Z])/g, " $1")
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, char => char.toUpperCase());
}

function DataDisplay({ data }) {
    if (data === null || data === undefined) {
        return <p className="text-slate-400">No data available.</p>;
    }

    if (typeof data !== "object") {
        return (
            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
                {String(data)}
            </p>
        );
    }

    if (Array.isArray(data)) {
        if (!data.length) {
            return <p className="text-sm text-slate-400">No items available.</p>;
        }

        return (
            <div className="space-y-3">
                {data.map((item, index) => (
                    <div
                        key={index}
                        className="rounded-lg border border-slate-700 bg-[#0b1425] p-4"
                    >
                        {typeof item === "object" && item !== null ? (
                            <DataDisplay data={item} />
                        ) : (
                            <p className="text-sm text-slate-300">{String(item)}</p>
                        )}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {Object.entries(data).map(([key, value]) => (
                <div key={key}>
                    <p className="mb-1 text-sm font-semibold text-blue-300">
                        {formatLabel(key)}
                    </p>
                    <DataDisplay data={value} />
                </div>
            ))}
        </div>
    );
}

function AnalysisDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalysis = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await api.get(`/analyses/${id}`);
                setAnalysis(response.data.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load analysis."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAnalysis();
    }, [id]);

    return (
        <div className="flex min-h-screen bg-[#080f1e] text-white">
            <Sidebar />

            <main className="min-w-0 flex-1 p-5 md:p-8">
                <button
                    onClick={() => navigate("/history")}
                    className="mb-8 inline-flex items-center gap-2 text-sm text-blue-400 transition hover:text-blue-300"
                >
                    ← Back to Analysis History
                </button>

                {loading && (
                    <div className="rounded-xl border border-slate-800 bg-[#111a2c] p-8">
                        <p className="text-slate-400">
                            Loading analysis...
                        </p>
                    </div>
                )}

                {!loading && error && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6">
                        <h2 className="font-semibold text-red-400">
                            Unable to load analysis
                        </h2>
                        <p className="mt-2 text-sm text-slate-300">
                            {error}
                        </p>
                        <button
                            onClick={() => navigate("/history")}
                            className="mt-4 rounded-lg bg-slate-700 px-4 py-2 text-sm hover:bg-slate-600"
                        >
                            Return to History
                        </button>
                    </div>
                )}

                {!loading && analysis && (
                    <div className="mx-auto max-w-6xl space-y-8">
                        {/* Header */}
                        <header className="rounded-2xl border border-slate-800 bg-[#111a2c] p-6 md:p-8">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="rounded-md bg-blue-500/10 px-3 py-1 text-sm text-blue-400">
                                    {analysis.repository.fullName}
                                </span>

                                <span className="rounded-md bg-green-500/10 px-3 py-1 text-sm text-green-400">
                                    Analysis Saved
                                </span>
                            </div>

                            <h1 className="mt-5 text-2xl font-bold leading-tight md:text-3xl">
                                #{analysis.issue.number} - {analysis.issue.title}
                            </h1>

                            <p className="mt-3 text-sm text-slate-400">
                                Last updated:{" "}
                                {new Date(analysis.updatedAt).toLocaleString()}
                            </p>

                            {analysis.issue.url && (
                                <a
                                    href={analysis.issue.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-4 inline-block text-sm text-blue-400 hover:underline"
                                >
                                    View GitHub Issue ↗
                                </a>
                            )}
                        </header>

                        {/* Issue Description */}
                        {analysis.issue.body && (
                            <section className="rounded-xl border border-slate-800 bg-[#111a2c] p-6">
                                <h2 className="mb-4 text-lg font-bold">
                                    Issue Description
                                </h2>
                                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                                    {analysis.issue.body}
                                </p>
                            </section>
                        )}

                        {/* Diagnosis */}
                        <section className="rounded-xl border border-slate-800 bg-[#111a2c] p-6">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400">
                                    AI
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">
                                        AI Diagnosis
                                    </h2>
                                    <p className="text-xs text-slate-400">
                                        Root cause and investigation findings
                                    </p>
                                </div>
                            </div>

                            <DataDisplay data={analysis.diagnosis} />
                        </section>

                        {/* Generated Patch */}
                        <section>
                            <div className="mb-5">
                                <h2 className="text-xl font-bold">
                                    Generated Patch
                                </h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    Proposed source-code modifications
                                </p>
                            </div>

                            {analysis.patch ? (
                                <PatchPreview
                                    patches={analysis.patch.patches || []}
                                    tests={analysis.patch.tests || []}
                                />
                            ) : (
                                <div className="rounded-xl border border-slate-800 bg-[#111a2c] p-6 text-sm text-slate-400">
                                    No patch was saved for this analysis.
                                </div>
                            )}
                        </section>

                        {/* Validation */}
                        <section className="rounded-xl border border-slate-800 bg-[#111a2c] p-6">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="rounded-lg bg-green-500/10 p-2 text-green-400">
                                    <span>✓</span>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">
                                        Validation Results
                                    </h2>
                                    <p className="text-xs text-slate-400">
                                        Results from patch validation
                                    </p>
                                </div>
                            </div>

                            {analysis.validation ? (
                                <DataDisplay data={analysis.validation} />
                            ) : (
                                <p className="text-sm text-slate-400">
                                    No validation results available.
                                </p>
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AnalysisDetails;
