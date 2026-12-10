
import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
    {
        repository: {
            owner: { type: String, required: true },
            name: { type: String, required: true },
            fullName: { type: String, required: true }
        },
        issue: {
            number: { type: Number, required: true },
            title: { type: String, required: true },
            body: { type: String, default: "" },
            url: { type: String, default: "" }
        },
        diagnosis: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        },
        patch: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        validation: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        }
    },
    { timestamps: true }
);

analysisSchema.index({
    "repository.fullName": 1,
    "issue.number": 1
});

const Analysis = mongoose.model("Analysis", analysisSchema);

export default Analysis;
