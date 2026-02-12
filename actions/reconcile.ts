"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(
  process.env.NEXT_PUBLIC_GEMINI_API_KEY || "",
);

const CHUNK_SIZE = 30; // Process 30 bank transactions at a time
const MAX_SYSTEM_CANDIDATES_PER_CHUNK = 40; // Limit system candidates to reduce prompt size
const DATE_TOLERANCE_DAYS = 3; // Days tolerance for date matching

interface Transaction {
  id: string;
  date: string;
  amount: number;
  description: string;
}

interface Match {
  bankId: string;
  systemId: string;
  confidence: number;
}

// Helper: Calculate date difference in days
function daysDifference(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return Math.abs(Math.floor((d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24)));
}

// Helper: Calculate string similarity (simple Levenshtein-like)
function stringSimilarity(s1: string, s2: string): number {
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;

  if (longer.length === 0) return 1;

  const editDistance = levenshtein(longer.toLowerCase(), shorter.toLowerCase());
  return (longer.length - editDistance) / longer.length;
}

function levenshtein(s1: string, s2: string): number {
  const costs = [];
  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[s2.length] = lastValue;
  }
  return costs[s2.length];
}

// Exact matching: find perfect matches locally (no AI needed)
function findExactMatches(
  bankTransactions: Transaction[],
  systemTransactions: Transaction[],
): { matches: Match[]; unmatchedBank: Transaction[]; unmatchedSystem: Transaction[] } {
  const matches: Match[] = [];
  const usedSystemIds = new Set<string>();
  const unmatchedBank: Transaction[] = [];

  bankTransactions.forEach((bank) => {
    let bestMatch: { sys: Transaction; score: number } | undefined;

    systemTransactions.forEach((sys) => {
      if (usedSystemIds.has(sys.id)) return;

      // Must have exact amount
      if (bank.amount !== sys.amount) return;

      const dateDiff = daysDifference(bank.date, sys.date);
      const descSimilarity = stringSimilarity(bank.description, sys.description);

      // Exact match criteria: same amount, date within 3 days, description >80% similar
      if (dateDiff <= DATE_TOLERANCE_DAYS && descSimilarity >= 0.8) {
        const score = descSimilarity - dateDiff * 0.05; // Penalize date difference slightly
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { sys, score };
        }
      }
    });

    if (bestMatch && bestMatch.score >= 0.75) {
      matches.push({
        bankId: bank.id,
        systemId: bestMatch.sys.id,
        confidence: bestMatch.score,
      });
      usedSystemIds.add(bestMatch.sys.id);
    } else {
      unmatchedBank.push(bank);
    }
  });

  const unmatchedSystem = systemTransactions.filter((s) => !usedSystemIds.has(s.id));

  return { matches, unmatchedBank, unmatchedSystem };
}

// Pre-filter: Only send to AI transactions that have exact amount matches
function preFilterByAmount(
  bankTransactions: Transaction[],
  systemTransactions: Transaction[],
) {
  const amountMap = new Map<number, Transaction[]>();

  // Group system transactions by amount
  systemTransactions.forEach((t) => {
    if (!amountMap.has(t.amount)) {
      amountMap.set(t.amount, []);
    }
    amountMap.get(t.amount)!.push(t);
  });

  // Filter bank transactions that have at least one system match by amount
  const filtered: Array<{
    bank: Transaction;
    systemCandidates: Transaction[];
  }> = [];

  bankTransactions.forEach((bank) => {
    const candidates = amountMap.get(bank.amount);
    if (candidates && candidates.length > 0) {
      filtered.push({ bank, systemCandidates: candidates });
    }
  });

  return filtered;
}

