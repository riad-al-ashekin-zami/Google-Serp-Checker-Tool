import React, { useState, useEffect, useCallback } from 'react';
import SearchForm from './components/SearchForm';
import ResultsTable from './components/ResultsTable';
import HistoryPanel from './components/HistoryPanel';
import { fetchSerpData } from './services/geminiService';
import { SearchQuery, SearchResult, GroundingChunk } from './types';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [groundingChunks, setGroundingChunks] = useState<GroundingChunk[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchQuery[]>([]);
  const [currentQuery, setCurrentQuery] = useState<SearchQuery | undefined>(undefined);

  useEffect(() => {
    try {
        const storedHistory = localStorage.getItem('serpSearchHistory');
        if (storedHistory) {
            setSearchHistory(JSON.parse(storedHistory));
        }
    } catch (e) {
        console.error("Failed to parse history from localStorage", e);
        localStorage.removeItem('serpSearchHistory');
    }
  }, []);

  const updateHistory = (newHistory: SearchQuery[]) => {
      setSearchHistory(newHistory);
      localStorage.setItem('serpSearchHistory', JSON.stringify(newHistory));
  };
  
  const handleSearch = useCallback(async (query: SearchQuery) => {
    setIsLoading(true);
    setError(null);
    setSearchResults(null);
    setGroundingChunks([]);
    setCurrentQuery(query);

    try {
      const { results, groundingChunks } = await fetchSerpData(query);
      
      setSearchResults(results);
      setGroundingChunks(groundingChunks);
      
      const newHistory = [query, ...searchHistory.filter(h => h.id !== query.id)].slice(0, 15);
      updateHistory(newHistory);

    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [searchHistory]);


  const handleHistorySelect = (query: SearchQuery) => {
      handleSearch(query);
  };

  const handleHistoryDelete = (id: string) => {
      const newHistory = searchHistory.filter(h => h.id !== id);
      updateHistory(newHistory);
  };

  const handleHistoryClear = () => {
      updateHistory([]);
  };

  return (
    <div className="flex h-screen bg-slate-900 text-slate-200">
      {/* Sidebar */}
      <aside className="w-80 flex-shrink-0 bg-slate-800/70 border-r border-slate-700 shadow-lg">
        <HistoryPanel 
          history={searchHistory}
          onSelect={handleHistorySelect}
          onDelete={handleHistoryDelete}
          onClear={handleHistoryClear}
        />
      </aside>
      
      {/* Main Content */}
      <div className="flex-grow flex flex-col overflow-y-auto">
        <header className="border-b border-slate-700 p-6">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
            Google SERP Checker Tool
          </h1>
          <p className="text-slate-400 mt-1">
            Get real-time search engine results powered by Gemini.
          </p>
        </header>
        
        <main className="flex-grow p-6">
          <div className="max-w-7xl mx-auto">
            <SearchForm onSearch={handleSearch} isLoading={isLoading} />

            {error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative mt-6" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
              </div>
            )}

            {isLoading && !error && (
              <div className="mt-8 text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400"></div>
                <p className="mt-4 text-lg font-semibold text-slate-400">Fetching SERP data...</p>
                <p className="text-sm text-slate-500">This can take a moment.</p>
              </div>
            )}

            {searchResults && !isLoading && (
              <div className="mt-8">
                <ResultsTable 
                  results={searchResults} 
                  highlightDomain={currentQuery?.highlightDomain}
                  groundingChunks={groundingChunks}
                />
              </div>
            )}

            {!isLoading && !searchResults && !error && (
              <div className="mt-8 text-center bg-slate-800/50 border border-slate-700 p-12 rounded-xl shadow-lg">
                  <h2 className="text-2xl font-semibold text-slate-300">Welcome!</h2>
                  <p className="mt-2 text-slate-400">Enter a keyword above to begin your search analysis.</p>
              </div>
            )}

          </div>
        </main>
        <footer className="text-center p-4 text-sm text-slate-500 border-t border-slate-700">
          <p>&copy; {new Date().getFullYear()} SERP Checker. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;