
import express from "express";
import investigateIssue from "../services/aiService.js";

const router = express.Router();

router.post("/investigate", async (req, res) => {
  try {
    const { issue, sourceFiles } = req.body;

    if (!issue || !Array.isArray(sourceFiles) || sourceFiles.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Issue and source files are required."
      });
    }

    const diagnosis = await investigateIssue(issue, sourceFiles);

    res.status(200).json({
      success: true,
      diagnosis
    });
  } catch (error) {
    console.error("AI Investigation Error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "AI investigation failed."
    });
  }
});

export default router;
