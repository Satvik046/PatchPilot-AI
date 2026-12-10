
import genAI from "../config/openai.js";

const sleep = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

const generateGeminiContent = async ({ contents, config }) => {
    const primaryModel =
        process.env.GEMINI_MODEL || "gemini-3.8-flash";

    const fallbackModel =
        process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";

    const models = [...new Set([primaryModel, fallbackModel])];

    let lastError;

    for (const model of models) {
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                console.log(
                    `Gemini request: ${model}, attempt ${attempt + 1}`
                );

                return await genAI.models.generateContent({
                    model,
                    contents,
                    ...(config ? { config } : {})
                });

            } catch (error) {
                lastError = error;

                const status =
                    error.status ||
                    error.statusCode ||
                    error.response?.status;

                const retryable = [
                    429, 500, 502, 503, 504
                ].includes(status);

                if (!retryable) {
                    throw error;
                }

                console.error(
                    `Gemini ${model} failed with ${status}.`
                );

                if (attempt < 2) {
                    const delay = 1000 * (2 ** attempt);

                    console.log(`Retrying in ${delay}ms...`);

                    await sleep(delay);
                }
            }
        }

        console.log(`Switching to fallback model: ${fallbackModel}`);
    }

    throw lastError;
};

export default generateGeminiContent;
