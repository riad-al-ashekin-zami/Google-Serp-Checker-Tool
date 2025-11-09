import React from 'react';
import { SearchResult, GroundingChunk } from '../types';
import { DownloadIcon } from './icons';

interface ResultsTableProps {
  results: SearchResult[];
  highlightDomain?: string;
  groundingChunks: GroundingChunk[];
}

const ResultsTable: React.FC<ResultsTableProps> = ({ results, highlightDomain, groundingChunks }) => {
  const handleExport = () => {
    const headers = ['Rank', 'Title', 'URL', 'Display URL'];
    const rows = results.map(r => [
      r.rank,
      `"${r.title.replace(/"/g, '""')}"`,
      r.url,
      r.displayUrl || ''
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'serp_results.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isHighlighted = (url: string) => {
    if (!highlightDomain) return false;
    try {
      // Check against both the displayUrl and the redirect URL for highlighting
      const displayHost = url.toLowerCase();
      return displayHost.includes(highlightDomain.trim().toLowerCase());
    } catch (e) {
      return false;
    }
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-200">Search Results</h2>
        <button
          onClick={handleExport}
          className="inline-flex items-center px-4 py-2 border border-slate-600 text-sm font-medium rounded-md text-slate-300 bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500"
        >
          <DownloadIcon className="h-5 w-5 mr-2" />
          Export to CSV
        </button>
      </div>

      <div className="space-y-4">
        {results.map((result) => (
          <div key={result.rank} className={`p-4 rounded-lg flex items-start gap-4 transition-colors ${isHighlighted(result.displayUrl || result.title) ? 'bg-indigo-900/30 border border-indigo-700' : 'bg-slate-800'}`}>
            <div className="flex-shrink-0">
                <span className="flex items-center justify-center w-12 h-12 rounded-full bg-slate-700 text-2xl font-bold text-slate-300">{result.rank}</span>
            </div>
            <div className="flex-grow min-w-0">
              <div className="text-lg font-semibold text-blue-400 hover:underline">
                <a href={result.url} target="_blank" rel="noopener noreferrer">{result.title}</a>
              </div>
              <div className="text-sm text-slate-400 mt-1 break-words">{result.displayUrl || result.url}</div>
            </div>
          </div>
        ))}
      </div>

       {groundingChunks.length > 0 && (
          <div className="mt-6 border-t border-slate-700 pt-4">
            <h3 className="text-md font-semibold text-slate-300">Sources</h3>
            <ul className="mt-2 list-disc list-inside text-sm text-slate-400">
              {groundingChunks.map((chunk, index) =>
                chunk.web ? (
                  <li key={index}>
                    <a href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                      {chunk.web.title || chunk.web.uri}
                    </a>
                  </li>
                ) : null
              )}
            </ul>
          </div>
        )}
    </div>
  );
};

export default ResultsTable;