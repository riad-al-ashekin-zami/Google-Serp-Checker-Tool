import React, { useState } from 'react';
import { SearchQuery } from '../types';
import { GOOGLE_DOMAINS, COUNTRIES } from '../constants';
import { SearchIcon } from './icons';

interface SearchFormProps {
  onSearch: (query: SearchQuery) => void;
  isLoading: boolean;
  initialQuery?: SearchQuery;
}

const SearchForm: React.FC<SearchFormProps> = ({ onSearch, isLoading, initialQuery }) => {
  const [keyword, setKeyword] = useState(initialQuery?.keyword || '');
  const [location, setLocation] = useState(initialQuery?.location || 'United States');
  const [domain, setDomain] = useState(initialQuery?.domain || 'google.com');
  const [device, setDevice] = useState<'Desktop' | 'Mobile'>(initialQuery?.device || 'Desktop');
  const [highlightDomain, setHighlightDomain] = useState(initialQuery?.highlightDomain || '');
  const [error, setError] = useState('');

  const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCountryName = e.target.value;
    setLocation(selectedCountryName);
    const countryData = COUNTRIES.find(c => c.name === selectedCountryName);
    if (countryData?.domain) {
      setDomain(countryData.domain);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) {
      setError('Keyword is required.');
      return;
    }
    setError('');
    onSearch({
      id: new Date().toISOString(),
      keyword,
      location,
      domain,
      device,
      highlightDomain,
    });
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl shadow-lg">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Keyword Input */}
          <div className="lg:col-span-3">
            <label htmlFor="keyword" className="block text-sm font-medium text-slate-300 mb-1">
              Keyword
            </label>
            <input
              type="text"
              id="keyword"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="e.g., 'best react frameworks'"
              className="mt-1 block w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm text-slate-100 placeholder-slate-500"
            />
          </div>

          {/* Location Dropdown */}
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-slate-300 mb-1">
              Location
            </label>
            <select
              id="location"
              value={location}
              onChange={handleLocationChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-slate-900 border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm rounded-md text-slate-100"
            >
              {COUNTRIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search Engine Version */}
          <div>
            <label htmlFor="domain" className="block text-sm font-medium text-slate-300 mb-1">
              Search Engine
            </label>
            <select
              id="domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-slate-900 border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm rounded-md text-slate-100"
            >
              {GOOGLE_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Device Type */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Device Type</label>
            <div className="mt-2 flex items-center space-x-4">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  className="form-radio h-4 w-4 text-indigo-500 bg-slate-800 border-slate-600 focus:ring-indigo-500 focus:ring-offset-slate-900"
                  name="device"
                  value="Desktop"
                  checked={device === 'Desktop'}
                  onChange={() => setDevice('Desktop')}
                />
                <span className="ml-2 text-slate-300">Desktop</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  className="form-radio h-4 w-4 text-indigo-500 bg-slate-800 border-slate-600 focus:ring-indigo-500 focus:ring-offset-slate-900"
                  name="device"
                  value="Mobile"
                  checked={device === 'Mobile'}
                  onChange={() => setDevice('Mobile')}
                />
                <span className="ml-2 text-slate-300">Mobile</span>
              </label>
            </div>
          </div>

          {/* Highlight Domain */}
          <div className="lg:col-span-3">
            <label htmlFor="highlightDomain" className="block text-sm font-medium text-slate-300 mb-1">
              Highlight Domain (Optional)
            </label>
            <input
              type="text"
              id="highlightDomain"
              value={highlightDomain}
              onChange={(e) => setHighlightDomain(e.target.value)}
              placeholder="e.g., 'yourdomain.com'"
              className="mt-1 block w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm text-slate-100 placeholder-slate-500"
            />
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
        
        <div className="mt-6 text-right">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed dark:focus:ring-offset-slate-800"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Checking...
              </>
            ) : (
                <>
                    <SearchIcon className="h-5 w-5 mr-2"/>
                    Check SERP
                </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SearchForm;