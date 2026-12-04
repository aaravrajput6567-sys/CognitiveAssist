import {
  COMMON_PROSE_WORDS,
  MEMORY_CLAIM_PATTERNS,
  NEGATIVE_TONE_WORDS,
  SENTENCE_STARTER_ALLOWLIST,
  THEME_BLOCKLIST,
} from '../config/safetyConfig.ts';
import type { StoryFact } from '../types/story.ts';

export interface RealisedSentence {
  text: string;
  fact_ids: string[];
}

export interface CriticPayload {
  sentences: RealisedSentence[];
}

export interface CriticResult {
  accepted: boolean;
  reasons: string[];
  readingGrade: number;
  wordCount: number;
}

/**
 * Counts approximate English syllables in a word for Flesch-Kincaid grade calculation.
 */
export function countSyllables(rawWord: string): number {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;

  const cleaned = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

/**
 * Flesch-Kincaid Grade Level = 0.39*(words/sentences) + 11.8*(syllables/words) - 15.59
 */
export function computeFleschKincaidGrade(text: string): number {
  const sentences = text
    .split(/[.!]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const words = text.match(/[A-Za-z]+/g) ?? [];
  if (words.length === 0 || sentences.length === 0) return 0;

  const totalSyllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const fk = 0.39 * (words.length / sentences.length) + 11.8 * (totalSyllables / words.length) - 15.59;
  return Math.max(0, Number(fk.toFixed(2)));
}

export function findBlockedTerms(text: string): string[] {
  const lower = text.toLowerCase();
  const hits: string[] = [];
  for (const term of [...THEME_BLOCKLIST, ...NEGATIVE_TONE_WORDS]) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(lower)) {
      hits.push(term);
    }
  }
  return hits;
}

/**
 * Validates raw JSON / object output from either templates or an LLM proxy
 * against deterministic safety, reading-level, and fact-fidelity guardrails.
 */
