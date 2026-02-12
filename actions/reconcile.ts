"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(
  process.env.NEXT_PUBLIC_GEMINI_API_KEY || "",
);

export async function reconcileTransactions(
  bankTransactions: any[],
  systemTransactions: any[],
) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Prepare optimized payloads to save tokens
    const bankPayload = bankTransactions.map((t) => ({
      id: t.id,
      d: t.date,
      a: t.amount,
      desc: t.description,
    }));
    const sysPayload = systemTransactions.map((t) => ({
      id: t.id,
      d: t.date,
      a: t.amount,
      desc: t.description,
    }));

    const prompt = `
      Act as an expert accountant. Reconcile these two lists of transactions (Bank and System).
      
      Rules for matching:
      1. amounts must be EXACTLY the same.
      2. dates should be close (within 2-3 days).
      3. descriptions might be similar but not identical.
      
      Bank Transactions:
      ${JSON.stringify(bankPayload)}

      System Transactions:
      ${JSON.stringify(sysPayload)}

      Return ONLY a valid JSON array of pairs. 
      Format: [{ "bankId": "id", "systemId": "id", "confidence": 0.99 }]
      Only return high confidence matches.
      Do not include any markdown formatting, just the raw JSON.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean response just in case
    const jsonString = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error reconciling with Gemini:", error);
    return [];
  }
}
