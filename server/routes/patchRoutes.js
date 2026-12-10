
import express from "express";
import generatePatch from "../services/patchService.js";
import validatePatch from "../services/validationService.js";

const router = express.Router();

router.post("/generate", async (req, res) => {
    try {
        const { issue, diagnosis, sourceFiles } = req.body;

        if (
            !issue ||
            !diagnosis ||
            !Array.isArray(sourceFiles) ||
            sourceFiles.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Issue, diagnosis and source files are required."
            });
        }

        const patch = await generatePatch(
            issue,
            diagnosis,
            sourceFiles
        );

        const validation = validatePatch(patch, sourceFiles);

        res.status(200).json({
            success: true,
            patch,
            validation
        });

    } catch (error) {
    console.error("Patch Generation Error:", error);

    const status =
        error.status ||
        error.statusCode ||
        error.httpStatus;

    const isTemporary = [
        429, 500, 502, 503, 504
    ].includes(status);

    return res.status(isTemporary ? 503 : 500).json({
        success: false,
        retryable: isTemporary,
        message: isTemporary
            ? "The AI service is temporarily unavailable. Please try again shortly."
            : error.message || "Patch generation failed."
    });
}
});

export default router;
