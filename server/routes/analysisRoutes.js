
import express from "express";
import Analysis from "../models/Analysis.js";

const router = express.Router();

// Save or update an analysis
router.post("/", async (req, res) => {
    try {
        const {
            repository,
            issue,
            diagnosis,
            patch,
            validation
        } = req.body;

        if (
            !repository?.owner?.trim() ||
            !repository?.name?.trim() ||
            !Number.isInteger(issue?.number) ||
            issue.number <= 0 ||
            !issue?.title?.trim() ||
            !diagnosis
        ) {
            return res.status(400).json({
                success: false,
                message: "Required analysis details are missing or invalid."
            });
        }

        const owner = repository.owner.trim();
        const name = repository.name.trim();

        const analysis = await Analysis.findOneAndUpdate(
            {
                "repository.fullName": `${owner}/${name}`,
                "issue.number": issue.number
            },
            {
                repository: {
                    owner,
                    name,
                    fullName: `${owner}/${name}`
                },
                issue,
                diagnosis,
                patch: patch || null,
                validation: validation || null
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Analysis saved successfully.",
            data: analysis
        });
    } catch (error) {
        console.error("Save analysis error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to save analysis."
        });
    }
});

// Get all saved analyses
router.get("/", async (req, res) => {
    try {
        const analyses = await Analysis.find()
            .sort({ updatedAt: -1 })
            .limit(100);

        return res.status(200).json({
            success: true,
            count: analyses.length,
            data: analyses
        });
    } catch (error) {
        console.error("Get analyses error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve analyses."
        });
    }
});

// Get one analysis by ID
router.get("/:id", async (req, res) => {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid analysis ID."
        });
    }

    try {
        const analysis = await Analysis.findById(id);

        if (!analysis) {
            return res.status(404).json({
                success: false,
                message: "Analysis not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: analysis
        });
    } catch (error) {
        console.error("Get analysis by ID error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve analysis."
        });
    }
});

export default router;
