
import { useState } from "react";
import ReactDiffViewer from "react-diff-viewer-continued";

function PatchPreview({ patches = [], tests = [] }) {
    const [selected, setSelected] = useState(0);

    if (!patches.length) {
        return (
            <div className="rounded-xl border border-gray-700 p-6 text-gray-400">
                No patches available for preview.
            </div>
        );
    }

    const current = patches[selected];

    return (
        <div className="space-y-6 text-white">
            <div>
                <h2 className="text-xl font-bold mb-3">
                    Proposed Code Changes
                </h2>

                <div className="flex flex-wrap gap-2">
                    {patches.map((patch, index) => (
                        <button
                            key={patch.filePath}
                            onClick={() => setSelected(index)}
                            className={`rounded-lg px-4 py-2 text-sm border ${
                                selected === index
                                    ? "bg-blue-600 border-blue-500"
                                    : "bg-gray-800 border-gray-700"
                            }`}
                        >
                            {patch.filePath}
                        </button>
                    ))}
                </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-gray-700">
                <div className="bg-gray-800 p-3 flex justify-between">
                    <span className="font-medium">
                        {current.filePath}
                    </span>
                    <span className="text-sm text-gray-400">
                        Side-by-side comparison
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <ReactDiffViewer
                        oldValue={current.originalContent || ""}
                        newValue={current.updatedContent || ""}
                        splitView={true}
                        leftTitle="Original"
                        rightTitle="Proposed"
                        showDiffOnly={false}
                    />
                </div>
            </div>

            <div className="rounded-xl border border-gray-700 p-4">
                <h3 className="font-semibold mb-2">
                    Why this change?
                </h3>
                <p className="text-gray-300 text-sm">
                    {current.explanation}
                </p>
            </div>

            <div className="rounded-xl border border-gray-700 p-4">
                <h3 className="font-semibold mb-3">
                    Suggested Tests
                </h3>

                {tests.length > 0 ? (
                    <ul className="space-y-3">
                        {tests.map((test, index) => (
                            <li key={index}>
                                <p className="font-medium">
                                    {test.name}
                                </p>
                                <p className="text-sm text-gray-400">
                                    {test.description}
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-gray-400">
                        No test suggestions available.
                    </p>
                )}
            </div>
        </div>
    );
}

export default PatchPreview;
