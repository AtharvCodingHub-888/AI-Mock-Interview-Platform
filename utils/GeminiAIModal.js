import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from "./logger";

// 1. In-Memory Cache for AI Responses (TTL: 15 minutes)
const aiCache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000;

// 2. In-Flight Request Deduplication Map
const inFlightRequests = new Map();

// 3. Concurrency Limiter & Request Queue Configuration
const MAX_CONCURRENT_REQUESTS = 2;
const THROTTLE_GAP_MS = 300;
let activeRequestCount = 0;
let lastRequestTime = 0;
const requestQueue = [];

const getApiKey = () => {
  return process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
};

const getGenAIModel = () => {
  const apiKey = getApiKey();
  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    } catch (e) {
      console.warn("Error initializing Gemini AI:", e);
    }
  }
  return null;
};

// Normalize prompt string for canonical cache keying and prompt size optimization
const normalizePrompt = (prompt) => {
  if (!prompt) return "";
  return prompt
    .replace(/\s+/g, " ")
    .trim();
};

// Removed fallback JSON generator as per mission requirements to only use real AI

// Execute request with Exponential Backoff Retry Strategy (Rate Limits 429 & Transient Failures)
const executeGeminiCallWithRetry = async (normalizedPrompt, maxRetries = 2) => {
  const model = getGenAIModel();
  if (!model) {
    logger.log("AI", "FALLBACK", { summary: "No Gemini API key detected, using local generator" });
    return generateFallbackResponse(normalizedPrompt);
  }

  let attempt = 0;
  while (attempt <= maxRetries) {
    try {
      const chat = model.startChat({
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          topK: 64,
          maxOutputTokens: 8192,
        },
      });

      const startTime = Date.now();
      const result = await chat.sendMessage(normalizedPrompt);
      const textResult = await result.response.text();
      const durationMs = Date.now() - startTime;

      logger.log("AI", "SUCCESS", {
        summary: `Fetched Gemini AI response in ${durationMs}ms (Attempt ${attempt + 1})`,
        durationMs,
      });

      return textResult;
    } catch (err) {
      const is429 = err?.status === 429 || err?.message?.includes("429") || err?.message?.includes("RESOURCE_EXHAUSTED");
      const isTransient = is429 || err?.status >= 500 || err?.message?.includes("fetch failed") || err?.message?.includes("network");

      attempt++;

      if (is429) {
        logger.log("AI", "RATE_LIMITED", {
          summary: `HTTP 429 Rate Limit encountered on attempt ${attempt}. Queueing backoff.`,
          error: err?.message,
        });
      } else {
        logger.log("AI", "ERROR", {
          summary: `Gemini API error on attempt ${attempt}: ${err?.message}`,
          error: err?.message,
        });
      }

      if (attempt <= maxRetries && isTransient) {
        // Exponential backoff with jitter (e.g., 1000ms -> 2000ms -> 4000ms)
        const backoffMs = Math.pow(2, attempt) * 1000 + Math.floor(Math.random() * 500);
        logger.log("AI", "RETRY", {
          summary: `Retrying Gemini AI call in ${backoffMs}ms... (Attempt ${attempt + 1}/${maxRetries + 1})`,
          backoffMs,
        });
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
      } else {
        logger.log("AI", "ERROR", {
          summary: `Max retries reached or non-transient error. Throwing error.`,
        });
        throw err;
      }
    }
  }

  throw new Error("Failed to execute Gemini call");
};

// Queue processor for controlling concurrent AI calls & throttling rate limits
const processQueue = async () => {
  if (activeRequestCount >= MAX_CONCURRENT_REQUESTS || requestQueue.length === 0) {
    return;
  }

  activeRequestCount++;
  const { normalizedPrompt, resolve, reject } = requestQueue.shift();

  // Enforce minimum throttle gap between consecutive requests
  const now = Date.now();
  const timeSinceLast = now - lastRequestTime;
  if (timeSinceLast < THROTTLE_GAP_MS) {
    await new Promise((res) => setTimeout(res, THROTTLE_GAP_MS - timeSinceLast));
  }
  lastRequestTime = Date.now();

  try {
    const textResult = await executeGeminiCallWithRetry(normalizedPrompt);
    resolve(textResult);
  } catch (err) {
    reject(err);
  } finally {
    activeRequestCount--;
    // Trigger next queued item
    processQueue();
  }
};

const queueAIRequest = (normalizedPrompt) => {
  return new Promise((resolve, reject) => {
    requestQueue.push({ normalizedPrompt, resolve, reject });
    logger.log("AI", "QUEUED", {
      summary: `Request queued. Position in queue: ${requestQueue.length}, Active requests: ${activeRequestCount}`,
    });
    processQueue();
  });
};

export const chatSession = {
  sendMessage: async (prompt) => {
    const normalizedPrompt = normalizePrompt(prompt);

    // Check 1: Response Cache Hit
    const cachedEntry = aiCache.get(normalizedPrompt);
    if (cachedEntry && Date.now() - cachedEntry.timestamp < CACHE_TTL_MS) {
      logger.log("AI", "CACHE_HIT", {
        summary: "Returned cached AI response without remote API call",
      });
      return {
        response: {
          text: () => cachedEntry.text,
        },
      };
    }

    // Check 2: In-Flight Request Deduplication
    if (inFlightRequests.has(normalizedPrompt)) {
      logger.log("AI", "DEDUPLICATED", {
        summary: "Attached to identical pending in-flight Gemini API request",
      });
      const inFlightText = await inFlightRequests.get(normalizedPrompt);
      return {
        response: {
          text: () => inFlightText,
        },
      };
    }

    // Create new in-flight promise and process via queue
    const requestPromise = queueAIRequest(normalizedPrompt)
      .then((textResult) => {
        // Save to cache
        aiCache.set(normalizedPrompt, {
          text: textResult,
          timestamp: Date.now(),
        });
        return textResult;
      })
      .finally(() => {
        inFlightRequests.delete(normalizedPrompt);
      });

    inFlightRequests.set(normalizedPrompt, requestPromise);

    const finalResultText = await requestPromise;
    return {
      response: {
        text: () => finalResultText,
      },
    };
  },
};
