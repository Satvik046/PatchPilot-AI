
import express from "express";
import investigateIssue from "../services/aiService.js";

const router = express.Router();

router.post("/investigate", async (req, res) => {
    try {
        const { issue, sourceFiles } = req.body;

        if (
            !issue ||
            !issue.title ||
            !Array.isArray(sourceFiles) ||
            sourceFiles.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid issue and source files are required."
            });
        }

        if (
            sourceFiles.some(
                file =>
                    !file ||
                    typeof file.path !== "string" ||
                    typeof file.content !== "string"
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Source files contain invalid data."
            });
        }

        const diagnosis = await investigateIssue(issue, sourceFiles);

        return res.status(200).json({
            success: true,
            diagnosis
        });

    } catch (error) {
        console.error("AI Investigation Error:", error);

        const status = error.status ||
            error.statusCode ||
            error.httpStatus;

        const isTemporary =
            status === 429 ||
            status === 503 ||
            status === 502 ||
            status === 504 ||
            error.message?.includes("high demand");

        return res.status(isTemporary ? 503 : 500).json({
            success: false,
            retryable: isTemporary,
            message: isTemporary
                ? "The AI service is temporarily unavailable. Please try again shortly."
                : "AI investigation failed. Please try again."
        });
    }
});

export default router;
