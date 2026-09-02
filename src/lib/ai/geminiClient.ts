import { GoogleGenAI } from "@google/genai";

/**
 * Server-only Gemini client singleton.
 * NEVER import this file from a "use client" component.
 * GEMINI_API_KEY must exist in .env.local (no NEXT_PUBLIC_ prefix).
 */

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.warn("[E.R.O.S.] GEMINI_CONFIGURED=false — GEMINI_API_KEY not set. Falling back to deterministic logic.");
    return null;
  }

  if (!client) {
    client = new GoogleGenAI({ apiKey });
    console.log("[E.R.O.S.] GEMINI_CONFIGURED=true");
  }

  return client;
}

export const GEMINI_MODEL = "gemini-2.5-flash";