// Process a single chunk with AI
async function processChunk(
  bankChunk: Transaction[],
  systemTransactions: Transaction[],
): Promise<Match[]> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Prepare optimized payloads
    const bankPayload = bankChunk.map((t) => ({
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

    const prompt = `Match bank transactions with system transactions. Rules: 1) amounts MUST be exactly equal, 2) dates within 3 days, 3) similar descriptions.

Bank: ${JSON.stringify(bankPayload)}
System: ${JSON.stringify(sysPayload)}

Return JSON: [{"bankId":"x","systemId":"y","confidence":0.95}]. High confidence only (>0.8). No markdown.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // More aggressive cleaning for JSON extraction
    const jsonString = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .replace(/^[^[\{]*/, "") // Remove anything before [ or {
      .replace(/[^}\]]*$/, "") // Remove anything after ] or }
      .trim();

    // Validate it starts with [ or {
    if (!jsonString.startsWith("[") && !jsonString.startsWith("{")) {
      console.error("Invalid JSON response:", text.substring(0, 200));
      return [];
    }

    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error in chunk processing:", error);
    return [];
  }
}

export async function reconcileTransactions(
  bankTransactions: any[],
  systemTransactions: any[],
) {
  try {
    console.time("Total reconciliation");

    // Step 1: Try exact local matching first (no AI needed!)
    console.time("Exact matching");
    const exactResult = findExactMatches(bankTransactions, systemTransactions);
    console.timeEnd("Exact matching");

    console.log(
      `Exact matches found: ${exactResult.matches.length} (${exactResult.unmatchedBank.length} bank and ${exactResult.unmatchedSystem.length} system remaining)`,
    );

    // If all matched, return immediately
    if (exactResult.unmatchedBank.length === 0) {
      console.timeEnd("Total reconciliation");
      return exactResult.matches;
    }

    // Step 2: Pre-filter unmatched by exact amount match
    console.time("Pre-filtering");
    const filtered = preFilterByAmount(
      exactResult.unmatchedBank,
      exactResult.unmatchedSystem,
    );
    console.timeEnd("Pre-filtering");

    console.log(
      `Pre-filtered: ${filtered.length} of ${exactResult.unmatchedBank.length} unmatched bank transactions have amount matches`,
    );

    if (filtered.length === 0) {
      console.timeEnd("Total reconciliation");
      return exactResult.matches;
    }

    // Step 3: Process remaining in parallel chunks with AI
    console.time("AI Processing");
    const chunks: Array<{
      bankChunk: Transaction[];
      systemCandidates: Transaction[];
    }> = [];

    for (let i = 0; i < filtered.length; i += CHUNK_SIZE) {
      const chunkItems = filtered.slice(i, i + CHUNK_SIZE);
      const bankChunk = chunkItems.map((item) => item.bank);

      // Collect all unique system candidates for this chunk
      const systemCandidatesSet = new Set<Transaction>();
      chunkItems.forEach((item) => {
        item.systemCandidates.forEach((sc) => systemCandidatesSet.add(sc));
      });

      // Limit system candidates to avoid huge prompts
      const systemCandidates = Array.from(systemCandidatesSet).slice(
        0,
        MAX_SYSTEM_CANDIDATES_PER_CHUNK,
      );

      chunks.push({
        bankChunk,
        systemCandidates,
      });
    }

    // Process all chunks in parallel
    console.log(`Processing ${chunks.length} chunks in parallel...`);
    const startAI = performance.now();

    const results = await Promise.all(
      chunks.map((chunk, idx) => {
        console.log(
          `Chunk ${idx + 1}: ${chunk.bankChunk.length} bank, ${chunk.systemCandidates.length} system`,
        );
        return processChunk(chunk.bankChunk, chunk.systemCandidates);
      }),
    );

    console.timeEnd("AI Processing");
    console.log(`Average time per chunk: ${((performance.now() - startAI) / chunks.length / 1000).toFixed(2)}s`);

    // Step 4: Merge AI results and deduplicate
    const aiMatches = results.flat();

    // Deduplicate: keep highest confidence for each bankId and systemId
    const matchMap = new Map<string, Match>();
    const usedSystemIds = new Set<string>();

    const sortedMatches = aiMatches.toSorted(
      (a, b) => b.confidence - a.confidence,
    );

    sortedMatches.forEach((match) => {
      if (
        !matchMap.has(match.bankId) &&
        !usedSystemIds.has(match.systemId)
      ) {
        matchMap.set(match.bankId, match);
        usedSystemIds.add(match.systemId);
      }
    });

    const aiMatchesFinal = Array.from(matchMap.values());

    // Combine exact matches + AI matches
    const allFinalMatches = [...exactResult.matches, ...aiMatchesFinal];

    console.timeEnd("Total reconciliation");
    console.log(`Found ${allFinalMatches.length} total matches (${exactResult.matches.length} exact + ${aiMatchesFinal.length} AI)`);

    return allFinalMatches;
  } catch (error) {
    console.error("Error reconciling with Gemini:", error);
    return [];
  }
}
