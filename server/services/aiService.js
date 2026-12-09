
import openai from "../config/openai.js";

const investigateIssue = async (issue, sourceFiles) => {
  const files = sourceFiles.map((file) => ({
    path: file.path,
    content: file.content.slice(0, 12000)
  }));

  const input = {
    issue: {
      number: issue.number,
      title: issue.title,
      description: (issue.body || "").slice(0, 8000)
    },
    sourceFiles: files
  };

  const response = await openai.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",

    instructions: `
You are PatchPilot AI, an expert software debugging assistant.

Analyze the provided GitHub issue and source code.

Your tasks:
1. Understand the reported problem.
2. Identify the probable root cause.
3. Support your diagnosis with evidence from the provided files.
4. Identify the files that may need modification.
5. Suggest practical next steps.

Important rules:
- Do not invent file paths, functions, or code references.
- Only use the source code provided.
- If evidence is insufficient, clearly say so.
- Do not claim that a fix has been implemented.
- Return valid JSON only.

Use this JSON structure:
{
  "summary": "Short summary of the issue",
  "rootCause": "Probable technical root cause",
  "evidence": [
    {
      "filePath": "Actual file path",
      "codeReference": "Relevant function or code section",
      "explanation": "Why this supports the diagnosis"
    }
  ],
  "affectedFiles": [
    {
      "path": "Actual file path",
      "reason": "Why this file may need modification",
      "suggestedChange": "Proposed change"
    }
  ],
  "confidence": "High, Medium, or Low",
  "nextSteps": [
    "Recommended debugging or fixing step"
  ]
}
`,

    input: JSON.stringify(input),

    text: {
      format: {
        type: "json_object"
      }
    }
  });

  if (!response.output_text) {
    throw new Error("OpenAI returned an empty response.");
  }

  return JSON.parse(response.output_text);
};

export default investigateIssue;
