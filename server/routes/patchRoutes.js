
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
        console.error("Patch Generation Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message || "Patch generation failed."
        });
    }
});

export default router;
