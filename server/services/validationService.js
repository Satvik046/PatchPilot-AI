
import { createTwoFilesPatch } from "diff";

const validatePatch = (patch, sourceFiles) => {
    const errors = [];

    if (!patch || !Array.isArray(patch.patches)) {
        return {
            valid: false,
            errors: ["Invalid patch response."]
        };
    }

    if (
        !Array.isArray(sourceFiles) ||
        sourceFiles.some(
            file =>
                !file ||
                typeof file.path !== "string" ||
                typeof file.content !== "string"
        )
    ) {
        return {
            valid: false,
            errors: ["Source files contain invalid data."]
        };
    }

    if (patch.patches.length === 0) {
        return {
            valid: false,
            errors: ["No patch generated. Insufficient source code context."]
        };
    }

    const processedFiles = new Set();

    patch.patches.forEach((item, index) => {
        const label = `Patch ${index + 1}`;

        if (!item || typeof item !== "object") {
            errors.push(`${label}: Invalid patch object.`);
            return;
        }

        if (
            typeof item.filePath !== "string" ||
            !item.filePath.trim()
        ) {
            errors.push(`${label}: Missing file path.`);
            return;
        }

        if (processedFiles.has(item.filePath)) {
            errors.push(`${label}: Duplicate patch for ${item.filePath}.`);
            return;
        }

        processedFiles.add(item.filePath);

        const originalFile = sourceFiles.find(
            file => file.path === item.filePath
        );

        if (!originalFile) {
            errors.push(`${label}: File not found in supplied source files.`);
            return;
        }

        if (
            typeof item.originalContent !== "string" ||
            typeof item.updatedContent !== "string" ||
            !item.updatedContent.trim()
        ) {
            errors.push(`${label}: Invalid original or updated content.`);
            return;
        }

        if (item.originalContent !== originalFile.content) {
            errors.push(`${label}: Original content does not match repository source.`);
        }

        if (item.originalContent === item.updatedContent) {
            errors.push(`${label}: No actual code changes detected.`);
            return;
        }

        if (typeof item.diff !== "string" || !item.diff.trim()) {
            errors.push(`${label}: Missing diff.`);
            return;
        }

        const expectedDiff = createTwoFilesPatch(
            item.filePath,
            item.filePath,
            item.originalContent,
            item.updatedContent,
            "Original",
            "Proposed"
        );

        if (item.diff !== expectedDiff) {
            errors.push(`${label}: Diff does not match the supplied code changes.`);
        }
    });

    return {
        valid: errors.length === 0,
        errors
    };
};

export default validatePatch;
