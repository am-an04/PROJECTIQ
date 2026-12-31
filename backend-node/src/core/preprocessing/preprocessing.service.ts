import { RawProjectInput, PreprocessedText } from './preprocessing.types';
import { normalizeText, tokenizeText, extractKeywordsFromTokens } from './preprocessing.utils';

export class PreprocessingService {
  public preprocessInput(input: RawProjectInput): {
    combinedText: PreprocessedText;
    titleProcessed: PreprocessedText;
    featuresProcessed: string[];
    cleanedFeatures: string[];
    normalizedPreferredTech: string[];
  } {
    const rawTitle = input.title || '';
    const rawDesc = input.description || '';
    const rawFeatures = input.features || [];

    const fullTextRaw = `${rawTitle} ${rawDesc} ${rawFeatures.join(' ')}`;
    const fullNormalized = normalizeText(fullTextRaw);
    const fullTokens = tokenizeText(fullTextRaw);
    const fullKeywords = extractKeywordsFromTokens(fullTokens);

    const titleNormalized = normalizeText(rawTitle);
    const titleTokens = tokenizeText(rawTitle);

    const cleanedFeatures = rawFeatures.map(f => normalizeText(f)).filter(Boolean);
    const normalizedPreferredTech = (input.preferredTechnologies || []).map(t => normalizeText(t)).filter(Boolean);

    return {
      combinedText: {
        raw: fullTextRaw,
        normalized: fullNormalized,
        tokens: fullTokens,
        keywords: fullKeywords,
        entities: []
      },
      titleProcessed: {
        raw: rawTitle,
        normalized: titleNormalized,
        tokens: titleTokens,
        keywords: extractKeywordsFromTokens(titleTokens),
        entities: []
      },
      featuresProcessed: cleanedFeatures,
      cleanedFeatures,
      normalizedPreferredTech
    };
  }
}

export const preprocessingService = new PreprocessingService();
