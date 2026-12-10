
import express from "express";
import {
    getRepoDetails,
    getRepoIssues,
    getRepositoryTree,
    getFileContent
} from "../services/githubService.js";

const router = express.Router();

router.get("/:owner/:repo", async (req, res) => {
    try {
        const data = await getRepoDetails(
            req.params.owner,
            req.params.repo
        );

        res.json({ success: true, data });
    } catch (error) {
        res.status(error.status || 500).json({
            success: false,
            message: error.message
        });
    }
});

router.get("/:owner/:repo/issues", async (req, res) => {
    try {
        const data = await getRepoIssues(
            req.params.owner,
            req.params.repo
        );

        res.json({ success: true, data });
    } catch (error) {
        res.status(error.status || 500).json({
            success: false,
            message: error.message
        });
    }
});

router.get("/:owner/:repo/tree/:branch", async (req, res) => {
    try {
        const data = await getRepositoryTree(
            req.params.owner,
            req.params.repo,
            req.params.branch
        );

        res.json({ success: true, data });
    } catch (error) {
        res.status(error.status || 500).json({
            success: false,
            message: error.message
        });
    }
});

router.get("/:owner/:repo/file", async (req, res) => {
    try {
        const { path, branch } = req.query;

        if (!path || !branch) {
            return res.status(400).json({
                success: false,
                message: "File path and branch are required."
            });
        }

        const content = await getFileContent(
            req.params.owner,
            req.params.repo,
            path,
            branch
        );

        res.json({ success: true, data: content });
    } catch (error) {
        res.status(error.status || 500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
