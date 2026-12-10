
const validatePatch = (patch, sourceFiles) => {
    const errors = [];

    if (!patch || !Array.isArray(patch.patches)) {
        return {
            valid: false,
            errors: ["Invalid patch response."]
        };
    }

    if (!Array.isArray(sourceFiles)) {
        return {
            valid: false,
            errors: ["Source files must be an array."]
        };
    }

    if (patch.patches.length === 0) {
        return {
            valid: false,
            errors: ["No patch generated. Insufficient source code context."]
        };
    }

    patch.patches.forEach((item, index) => {
        const label = `Patch ${index + 1}`;

        if (!item.filePath || !item.diff) {
            errors.push(`${label}: Missing file path or diff.`);
            return;
        }

        if (
            typeof item.originalContent !== "string" ||
            typeof item.updatedContent !== "string"
        ) {
            errors.push(`${label}: Original or updated content is missing.`);
            return;
        }

        const originalFile = sourceFiles.find(
            (file) => file.path === item.filePath
        );

        if (!originalFile) {
            errors.push(`${label}: File not found in supplied source files.`);
            return;
        }

        if (item.originalContent !== originalFile.content) {
            errors.push(`${label}: Original content does not match repository source.`);
        }

        if (item.originalContent === item.updatedContent) {
            errors.push(`${label}: No actual code changes detected.`);
        }

        const diff = item.diff;

        if (
            !diff.includes("--- ") ||
            !diff.includes("+++ ") ||
            !diff.includes("@@")
        ) {
            errors.push(`${label}: Invalid unified diff structure.`);
        }

        if (!diff.includes(item.filePath)) {
            errors.push(`${label}: Diff does not reference the expected file.`);
        }
    });

    return {
        valid: errors.length === 0,
        errors
    };
};

export default validatePatch;
