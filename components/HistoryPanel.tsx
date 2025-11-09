import React from 'react';
import { SearchQuery } from '../types';
import { HistoryIcon, TrashIcon } from './icons';

interface HistoryPanelProps {
    history: SearchQuery[];
    onSelect: (query: SearchQuery) => void;
    onDelete: (id: string) => void;
    onClear: () => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelect, onDelete, onClear }) => {
    return (
        <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-4 px-4 pt-4">
                <h3 className="text-lg font-bold text-slate-200 flex items-center">
                    <HistoryIcon className="h-6 w-6 mr-2" />
                    Search History
                </h3>
                {history.length > 0 && (
                    <button
                        onClick={onClear}
                        className="text-sm text-red-400 hover:underline"
                    >
                        Clear All
                    </button>
                )}
            </div>
            {history.length > 0 ? (
                <ul className="flex-grow overflow-y-auto px-2">
                    {history.map((item) => (
                        <li key={item.id} className="py-2 px-2 flex justify-between items-center group rounded-md hover:bg-slate-700/50">
                            <div 
                                className="flex-grow cursor-pointer"
                                onClick={() => onSelect(item)}
                            >
                                <p className="font-medium text-slate-200 group-hover:text-indigo-400 truncate">
                                    {item.keyword}
                                </p>
                                <p className="text-xs text-slate-400 truncate">
                                    {item.location} - {item.device}
                                </p>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation(); // Prevent re-running search on delete
                                    onDelete(item.id);
                                }}
                                className="ml-2 p-1 rounded-full text-slate-500 hover:bg-slate-600 hover:text-slate-300"
                                aria-label="Delete search"
                            >
                                <TrashIcon className="h-4 w-4" />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="px-4 text-sm text-slate-400">
                    Your recent searches will appear here.
                </div>
            )}
        </div>
    );
};

export default HistoryPanel;