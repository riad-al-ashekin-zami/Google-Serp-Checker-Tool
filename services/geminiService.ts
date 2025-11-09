import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SearchQuery, SearchResult, GroundingChunk } from '../types';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const fetchSerpData = async (query: SearchQuery): Promise<{ results: SearchResult[], groundingChunks: GroundingChunk[] }> => {
  if (!process.env.API_KEY) {
    throw new Error("API key is not configured. Please set the API_KEY environment variable.");
  }
  
  // Step 1: Perform the search to get grounding chunks
  const searchPrompt = `Perform a comprehensive Google search for the keyword "${query.keyword}", focusing on results for "${query.location}".`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: searchPrompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });
    
    const groundingChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as GroundingChunk[];

    if (!groundingChunks || groundingChunks.length === 0) {
      const finishReason = response.candidates?.[0]?.finishReason;
      if (finishReason && finishReason !== 'STOP') {
           throw new Error(`The model stopped generating: ${finishReason}. This can happen with certain queries. Please try rephrasing your keyword.`);
      }
      throw new Error("The search returned no results. Please try a different keyword.");
    }

    const preliminaryResults: SearchResult[] = groundingChunks
      .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
      .map((chunk, index) => ({
        rank: index + 1,
        title: chunk.web!.title!,
        url: chunk.web!.uri!,
      }));

    if (preliminaryResults.length === 0) {
      return { results: [], groundingChunks };
    }

    // Step 2: Use a second model call to clean the data and extract display URLs
    const cleanupPrompt = `
You are an expert data cleaning model. Your task is to process a JSON array of search results and add a 'displayUrl' field to each object.

RULES:
1. The 'displayUrl' should be the clean, user-facing domain name (e.g., "example.com").
2. Infer the domain name from the 'title' field. For example, if the title is "Example Inc: The Best Widgets", the domain is likely "example.com". If the title is just "example.com", use that directly.
3. The 'url' field is an internal redirect and should be ignored for this task.
4. Your response MUST be ONLY the modified JSON array inside a single JSON code block. Do not add any other text.

Process this JSON:
${JSON.stringify(preliminaryResults.map(r => ({rank: r.rank, title: r.title})), null, 2)}
`;

    const cleanupResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: cleanupPrompt,
    });

    let cleanedResults: SearchResult[] = preliminaryResults;
    try {
        const jsonString = cleanupResponse.text.match(/```json\n([\s\S]*?)\n```/)?.[1];
        if (jsonString) {
            const parsed = JSON.parse(jsonString);
            if (Array.isArray(parsed)) {
                const displayUrlMap = new Map(parsed.map(item => [item.rank, item.displayUrl]));
                cleanedResults = preliminaryResults.map(res => ({
                    ...res,
                    displayUrl: displayUrlMap.get(res.rank) || res.title,
                }));
            }
        }
    } catch (e) {
        console.warn("Failed to parse cleaned results from model, falling back to preliminary data.", e);
        // Fallback: leave cleanedResults as preliminaryResults
    }

    return { results: cleanedResults, groundingChunks };

  } catch (error) {
    console.error("Error fetching SERP data from Gemini API:", error);
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
            throw new Error("The provided API key is invalid. Please check your configuration.");
        }
        throw error;
    }
    throw new Error("Failed to fetch SERP data. An unknown error occurred.");
  }
};