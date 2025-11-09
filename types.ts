export interface SearchQuery {
  id: string;
  keyword: string;
  location: string;
  domain: string;
  device: 'Desktop' | 'Mobile';
  highlightDomain?: string;
}

export interface SearchResult {
  rank: number;
  title: string;
  url: string;
  description?: string;
  displayUrl?: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}