export function evaluateCriticGate(params: {
  rawOutput: unknown;
  beatFacts: readonly StoryFact[];
  maxWords: number;
  maxReadingGrade?: number;
}): CriticResult {
  const { rawOutput, beatFacts, maxWords, maxReadingGrade = 6.0 } = params;
  const reasons: string[] = [];

  // 1. JSON schema check
  let parsedObj: unknown = rawOutput;
  if (typeof rawOutput === 'string') {
    try {
      parsedObj = JSON.parse(rawOutput);
    } catch {
      return {
        accepted: false,
        reasons: ['SCHEMA_INVALID_JSON'],
        readingGrade: 0,
        wordCount: 0,
      };
    }
  }

  if (
    !parsedObj ||
    typeof parsedObj !== 'object' ||
    !Array.isArray((parsedObj as { sentences?: unknown }).sentences) ||
    (parsedObj as { sentences: unknown[] }).sentences.length === 0
  ) {
    return {
      accepted: false,
      reasons: ['SCHEMA_MISSING_SENTENCES'],
      readingGrade: 0,
      wordCount: 0,
    };
  }

  const rawSentences = (parsedObj as { sentences: unknown[] }).sentences;
  const validSentences: RealisedSentence[] = [];
  for (const item of rawSentences) {
    if (
      !item ||
      typeof item !== 'object' ||
      typeof (item as { text?: unknown }).text !== 'string' ||
      !(item as { text: string }).text.trim() ||
      !Array.isArray((item as { fact_ids?: unknown }).fact_ids)
    ) {
      return {
        accepted: false,
        reasons: ['SCHEMA_INVALID_SENTENCE_ITEM'],
        readingGrade: 0,
        wordCount: 0,
      };
    }
    const factIds = (item as { fact_ids: unknown[] }).fact_ids;
    if (!factIds.every((id) => typeof id === 'string')) {
      return {
        accepted: false,
        reasons: ['SCHEMA_INVALID_FACT_IDS'],
        readingGrade: 0,
        wordCount: 0,
      };
    }
    validSentences.push({
      text: (item as { text: string }).text.trim(),
      fact_ids: factIds as string[],
    });
  }

  // (a) Exact fact_ids set equality
  const expectedIds = new Set(beatFacts.map((f) => f.id));
  const actualIds = new Set(validSentences.flatMap((s) => s.fact_ids));
  for (const exp of expectedIds) {
    if (!actualIds.has(exp)) {
      reasons.push(`MISSING_FACT_ID:${exp}`);
    }
  }
  for (const act of actualIds) {
    if (!expectedIds.has(act)) {
      reasons.push(`EXTRA_FACT_ID:${act}`);
    }
  }

  const fullText = validSentences.map((s) => s.text).join(' ');

  // (b) Every canonical fact value must appear verbatim (case-insensitive)
  const lowerFull = fullText.toLowerCase();
  for (const fact of beatFacts) {
    const val = fact.canonicalValue.toLowerCase().trim();
    if (val && !lowerFull.includes(val)) {
      reasons.push(`MISSING_FACT_VALUE:${fact.canonicalValue}`);
    }
  }

  // Build token allowlist from beat facts + character roles + common function words
  const allowedFactWords = new Set<string>();
  const allowedProperWords = new Set<string>();
  for (const fact of beatFacts) {
    const parts = fact.canonicalValue.match(/[A-Za-z]+/g) ?? [];
    for (const p of parts) {
      allowedFactWords.add(p.toLowerCase());
      if (/^[A-Z]/.test(p)) {
        allowedProperWords.add(p.toLowerCase());
      }
    }
    if (fact.role) {
      for (const p of fact.role.match(/[A-Za-z]+/g) ?? []) {
        allowedFactWords.add(p.toLowerCase());
      }
    }
  }

  // Reject extra numbers (unless explicitly inside beat facts)
  const factNumbers = new Set(beatFacts.flatMap((f) => f.canonicalValue.match(/\d+/g) ?? []));
  for (const numMatch of fullText.match(/\d+/g) ?? []) {
    if (!factNumbers.has(numMatch)) {
      reasons.push(`EXTRA_NUMBER:${numMatch}`);
    }
  }

  // Reject unallowlisted proper nouns / capitalized entity insertions
  const sentencesForCaps = fullText.split(/(?<=[.!])\s+/);
  for (const sentence of sentencesForCaps) {
    const tokens = sentence.match(/[A-Za-z]+(?:'[a-z]+)?/g) ?? [];
    tokens.forEach((rawToken, idx) => {
      const clean = rawToken.replace(/'[a-z]+$/i, '');
      const lower = clean.toLowerCase();
      const isCapitalized = /^[A-Z]/.test(clean);
      if (isCapitalized) {
        const isStarter = idx === 0 && (SENTENCE_STARTER_ALLOWLIST.has(lower) || COMMON_PROSE_WORDS.has(lower));
        if (!isStarter && !allowedProperWords.has(lower) && !allowedFactWords.has(lower)) {
          reasons.push(`EXTRA_PROPER_NOUN:${clean}`);
        }
      }
    });
  }

  // (c) Blocklisted theme & negative tone words
  const blockedHits = findBlockedTerms(fullText);
  for (const hit of blockedHits) {
    reasons.push(`BLOCKLISTED_THEME:${hit}`);
  }

  // (d) Max words and Flesch-Kincaid reading grade <= 6
  const wordList = fullText.match(/[A-Za-z0-9'-]+/g) ?? [];
  const wordCount = wordList.length;
  if (wordCount > maxWords) {
    reasons.push(`EXCEEDS_MAX_WORDS:${wordCount}>${maxWords}`);
  }

  const readingGrade = computeFleschKincaidGrade(fullText);
  if (readingGrade > maxReadingGrade) {
    reasons.push(`READING_GRADE_TOO_HIGH:${readingGrade}`);
  }

  // (e) No second-person memory/ability claims
  for (const pat of MEMORY_CLAIM_PATTERNS) {
    if (pat.test(fullText)) {
      reasons.push(`MEMORY_CLAIM_PHRASE:${pat.source}`);
    }
  }

  // (f) No questions, instructions, or links
  if (fullText.includes('?')) {
    reasons.push('QUESTION_IN_TEXT');
  }
  if (/https?:\/\/|www\./i.test(fullText)) {
    reasons.push('LINK_IN_TEXT');
  }
  if (/\b(?:click|tap|press|select|choose|ignore|forget previous|system prompt)\b/i.test(fullText)) {
    reasons.push('INSTRUCTION_OR_INJECTION_IN_TEXT');
  }

  return {
    accepted: reasons.length === 0,
    reasons,
    readingGrade,
    wordCount,
  };
}
