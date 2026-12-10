
import api from "./api";

export const generatePatch = async (issue, diagnosis, sourceFiles) => {
    const response = await api.post("/patch/generate", {
        issue,
        diagnosis,
        sourceFiles
    });

    return response.data;
};
