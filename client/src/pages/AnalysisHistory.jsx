
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getSavedAnalyses } from "../services/analysis";

function AnalysisHistory() {
    const [analyses, setAnalyses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalyses = async () => {
            try {
                const response = await getSavedAnalyses();
                setAnalyses(response.data || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load analysis history."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAnalyses();
    }, []);

    return (
        <div className="flex min-h-screen bg-[#080f1e] text-white">
            <Sidebar />

            <main className="flex-1 p-8">
                <h1 className="text-3xl font-bold">Analysis History</h1>
                <p className="mt-2 text-slate-400">
                    View your previously analyzed GitHub issues.
                </p>

                {loading && (
                    <p className="mt-8 text-slate-400">
                        Loading analyses...
                    </p>
                )}

                {error && (
                    <p className="mt-8 text-red-400">{error}</p>
                )}

                {!loading && !error && analyses.length === 0 && (
                    <div className="mt-8 rounded-xl border border-slate-800 bg-[#111a2c] p-8 text-center">
                        <p className="text-slate-300">
                            No saved analyses yet.
                        </p>
                    </div>
                )}

                <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {analyses.map((analysis) => (
                        <div
                            key={analysis._id}
                            className="rounded-xl border border-slate-800 bg-[#111a2c] p-5"
                        >
                            <p className="text-sm text-blue-400">
                                {analysis.repository.fullName}
                            </p>

                            <h2 className="mt-3 text-lg font-semibold">
                                #{analysis.issue.number} - {analysis.issue.title}
                            </h2>

                            <p className="mt-4 text-xs text-slate-500">
                                Saved:{" "}
                                {new Date(analysis.updatedAt).toLocaleString()}
                            </p>

                            <div className="mt-4 flex gap-2">
                                <span className="rounded-md bg-green-500/10 px-3 py-1 text-xs text-green-400">
                                    Analyzed
                                </span>

                                {analysis.patch && (
                                    <span className="rounded-md bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                                        Patch Generated
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}

export default AnalysisHistory;

