import React from 'react';

interface ChatSearchBarProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  searchType: 'contact' | 'message';
  setSearchType: (type: 'contact' | 'message') => void;
}

export function ChatSearchBar({
  searchTerm,
  setSearchTerm,
  searchType,
  setSearchType,
}: ChatSearchBarProps) {
  return (
    <div className="relative mb-2">
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <div className="absolute inset-y-0 right-0 flex items-center pr-2">
        <span className="text-xs text-gray-400 mr-1">in</span>
        <select
          value={searchType}
          onChange={(e) => setSearchType(e.target.value as 'contact' | 'message')}
          className="px-2 py-1 text-xs border-0 bg-transparent text-gray-500 focus:outline-none focus:ring-0 cursor-pointer font-medium"
        >
          <option value="contact">Contact</option>
          <option value="message">Message</option>
        </select>
        <div className="w-px h-4 bg-gray-300 mx-2"></div>
      </div>
      <input
        type="text"
        placeholder="Search chats..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full pl-10 pr-24 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      />
    </div>
  );
} 