import type { SeoKeywordCounts } from '../types/platform';

const SIMPLE_SEO_DICTIONARY = [
  'website development',
  'custom domain',
  'whatsapp integration',
  'email integration',
  'google map seo',
  'rank it',
  'google business profile',
  'performance marketing',
  'meta ads',
  'simple seo',
  'basic website',
  'standard website',
  'direct email',
  'direct email routing',
  'customer support',
];

const AI_SEO_DICTIONARY = [
  'ai',
  'ai seo',
  'ai automation',
  'ai digital agency',
  'ai assistant',
  'ai search optimization',
  'automation',
  'ai workflow',
  'email automation',
  'whatsapp automation',
  'custom tool automation',
  'crm automation',
  'aeo',
  'geo',
  'advanced website',
  'chatgpt search ready',
  'gemini search visibility',
];

export interface AnalyzedKeywordsResult {
  simpleSeoKeywords: string[];
  aiSeoKeywords: string[];
}

export function analyzeSeoKeywords(
  text: string,
  selectedServices: string[] = [],
  selectedPlan?: string | null
): AnalyzedKeywordsResult {
  const combined = `${text || ''} ${selectedServices.join(' ')} ${selectedPlan || ''}`.toLowerCase();

  const simpleHits = SIMPLE_SEO_DICTIONARY.filter((kw) => combined.includes(kw));
  const aiHits = AI_SEO_DICTIONARY.filter((kw) => combined.includes(kw));

  if (simpleHits.length === 0) {
    simpleHits.push('website development', 'simple seo', 'custom domain', 'google map seo');
  }
  if (aiHits.length === 0) {
    aiHits.push('ai', 'ai seo', 'ai automation', 'crm automation');
  }

  return {
    simpleSeoKeywords: Array.from(new Set(simpleHits)),
    aiSeoKeywords: Array.from(new Set(aiHits)),
  };
}

export function mergeKeywordCounts(
  current: SeoKeywordCounts,
  result: AnalyzedKeywordsResult
): SeoKeywordCounts {
  const nextSimple = { ...current.simpleSeo };
  const nextAi = { ...current.aiSeo };

  for (const kw of result.simpleSeoKeywords) {
    nextSimple[kw] = (nextSimple[kw] || 0) + 1;
  }
  for (const kw of result.aiSeoKeywords) {
    nextAi[kw] = (nextAi[kw] || 0) + 1;
  }

  return { simpleSeo: nextSimple, aiSeo: nextAi };
}

export const INITIAL_SEO_KEYWORD_COUNTS: SeoKeywordCounts = {
  simpleSeo: {
    'website development': 12,
    'performance marketing': 10,
    'google map seo': 9,
    'rank it': 8,
    'simple seo': 9,
    'custom domain': 8,
    'whatsapp integration': 7,
    'direct email routing': 6,
    'customer support': 5,
  },
  aiSeo: {
    ai: 14,
    'ai seo': 12,
    'ai automation': 11,
    'ai assistant': 9,
    'custom tool automation': 8,
    'whatsapp automation': 8,
    'email automation': 7,
    'crm automation': 7,
    aeo: 5,
  },
};
