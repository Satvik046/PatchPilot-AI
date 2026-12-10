
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { ProxyAgent, setGlobalDispatcher } from "undici";

if (process.env.NODE_ENV !== "production") {
    const username = process.env.PROXY_USERNAME;
    const password = process.env.PROXY_PASSWORD;

    if (!username || !password) {
        throw new Error("Proxy credentials are missing from server/.env");
    }

    const token = `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;

    const proxyAgent = new ProxyAgent({
        uri: "http://172.31.102.29:3128",
        token
    });

    setGlobalDispatcher(proxyAgent);
}

const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export default genAI;
