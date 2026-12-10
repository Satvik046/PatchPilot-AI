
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
            !repository?.owner ||
            !repository?.name ||
            !issue?.number ||
            !issue?.title ||
            !diagnosis
        ) {
            return res.status(400).json({
                success: false,
                message: "Required analysis details are missing."
            });
        }

        const analysis = await Analysis.findOneAndUpdate(
            {
                "repository.fullName": `${repository.owner}/${repository.name}`,
                "issue.number": issue.number
            },
            {
                repository: {
                    owner: repository.owner,
                    name: repository.name,
                    fullName: `${repository.owner}/${repository.name}`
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

        res.status(200).json({
            success: true,
            message: "Analysis saved successfully.",
            data: analysis
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get all saved analyses
router.get("/", async (req, res) => {
    try {
        const analyses = await Analysis.find()
            .sort({ updatedAt: -1 })
            .limit(100);

        res.json({
            success: true,
            count: analyses.length,
            data: analyses
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
