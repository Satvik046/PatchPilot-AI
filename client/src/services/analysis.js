
import api from "./api";

export const saveAnalysis = async (analysis) => {
    const response = await api.post("/analyses", analysis);
    return response.data;
};

export const getSavedAnalyses = async () => {
    const response = await api.get("/analyses");
    return response.data;
};
